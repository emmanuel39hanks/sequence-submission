import { internalMutation, internalQuery, query } from "./_generated/server";
import { v } from "convex/values";

// Internal Helper to get clauses
export const getClausesInternal = internalQuery({
    args: { documentId: v.id("documents") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("clauses")
            .withIndex("by_document", (q) => q.eq("documentId", args.documentId))
            .collect();
    },
});

// Internal Mutation to save vectors
export const saveEmbeddings = internalMutation({
    args: {
        embeddings: v.array(v.object({
            documentId: v.id("documents"),
            clauseId: v.id("clauses"),
            text: v.string(),
            embedding: v.array(v.number()),
        })),
    },
    handler: async (ctx, args) => {
        for (const item of args.embeddings) {
            await ctx.db.insert("embeddings", item);
        }
    },
});

export const fetchResults = internalQuery({
    args: { ids: v.array(v.id("embeddings")) },
    handler: async (ctx, args) => {
        const docs = [];
        for (const id of args.ids) {
            const doc = await ctx.db.get(id);
            if (doc) docs.push(doc);
        }
        return docs;
    },
});
