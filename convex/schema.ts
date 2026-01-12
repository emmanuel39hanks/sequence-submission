import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // Workspaces
    workspaces: defineTable({
        name: v.string(),
        ownerId: v.string(), // Better Auth user ID
        createdAt: v.number(),
    }).index("by_owner", ["ownerId"]),

    // Workspace Members (links users to workspaces)
    workspaceMembers: defineTable({
        workspaceId: v.id("workspaces"),
        userId: v.string(),           // Better Auth user ID
        email: v.string(),
        name: v.string(),
        role: v.union(v.literal("owner"), v.literal("editor"), v.literal("viewer")),
        joinedAt: v.number(),
    }).index("by_workspace", ["workspaceId"])
        .index("by_userId", ["userId"])
        .index("by_email", ["email"]),

    // Invite Links
    inviteLinks: defineTable({
        workspaceId: v.id("workspaces"),
        code: v.string(),             // Unique invite code
        role: v.union(v.literal("editor"), v.literal("viewer")),
        createdBy: v.string(),        // User ID who created
        createdAt: v.number(),
        expiresAt: v.optional(v.number()),
        usedBy: v.optional(v.string()), // User ID who used it
        usedAt: v.optional(v.number()),
    }).index("by_code", ["code"]).index("by_workspace", ["workspaceId"]),

    // Domain Tables
    // Domain Tables
    deals: defineTable({
        name: v.string(),
        workspaceId: v.id("workspaces"),
        status: v.string(), // e.g., "active", "closed"
        createdAt: v.number(),
    }).index("by_workspace", ["workspaceId"]),

    parties: defineTable({
        name: v.string(),
        role: v.union(
            v.literal("Borrower"),
            v.literal("Administrative Agent"),
            v.literal("Lender"),
            v.literal("Guarantor"),
            v.literal("Other")
        ),
        dealId: v.id("deals"),
        confidence: v.number(),
    }).index("by_deal", ["dealId"]),

    documents: defineTable({
        workspaceId: v.optional(v.id("workspaces")),
        dealId: v.optional(v.id("deals")), // Linked to a deal
        storageId: v.id("_storage"),
        name: v.string(),
        status: v.union(
            v.literal("uploading"),
            v.literal("processing"),
            v.literal("completed"),
            v.literal("failed")
        ),
        uploadedAt: v.number(),
        processingAttempt: v.number(),
        obligationCount: v.optional(v.number()),
        userId: v.optional(v.string()), // Uploader
        content: v.optional(v.string()),
        documentMap: v.optional(v.string()), // JSON string of "Article 1" -> { start, end }
    }).index("by_workspace", ["workspaceId"]).index("by_deal", ["dealId"]),

    clauses: defineTable({
        documentId: v.id("documents"),
        type: v.string(),
        sourceText: v.string(),
        normalizedText: v.string(),
        page: v.number(),
        confidence: v.number(),
    }).index("by_document", ["documentId"]),

    obligations: defineTable({
        documentId: v.id("documents"),
        // New Operational Fields
        responsibleParty: v.string(), // e.g., "Borrower"
        actionSummary: v.string(),    // "Deliver unaudited financial statements..."
        category: v.string(),         // "Reporting", "Financial Covenant", etc.

        // Temporal
        dueRule: v.optional(v.string()), // "45 days after fiscal quarter end"
        recurrence: v.optional(v.string()), // "Quarterly"
        nextDueDate: v.optional(v.string()), // ISO date

        // Risk
        status: v.union(
            v.literal("on_track"),
            v.literal("at_risk"),
            v.literal("breached")
        ),
        resolutionStatus: v.union(
            v.literal("open"),
            v.literal("under_review"),
            v.literal("waived"),
            v.literal("resolved")
        ),
        defaultConsequence: v.optional(v.string()), // "Event of Default"
        severity: v.optional(v.string()), // "High"
        confidence: v.optional(v.number()),

        // Linkage
        sourceClauseId: v.id("clauses"),
    }).index("by_document", ["documentId"]),

    covenants: defineTable({
        documentId: v.id("documents"),
        name: v.string(),
        type: v.union(v.literal("financial"), v.literal("reporting"), v.literal("operational")),
        threshold: v.string(),
        thresholdOperator: v.union(v.literal("≤"), v.literal("≥"), v.literal("="), v.literal("<"), v.literal(">")),
        currentValue: v.optional(v.string()),
        unit: v.string(), // x, %, USD
        status: v.union(v.literal("compliant"), v.literal("warning"), v.literal("breached")),
        lastUpdated: v.optional(v.string()), // ISO date string
    }).index("by_document", ["documentId"]),

    extractionJobs: defineTable({
        documentId: v.id("documents"),
        type: v.union(v.literal("map"), v.literal("definitions"), v.literal("covenants"), v.literal("financials"), v.literal("verify")),
        status: v.union(v.literal("pending"), v.literal("processing"), v.literal("completed"), v.literal("failed")),
        result: v.optional(v.string()), // JSON result
        workerId: v.optional(v.string()),
        startTime: v.number(),
        endTime: v.optional(v.number()),
    }).index("by_document", ["documentId"]),

    embeddings: defineTable({
        documentId: v.id("documents"),
        clauseId: v.id("clauses"),
        text: v.string(),
        embedding: v.array(v.number()), // Vector
        metadata: v.optional(v.string()), // JSON metadata
    }).vectorIndex("by_embedding", {
        vectorField: "embedding",
        dimensions: 3072, // OpenAI text-embedding-3-large
        filterFields: ["documentId"],
    }).index("by_document", ["documentId"]),

    activity_log: defineTable({
        documentId: v.optional(v.id("documents")),
        workspaceId: v.optional(v.id("workspaces")),
        type: v.union(v.literal("upload"), v.literal("status_change"), v.literal("note"), v.literal("extraction")),
        title: v.string(),
        description: v.string(),
        userId: v.string(),
        timestamp: v.number(),
    }).index("by_timestamp", ["timestamp"]),
});
