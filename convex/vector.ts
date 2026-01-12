"use node";

import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { OpenAI } from "openai";
import { Doc, Id } from "./_generated/dataModel";

// Action: Agent Delta (Embed & Index)
export const embedClauses = action({
    args: { documentId: v.id("documents") },
    handler: async (ctx, args) => {
        try {
            console.log(`[Agent Delta] Embedding clauses for ${args.documentId}...`);

            // 1. Fetch Clauses
            // We cast to any here because internal types can be tricky in Node actions, 
            // but we know the shape from getClausesInternal
            const clauses = await ctx.runQuery(internal.vector_ops.getClausesInternal, { documentId: args.documentId });

            if (!clauses || clauses.length === 0) {
                console.log("[Agent Delta] No clauses found to embed.");
                return;
            }

            const openai = new OpenAI();

            // 2. Embedding Strategy: text-embedding-3-large has 8192 token limit
            // Articles can be 50k-100k chars, way over limit.
            // Truncate each clause to ~30k chars (~7.5k tokens) and process one at a time.
            const MAX_CHARS = 30000;

            for (let i = 0; i < clauses.length; i++) {
                const clause = clauses[i] as any;
                // Truncate text to stay within embedding model limits
                const truncatedText = clause.normalizedText.substring(0, MAX_CHARS);

                console.log(`[Agent Delta] Embedding clause ${i + 1}/${clauses.length} (${truncatedText.length} chars)...`);

                const embeddingResponse = await openai.embeddings.create({
                    model: "text-embedding-3-large",
                    input: truncatedText,
                    dimensions: 3072,
                });

                // 3. Store Embedding
                const embeddingsData = [{
                    documentId: args.documentId,
                    clauseId: clause._id as Id<"clauses">,
                    text: truncatedText, // Store the truncated version we actually embedded
                    embedding: embeddingResponse.data[0].embedding,
                }];

                await ctx.runMutation(internal.vector_ops.saveEmbeddings, {
                    embeddings: embeddingsData
                });
            }

            console.log(`[Agent Delta] Finished embedding ${clauses.length} clauses.`);

        } catch (error: any) {
            console.error("[Agent Delta] Failed:", error);
        }
    },
});

// Public Search Query (Vector Search)
export const search = action({
    args: {
        documentId: v.id("documents"),
        query: v.string(),
    },
    // Explicit return type annotation to fix TS7023
    handler: async (ctx, args): Promise<Array<Doc<"embeddings"> & { score: number }>> => {
        const openai = new OpenAI();

        // 1. Embed Query
        const embeddingResponse = await openai.embeddings.create({
            model: "text-embedding-3-large",
            input: args.query,
            dimensions: 3072,
        });
        const queryVector = embeddingResponse.data[0].embedding;

        // 2. Search Index (via Vector Search)
        // Vector search in Convex acts like a query, but we are in an action.
        // We use ctx.vectorSearch.
        // We must ensure 'filter' uses valid fields defined in schema filterFields
        const results = await ctx.vectorSearch("embeddings", "by_embedding", {
            vector: queryVector,
            limit: 5,
            filter: (q) => q.eq("documentId", args.documentId),
        });

        // 3. Hydrate results
        // Explicitly type the result of runQuery to avoid TS7022
        // We know fetchResults returns an array of documents
        const resultsWithData = (await ctx.runQuery(internal.vector_ops.fetchResults, {
            ids: results.map(r => r._id)
        })) as Doc<"embeddings">[];

        return resultsWithData.map((data, i) => ({
            ...data,
            score: results[i]._score
        }));
    },
});
