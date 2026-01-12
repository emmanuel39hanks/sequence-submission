import { internalMutation, internalAction } from "./_generated/server";
import { components } from "./_generated/api";

// Reset all Domain Data (documents, clauses, obligations, workspaces, members, invites)
export const resetDomainData = internalMutation({
    args: {},
    handler: async (ctx) => {
        const documents = await ctx.db.query("documents").collect();
        const clauses = await ctx.db.query("clauses").collect();
        const obligations = await ctx.db.query("obligations").collect();
        const deals = await ctx.db.query("deals").collect();
        const parties = await ctx.db.query("parties").collect();
        const covenants = await ctx.db.query("covenants").collect();
        const activity = await ctx.db.query("activity_log").collect();
        const workspaces = await ctx.db.query("workspaces").collect();
        const members = await ctx.db.query("workspaceMembers").collect();
        const invites = await ctx.db.query("inviteLinks").collect();

        for (const doc of documents) await ctx.db.delete(doc._id);
        for (const clause of clauses) await ctx.db.delete(clause._id);
        for (const obligation of obligations) await ctx.db.delete(obligation._id);
        for (const deal of deals) await ctx.db.delete(deal._id);
        for (const party of parties) await ctx.db.delete(party._id);
        for (const cov of covenants) await ctx.db.delete(cov._id);
        for (const act of activity) await ctx.db.delete(act._id);

        for (const workspace of workspaces) await ctx.db.delete(workspace._id);
        for (const member of members) await ctx.db.delete(member._id);
        for (const invite of invites) await ctx.db.delete(invite._id);

        return `Deleted: ${documents.length} docs, ${obligations.length} obls, ${deals.length} deals, ${parties.length} parties, ${covenants.length} covenants.`;
    },
});

// Reset ALL Better Auth component data using the adapter's deleteMany
export const resetAuthData = internalAction({
    args: {},
    handler: async (ctx) => {
        // The component stores auth data in its own tables, not our schema tables.
        const models = [
            "user",
            "session",
            "account",
            "verification",
            "rateLimit",
        ] as const;

        const counts: Record<string, string> = {};

        for (const model of models) {
            try {
                // Delete all records for this model - use explicit type
                await ctx.runMutation(
                    components.betterAuth.adapter.deleteMany,
                    {
                        input: {
                            model,
                        } as any,
                        paginationOpts: {
                            numItems: 1000,
                            cursor: null,
                        },
                    }
                );

                counts[model] = "cleared";
                console.log(`Cleared ${model} table`);
            } catch (error: any) {
                console.log(`Could not clear ${model}:`, error.message);
                counts[model] = `error: ${error.message}`;
            }
        }

        return `Auth Reset Complete: ${JSON.stringify(counts)}`;
    },
});

// Full reset - call both in sequence
export const fullReset = internalAction({
    args: {},
    handler: async (ctx): Promise<string> => {
        // First clear domain data
        const domainResult: string = await ctx.runMutation(
            components.betterAuth.adapter.deleteMany as any, // placeholder - actual call below
        ).catch(() => "") || "";

        // Actually run the mutations
        const { internal } = await import("./_generated/api");
        const actualDomainResult = await ctx.runMutation(internal.admin.resetDomainData);
        console.log("Domain reset:", actualDomainResult);

        // Then clear auth data  
        const authResult = await ctx.runAction(internal.admin.resetAuthData);
        console.log("Auth reset:", authResult);

        return `Full reset complete.\n${actualDomainResult}\n${authResult}`;
    },
});
