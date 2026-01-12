import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";

export const list = query({
    args: {},
    handler: async (ctx) => {
        const covenants = await ctx.db.query("covenants").order("desc").collect();

        // Enrich with document names
        const documents = await ctx.db.query("documents").collect();
        const docMap = new Map(documents.map(d => [d._id, d.name]));

        const mappedCovenants = covenants.map(c => ({
            ...c,
            id: c._id, // Flatten ID for frontend
            documentName: docMap.get(c.documentId) || "Unknown Doc"
        }));

        // If no dedicated covenants exist, also pull from obligations with "Financial Covenant" category
        if (mappedCovenants.length === 0) {
            const obligations = await ctx.db.query("obligations").collect();
            const financialCovenants = obligations
                .filter(o => o.category === "Financial Covenant")
                .map(o => ({
                    _id: o._id,
                    id: o._id,
                    documentId: o.documentId,
                    name: o.actionSummary || "Financial Covenant",
                    type: "financial" as const,
                    threshold: "TBD", // Extract from text if available
                    thresholdOperator: "≥" as const,
                    currentValue: undefined,
                    unit: "",
                    status: o.status === "breached" ? "breached" as const :
                        o.status === "at_risk" ? "warning" as const : "compliant" as const,
                    lastUpdated: undefined,
                    documentName: docMap.get(o.documentId) || "Unknown Doc",
                }));
            return financialCovenants;
        }

        return mappedCovenants;
    },
});

export const updateValue = mutation({
    args: {
        id: v.id("covenants"),
        currentValue: v.string(),
    },
    handler: async (ctx, args) => {
        const covenant = await ctx.db.get(args.id);
        if (!covenant) throw new Error("Covenant not found");

        // Calculate new status
        // Simple parsing logic (same as frontend for consistency, but secure on server)
        const current = parseFloat(args.currentValue.replace(/,/g, ""));
        const threshold = parseFloat(covenant.threshold.replace(/,/g, ""));
        let newStatus: "compliant" | "warning" | "breached" = "compliant";

        if (covenant.thresholdOperator === "≤" || covenant.thresholdOperator === "<") {
            if (current > threshold) newStatus = "breached";
            else if (current > threshold * 0.9) newStatus = "warning";
        } else if (covenant.thresholdOperator === "≥" || covenant.thresholdOperator === ">") {
            if (current < threshold) newStatus = "breached";
            else if (current < threshold * 1.1) newStatus = "warning";
        }

        await ctx.db.patch(args.id, {
            currentValue: args.currentValue,
            status: newStatus,
            lastUpdated: new Date().toISOString(),
        });

        // Log activity
        const doc = await ctx.db.get(covenant.documentId);
        await ctx.db.insert("activity_log", {
            documentId: covenant.documentId,
            type: "status_change",
            title: `Covenant Updated: ${covenant.name}`,
            description: `Value updated to ${args.currentValue}${covenant.unit}. Status: ${newStatus.toUpperCase()}`,
            userId: "User (Demo)", // Placeholder until auth is stricter
            timestamp: Date.now(),
        });

        return newStatus;
    },
});

export const seedMockData = mutation({
    args: {},
    handler: async (ctx) => {
        // Find a document to attach to, or none
        const docs = await ctx.db.query("documents").take(1);
        if (docs.length === 0) return "No documents found to attach mock data to.";
        const docId = docs[0]._id;

        await ctx.db.insert("covenants", {
            documentId: docId,
            name: "Leverage Ratio",
            type: "financial",
            threshold: "3.50",
            thresholdOperator: "≤",
            unit: "x",
            status: "compliant",
            currentValue: "2.8",
            lastUpdated: new Date().toISOString(),
        });

        await ctx.db.insert("covenants", {
            documentId: docId,
            name: "Interest Coverage",
            type: "financial",
            threshold: "2.00",
            thresholdOperator: "≥",
            unit: "x",
            status: "warning",
            currentValue: "2.1",
            lastUpdated: new Date().toISOString(),
        });

        return "Seeded 2 mock covenants";
    }
});
