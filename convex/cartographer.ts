"use node";

import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { OpenAI } from "openai";

export const mapDocumentStructure = action({
    args: { documentId: v.id("documents") },
    handler: async (ctx, args) => {
        try {
            console.log(`[Cartographer] Mapping structure for ${args.documentId}...`);
            const doc = await ctx.runQuery(internal.documents.getInternal, { documentId: args.documentId });
            if (!doc || !doc.content) throw new Error("Document content missing");

            // 1. Regex Pass: Identify "Article" and "Section" headers
            // We scan for lines like "Article IX" or "Section 9.01" to build a skeleton.
            // Improved Regex to handle Markdown (#, **, etc.) and case insensitivity
            const map: Record<string, { title: string, start: number, end: number }> = {};

            // Regex for Article headers
            // Matches:
            // ^#* ?ARTICLE -> Optional markdown header
            // \s+([IVXLCDM\d]+) -> Number (Roman or Digital)
            // \s*[-:–]?\s* -> Optional separator
            // (.*)$ -> Title
            const articleRegex = /^(?:#+\s*)?(?:[*_]{2})?ARTICLE\s+([IVXLCDM\d]+)(?:[*_]{2})?[\s:–-]*([^\n\r]*)$/gim;

            let match;
            const articles = [];

            // Debug: Log start of content to see formatting
            console.log(`[Cartographer] Content Preview (First 500 chars):`, doc.content.substring(0, 500));

            while ((match = articleRegex.exec(doc.content)) !== null) {
                articles.push({
                    index: match.index,
                    number: match[1],
                    title: match[2]?.trim() || `Article ${match[1]}`,
                    fullMatch: match[0]
                });
            }

            console.log(`[Cartographer] Found ${articles.length} articles.`);

            // Calculate ranges
            for (let i = 0; i < articles.length; i++) {
                const current = articles[i];
                const next = articles[i + 1];
                const end = next ? next.index : doc.content.length;

                const key = `Article ${current.number}`;
                map[key] = {
                    title: current.title,
                    start: current.index,
                    end: end
                };

                console.log(`[Cartographer] Mapped ${key} ("${current.title}"): ${current.index} -> ${end}`);
            }

            // 2. Identify Key Sections (Covenants, Definitions)
            // We flag specific articles as "High Interest"
            const interestMap: Record<string, string> = {};
            for (const [key, val] of Object.entries(map)) {
                const titleUpper = val.title.toUpperCase();
                if (titleUpper.includes("COVENANT")) interestMap[key] = "covenants";
                if (titleUpper.includes("DEFINITION")) interestMap[key] = "definitions";
                if (titleUpper.includes("REPRESENTATION")) interestMap[key] = "representations";
            }

            // 3. Save the Map to the Document
            await ctx.runMutation(internal.documents.saveDocumentMap, {
                documentId: args.documentId,
                map: JSON.stringify(map),
            });

            // 4. "Agent Alpha": Chunking
            // We turn the mapped Articles into "Clauses" for the Vector Store.
            // This allows us to search "Article IX" content.
            const clausesToSave = [];
            for (const [key, val] of Object.entries(map)) {
                // Extract the text for this article
                const text = doc.content.substring(val.start, val.end);

                // Don't save if too small (noise) or huge (unlikely, but good safety)
                if (text.length > 50) {
                    clausesToSave.push({
                        type: "Article",
                        sourceText: text.substring(0, 200), // Preview
                        normalizedText: text, // Full content for search
                        page: 1, // Placeholder
                        confidence: 1.0,
                    });
                }
            }

            if (clausesToSave.length > 0) {
                console.log(`[Cartographer] Saving ${clausesToSave.length} structural clauses...`);
                await ctx.runMutation(internal.documents.saveClauses, {
                    documentId: args.documentId,
                    clauses: clausesToSave
                });
            } else {
                console.log(`[Cartographer] No structure found. Fallback to naive chunking...`);
                // Fallback: Split by fixed size (e.g. 2000 chars with 200 overlap)
                const CHUNK_SIZE = 2000;
                const OVERLAP = 200;
                let start = 0;

                while (start < doc.content.length) {
                    const end = Math.min(start + CHUNK_SIZE, doc.content.length);
                    const text = doc.content.substring(start, end);

                    if (text.trim().length > 50) {
                        clausesToSave.push({
                            type: "Chunk",
                            sourceText: text.substring(0, 200),
                            normalizedText: text,
                            page: 1,
                            confidence: 0.8,
                        });
                    }
                    start += (CHUNK_SIZE - OVERLAP);
                }

                if (clausesToSave.length > 0) {
                    await ctx.runMutation(internal.documents.saveClauses, {
                        documentId: args.documentId,
                        clauses: clausesToSave
                    });
                }
            }

            // 5. Trigger Swarm: Vector Embedding (Agent Delta)
            console.log(`[Cartographer] Triggering Agent Delta (Vector Embedding)...`);
            await ctx.scheduler.runAfter(0, (internal as any).vector.embedClauses, {
                documentId: args.documentId,
            });

            // 6. Trigger Legacy Extraction (Job 3) - kept for compatibility
            // But we should use the map eventually. For now, running standard extraction too.
            console.log(`[Cartographer] Triggering Legacy Extraction (Job 3)...`);
            await ctx.scheduler.runAfter(0, (internal as any).actions.extractObligations, {
                documentId: args.documentId,
            });

        } catch (error: any) {
            console.error("[Cartographer] Failed:", error);
            await ctx.runMutation(internal.documents.markFailed, {
                documentId: args.documentId,
                errorMessage: `Cartographer failed: ${error.message}`
            });
        }
    },
});
