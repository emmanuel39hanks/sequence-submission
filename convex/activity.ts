import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";

export const list = query({
    args: { limit: v.optional(v.number()) },
    handler: async (ctx, args) => {
        const limit = args.limit || 50;
        const activities = await ctx.db.query("activity_log")
            .order("desc")
            .take(limit);

        return activities;
    },
});

export const log = internalMutation({
    args: {
        documentId: v.optional(v.id("documents")),
        workspaceId: v.optional(v.id("workspaces")),
        type: v.union(v.literal("upload"), v.literal("status_change"), v.literal("note"), v.literal("extraction")),
        title: v.string(),
        description: v.string(),
        userId: v.string(),
    },
    handler: async (ctx, args) => {
        await ctx.db.insert("activity_log", {
            ...args,
            timestamp: Date.now(),
        });
    },
});
