
import { v } from "convex/values";
import { query } from "./_generated/server";
import { authComponent } from "./auth";

// List all deals
export const list = query({
    args: {},
    handler: async (ctx) => {
        // Auth check (Optional for MVP, but good practice)
        // let userId: string | undefined = undefined;
        // try {
        //     const user = await authComponent.getAuthUser(ctx);
        //     if (user) userId = user._id;
        // } catch (e) { }

        // Fetch all deals
        const deals = await ctx.db.query("deals").order("desc").collect();

        // Enrich with stats (Active Obligations, Risk Score)
        // This N+1 query pattern is okay for small N (Deals). 
        // For production, we'd denormalize or use an aggregate table.
        const enrichedDeals = await Promise.all(deals.map(async (deal) => {
            const documents = await ctx.db
                .query("documents")
                .withIndex("by_deal", q => q.eq("dealId", deal._id))
                .collect();

            const parties = await ctx.db
                .query("parties")
                .withIndex("by_deal", q => q.eq("dealId", deal._id))
                .collect();

            // Fetch obligations for all docs in this deal
            // Note: This matches the "Deal -> Docs -> Obligations" hierarchy
            let totalObligations = 0;
            let onTrack = 0;
            let atRisk = 0;
            let breached = 0;
            let nextDeadline: string | null = null;

            for (const doc of documents) {
                const docObligations = await ctx.db
                    .query("obligations")
                    .withIndex("by_document", q => q.eq("documentId", doc._id))
                    .collect();

                totalObligations += docObligations.length;
                onTrack += docObligations.filter(o => o.status === "on_track").length;
                atRisk += docObligations.filter(o => o.status === "at_risk").length;
                breached += docObligations.filter(o => o.status === "breached").length;

                // Find earliest future deadline
                // Naive sort
                const docNext = docObligations
                    .map(o => o.nextDueDate || o.dueRule) // Use calc date or rule
                    .filter(d => d && !d.includes("days") && !isNaN(Date.parse(d))) // Basic check for ISO date
                    .sort()[0];

                if (docNext) {
                    if (!nextDeadline || docNext < nextDeadline) {
                        nextDeadline = docNext;
                    }
                }
            }

            // Calculate Risk Score (0-100)
            const riskScore = totalObligations > 0
                ? Math.round(((breached * 100) + (atRisk * 50)) / totalObligations)
                : 0;

            return {
                ...deal,
                documentCount: documents.length,
                partyCount: parties.length,
                totalObligations,
                onTrack,
                atRisk,
                breached,
                riskScore,
                nextDeadline,
                parties: parties.map(p => p.name).slice(0, 3) // Preview parties
            };
        }));

        return enrichedDeals;
    },
});

export const get = query({
    args: { id: v.id("deals") },
    handler: async (ctx, args) => {
        const deal = await ctx.db.get(args.id);
        if (!deal) return null;

        const parties = await ctx.db
            .query("parties")
            .withIndex("by_deal", q => q.eq("dealId", args.id))
            .collect();

        const documents = await ctx.db
            .query("documents")
            .withIndex("by_deal", q => q.eq("dealId", args.id))
            .collect();

        return {
            ...deal,
            parties,
            documents
        };
    },
});
