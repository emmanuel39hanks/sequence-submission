"use node";

import { action, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { SYSTEM_PROMPT_PARTIES, SYSTEM_PROMPT_OBLIGATIONS } from "./prompts";

// Helper to get text from Reducto result
function getMarkdownFromReducto(result: any): string {
    if (!result || !result.result) return "";
    return result.result.markdown || "";
}

// Job 1: Ingest Document (Reducto)
export const ingestDocument = action({
    args: {
        documentId: v.id("documents"),
        storageId: v.id("_storage"),
    },
    handler: async (ctx, args) => {
        try {
            console.log(`[Job 1] Ingesting document ${args.documentId}...`);
            const fileUrl = await ctx.storage.getUrl(args.storageId);
            if (!fileUrl) throw new Error("File URL not found");

            const { extractDocument } = await import("./reducto");
            const extractionResult = await extractDocument(fileUrl);

            const markdown = getMarkdownFromReducto(extractionResult);

            if (!markdown) throw new Error("No markdown extracted from Reducto");

            // Save raw content
            await ctx.runMutation(internal.documents.saveRawContent, {
                documentId: args.documentId,
                content: markdown,
            });

            // Schedule Job 2
            await ctx.scheduler.runAfter(0, (internal as any).actions.identifyParties, {
                documentId: args.documentId,
            });

        } catch (error: any) {
            console.error("[Job 1] Failed:", error);
            await ctx.runMutation(internal.documents.markFailed, {
                documentId: args.documentId,
                errorMessage: error.message || "Ingestion failed",
            });
        }
    },
});

// Job 2: Identify Parties (LLM)
export const identifyParties = action({
    args: { documentId: v.id("documents") },
    handler: async (ctx, args) => {
        try {
            console.log(`[Job 2] Identifying parties for ${args.documentId}...`);
            const doc = await ctx.runQuery(internal.documents.getInternal, { documentId: args.documentId });
            if (!doc || !doc.content) throw new Error("Document content missing");

            const { OpenAI } = await import("openai");
            const openai = new OpenAI();

            // Extract Parties
            const completion = await openai.chat.completions.create({
                model: "gpt-5-mini", // 3x faster than gpt-5
                messages: [
                    { role: "system", content: SYSTEM_PROMPT_PARTIES },
                    { role: "user", content: `Extract parties from this loan agreement text (first 20k chars):\n\n${doc.content.substring(0, 20000)}` }
                ],
                response_format: { type: "json_object" },
            });

            const result = JSON.parse(completion.choices[0].message.content || "{}");
            const parties = result.parties || [];

            // Save Parties & Create Deal
            await ctx.runMutation(internal.documents.savePartiesAndDeal, {
                documentId: args.documentId,
                parties,
            });

            // Schedule Job 3: The Cartographer (Structure Mapping)
            // (Replaces direct legacy extraction)
            await ctx.scheduler.runAfter(0, (internal as any).cartographer.mapDocumentStructure, {
                documentId: args.documentId,
            });

        } catch (error: any) {
            console.error("[Job 2] Failed:", error);
            // Don't fail the whole doc, but log it
        }
    },
});

// Job 3: Extract Obligations (LLM) - CHUNKED CHAIN PROCESSING
// Each action processes ONE chunk and schedules the next to avoid 600s timeout
export const extractObligations = action({
    args: {
        documentId: v.id("documents"),
        chunkIndex: v.optional(v.number()), // Which chunk to process (0-indexed)
    },
    handler: async (ctx, args) => {
        const chunkIndex = args.chunkIndex ?? 0;

        try {
            console.log(`[Job 3] Extracting obligations chunk ${chunkIndex} for ${args.documentId}...`);
            const doc = await ctx.runQuery(internal.documents.getInternal, { documentId: args.documentId });
            if (!doc || !doc.content) throw new Error("Document content missing");

            const { OpenAI } = await import("openai");
            const openai = new OpenAI();

            // ============================================
            // CHUNKED CHAIN PROCESSING STRATEGY
            // ============================================
            // Process ONE chunk per action execution to stay within 600s limit
            const CHUNK_SIZE = 50000;
            const OVERLAP = 5000;
            const docLength = doc.content.length;
            const totalChunks = Math.ceil(docLength / (CHUNK_SIZE - OVERLAP));

            const startIndex = chunkIndex * (CHUNK_SIZE - OVERLAP);
            const endIndex = Math.min(startIndex + CHUNK_SIZE, docLength);

            // Check if we're done
            if (startIndex >= docLength) {
                console.log(`[Job 3] All chunks processed for ${args.documentId}. Finalizing...`);
                // Schedule Job 4
                await ctx.scheduler.runAfter(0, (internal as any).actions.resolveTemporalRules, {
                    documentId: args.documentId,
                });
                return;
            }

            const textChunk = doc.content.substring(startIndex, endIndex);
            console.log(`[Job 3] Processing chunk ${chunkIndex + 1}/${totalChunks} (${startIndex}-${endIndex}, ${textChunk.length} chars)...`);

            try {
                const completion = await openai.chat.completions.create({
                    model: "gpt-5-mini", // 3x faster than gpt-5 (10s vs 27s median)
                    messages: [
                        { role: "system", content: SYSTEM_PROMPT_OBLIGATIONS },
                        { role: "user", content: `Extract ALL obligations from this text chunk:\n\n${textChunk}` }
                    ],
                    response_format: { type: "json_object" },
                });

                const result = JSON.parse(completion.choices[0].message.content || "{}");
                const chunkObligations = result.obligations || [];

                console.log(`[Job 3] Chunk ${chunkIndex + 1} yielded ${chunkObligations.length} obligations. Saving immediately...`);

                // SAVE IMMEDIATELY after each chunk (incremental saves)
                if (chunkObligations.length > 0) {
                    await ctx.runMutation(internal.documents.saveObligations, {
                        documentId: args.documentId,
                        obligations: chunkObligations,
                    });
                }
            } catch (chunkError: any) {
                console.error(`[Job 3] Chunk ${chunkIndex + 1} extraction failed:`, chunkError.message);
                // Continue to next chunk even if this one fails
            }

            // Schedule next chunk (chain reaction)
            if (endIndex < docLength) {
                console.log(`[Job 3] Scheduling chunk ${chunkIndex + 2}/${totalChunks}...`);
                await ctx.scheduler.runAfter(500, (internal as any).actions.extractObligations, {
                    documentId: args.documentId,
                    chunkIndex: chunkIndex + 1,
                });
            } else {
                console.log(`[Job 3] Final chunk processed. Scheduling finalization...`);
                await ctx.scheduler.runAfter(0, (internal as any).actions.resolveTemporalRules, {
                    documentId: args.documentId,
                });
            }

        } catch (error: any) {
            console.error("[Job 3] Failed:", error);
        }
    },
});

// Job 4: Temporal Resolution (Logic)
export const resolveTemporalRules = action({
    args: { documentId: v.id("documents") },
    handler: async (ctx, args) => {
        try {
            console.log(`[Job 4] Resolving dates for ${args.documentId}...`);
            // This would call an internal mutation to process logic.
            // For MVP, we might just mark processing as done if dates aren't computed via AI.
            // But let's assume we do some basic date math or just finalize the status.

            await ctx.runMutation(internal.documents.finalizeProcessing, {
                documentId: args.documentId,
            });

        } catch (error: any) {
            console.error("[Job 4] Failed:", error);
        }
    },
});

// Legacy placeholder if needed, or we just remove it.
// We removed 'processDocument', so we must ensure 'documents.ts' calls 'ingestDocument' instead.

