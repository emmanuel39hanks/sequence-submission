import { v } from "convex/values";
import { mutation, query, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { authComponent } from "./auth";

export const generateUploadUrl = mutation({
    args: {},
    handler: async (ctx) => {
        return await ctx.storage.generateUploadUrl();
    },
});


export const create = mutation({
    args: {
        storageId: v.id("_storage"),
        name: v.string(),
    },
    handler: async (ctx, args) => {
        // Try to get authenticated user, but allow upload without auth for now
        let userId: string | undefined = undefined;
        try {
            const user = await authComponent.getAuthUser(ctx);
            if (user) {
                userId = user._id;
            }
        } catch (e) {
            console.log("Creating document without auth (anonymous upload)");
        }

        const documentId = await ctx.db.insert("documents", {
            storageId: args.storageId,
            name: args.name,
            status: "processing", // Initial status
            uploadedAt: Date.now(),
            processingAttempt: 0,
            obligationCount: 0,
            userId: userId,
        });

        // Trigger Job 1: Ingest
        await ctx.scheduler.runAfter(0, (internal as any).actions.ingestDocument, {
            documentId,
            storageId: args.storageId,
        });

        // Log upload activity
        await ctx.scheduler.runAfter(0, (internal as any).activity.log, {
            documentId,
            type: "upload",
            title: "Document Uploaded",
            description: `"${args.name}" uploaded. pipeline started.`,
            userId: userId || "Anonymous",
        });

        return documentId;
    },
});


export const list = query({
    args: {},
    handler: async (ctx) => {
        let userId: string | undefined = undefined;
        try {
            const user = await authComponent.getAuthUser(ctx);
            if (user) userId = user._id;
        } catch (e) { }

        if (userId) {
            return await ctx.db.query("documents")
                .filter(q => q.eq(q.field("userId"), userId))
                .order("desc")
                .collect();
        } else {
            return await ctx.db.query("documents").order("desc").collect();
        }
    },
});

export const get = query({
    args: { id: v.id("documents") },
    handler: async (ctx, args) => {
        const document = await ctx.db.get(args.id);
        if (!document) return null;

        let userId: string | undefined = undefined;
        try {
            const user = await authComponent.getAuthUser(ctx);
            if (user) userId = user._id;
        } catch (e) { }

        if (document.userId && userId && document.userId !== userId) {
            return null;
        }

        const fileUrl = await ctx.storage.getUrl(document.storageId);
        const obligations = await ctx.db
            .query("obligations")
            .withIndex("by_document", (q) => q.eq("documentId", args.id))
            .collect();
        const clauses = await ctx.db
            .query("clauses")
            .withIndex("by_document", (q) => q.eq("documentId", args.id))
            .collect();

        return { ...document, fileUrl, obligations, clauses };
    },
});

export const listObligations = query({
    args: {},
    handler: async (ctx) => {
        const obligations = await ctx.db.query("obligations").order("desc").collect();
        const documents = await ctx.db.query("documents").collect();
        const docMap = new Map(documents.map(d => [d._id, d.name]));
        return obligations.map(o => ({
            ...o,
            documentName: docMap.get(o.documentId) || "Unknown",
        }));
    },
});

export const getAlerts = query({
    args: {},
    handler: async (ctx) => {
        const allDocs = await ctx.db.query("documents").collect();
        const recentDocuments = allDocs.sort((a, b) => b.uploadedAt - a.uploadedAt).slice(0, 5);
        const allObligations = await ctx.db.query("obligations").collect();
        const alerts = [];
        for (const doc of recentDocuments) {
            if (doc.status === "completed" && (Date.now() - doc.uploadedAt) < 86400000) {
                alerts.push({
                    id: `doc-${doc._id}`,
                    title: "Document Processed",
                    description: `${doc.name} has been successfully analyzed. ${doc.obligationCount} obligations found.`,
                    type: "success",
                    time: new Date(doc.uploadedAt).toLocaleString(),
                    read: false,
                });
            }
        }
        for (const obl of allObligations) {
            if (obl.status === "breached" && obl.resolutionStatus === "open") {
                alerts.push({
                    id: `obl-breach-${obl._id}`,
                    title: "Critical: Obligation Breached",
                    description: `Immediate action required.`,
                    type: "critical",
                    time: "Now",
                    read: false,
                });
            } else if (obl.status === "at_risk" && obl.resolutionStatus === "open") {
                alerts.push({
                    id: `obl-risk-${obl._id}`,
                    title: "Covenant Risk Detected",
                    description: `Obligation is flagged as At Risk.`,
                    type: "warning",
                    time: "Now",
                    read: false,
                });
            }
        }
        return alerts;
    },
});

export const resolveObligation = mutation({
    args: {
        obligationId: v.id("obligations"),
        status: v.union(v.literal("on_track"), v.literal("at_risk"), v.literal("breached")),
        resolutionStatus: v.union(v.literal("open"), v.literal("under_review"), v.literal("waived"), v.literal("resolved")),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.obligationId, {
            status: args.status,
            resolutionStatus: args.resolutionStatus,
        });
    },
});

export const getDashboardStats = query({
    args: {},
    handler: async (ctx) => {
        const allDocs = await ctx.db.query("documents").collect();
        const recentDocuments = allDocs.sort((a, b) => b.uploadedAt - a.uploadedAt).slice(0, 5);
        const allObligations = await ctx.db.query("obligations").collect();
        const totalDocuments = allDocs.length;
        const totalObligations = allObligations.length;
        const atRiskObligations = allObligations.filter(o => o.status === "at_risk").length;
        return {
            totalDocuments,
            totalObligations,
            atRiskObligations,
            recentDocuments,
        };
    },
});

export const getInternal = internalQuery({
    args: { documentId: v.id("documents") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.documentId);
    },
});

export const saveRawContent = internalMutation({
    args: {
        documentId: v.id("documents"),
        content: v.string(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.documentId, {
            content: args.content,
        });
    },
});

export const savePartiesAndDeal = internalMutation({
    args: {
        documentId: v.id("documents"),
        parties: v.array(v.object({
            name: v.string(),
            role: v.string(),
            confidence: v.number(),
        })),
    },
    handler: async (ctx, args) => {
        const doc = await ctx.db.get(args.documentId);
        if (!doc) throw new Error("Doc not found");

        let workspaceId = doc.workspaceId;

        // Fallback: If doc has no workspaceId, try to find one via userId
        if (!workspaceId && doc.userId) {
            const member = await ctx.db
                .query("workspaceMembers")
                .withIndex("by_userId", (q) => q.eq("userId", doc.userId!))
                .first();
            if (member) {
                workspaceId = member.workspaceId;
                // Optional: patch doc to have it for future
                await ctx.db.patch(args.documentId, { workspaceId });
            }
        }

        if (!workspaceId) {
            console.error(`[savePartiesAndDeal] No workspaceId found for doc ${args.documentId}`);
            // We cannot create a deal without a workspaceId per schema.
            // For resilience, we could create a placeholder or abort. 
            // Aborting is safer than invalid data.
            throw new Error("Cannot create Deal: Missing workspaceId");
        }

        // 1. Create Deal (One deal per doc for now, or naive logic)
        // In a real app, user selects deal at upload. Here we auto-create.
        const dealId = await ctx.db.insert("deals", {
            name: `${doc.name} Deal`,
            workspaceId,
            status: "active",
            createdAt: Date.now(),
        });

        // 2. Link Doc to Deal
        await ctx.db.patch(args.documentId, { dealId });

        // 3. Save Parties
        for (const party of args.parties) {
            // Strict casting for role to match schema union if needed, 
            // but v.string() in args allows flexibility if schema has union.
            // Schema has Union. We should map or cast.
            // Let's assume LLM output matches schema literal.
            // If not, we fallback to "Other".
            let role = party.role;
            const validRoles = ["Borrower", "Administrative Agent", "Lender", "Guarantor"];
            if (!validRoles.includes(role)) role = "Other";

            await ctx.db.insert("parties", {
                dealId,
                name: party.name,
                role: role as any,
                confidence: party.confidence,
            });
        }
    },
});

export const saveClauses = internalMutation({
    args: {
        documentId: v.id("documents"),
        clauses: v.array(v.object({
            type: v.string(),
            sourceText: v.string(),
            normalizedText: v.string(),
            page: v.number(),
            confidence: v.number(),
        })),
    },
    handler: async (ctx, args) => {
        for (const clause of args.clauses) {
            await ctx.db.insert("clauses", {
                documentId: args.documentId,
                ...clause
            });
        }
    },
});

export const saveDocumentMap = internalMutation({
    args: {
        documentId: v.id("documents"),
        map: v.string(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.documentId, {
            documentMap: args.map,
        });
    },
});



export const saveObligations = internalMutation({
    args: {
        documentId: v.id("documents"),
        obligations: v.array(v.object({
            responsible_party: v.string(),
            action_summary: v.string(),
            category: v.string(),
            source_clause: v.string(),
            due_rule: v.optional(v.string()),
            recurrence: v.optional(v.string()),
            default_consequence: v.optional(v.string()),
            severity: v.optional(v.string()),
            confidence_score: v.optional(v.number()),
        })),
    },
    handler: async (ctx, args) => {
        // We need to create a dummy clause because schema requires `sourceClauseId`.
        // Or we loosen schema? Schema requires `sourceClauseId`.
        // The new extraction doesn't give us clause IDs unless we persisted clauses in Job 1.
        // Job 1 only saved raw markdown. 
        // We need to either:
        // A) Create a "Generative Clause" entry for each obligation.
        // B) Make sourceClauseId optional in schema. 
        // C) Actually extract clauses in Job 1?
        // Let's go with (A) for now to satisfy schema strictness.

        for (const obl of args.obligations) {
            // Create synthetic clause record for traceability
            const clauseId = await ctx.db.insert("clauses", {
                documentId: args.documentId,
                type: "Generative",
                sourceText: obl.source_clause || "", // Text snippet
                normalizedText: obl.action_summary,
                page: 1, // Placeholder
                confidence: obl.confidence_score || 0.9,
            });

            await ctx.db.insert("obligations", {
                documentId: args.documentId,
                sourceClauseId: clauseId,

                // New Fields
                responsibleParty: obl.responsible_party,
                actionSummary: obl.action_summary,
                category: obl.category,
                dueRule: obl.due_rule,
                recurrence: obl.recurrence,
                defaultConsequence: obl.default_consequence,
                severity: obl.severity,
                confidence: obl.confidence_score,

                // Legacy Fields (Required by Schema? Check schema.ts)
                // Schema updated: `status`, `resolutionStatus` are required.
                status: "on_track",
                resolutionStatus: "open",
            });
        }

        // Get current count and ADD to it (chunked processing adds incrementally)
        const doc = await ctx.db.get(args.documentId);
        const currentCount = doc?.obligationCount || 0;
        await ctx.db.patch(args.documentId, {
            obligationCount: currentCount + args.obligations.length
        });
    },
});

export const finalizeProcessing = internalMutation({
    args: { documentId: v.id("documents") },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.documentId, {
            status: "completed",
        });

        // Log completion
        await ctx.scheduler.runAfter(0, (internal as any).activity.log, {
            documentId: args.documentId,
            type: "extraction",
            title: "Processing Completed",
            description: "Deep analysis finished. Deal and parties linked.",
            userId: "System",
        });
    },
});

export const markFailed = internalMutation({
    args: {
        documentId: v.id("documents"),
        errorMessage: v.string(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.documentId, {
            status: "failed",
        });
    },
});
