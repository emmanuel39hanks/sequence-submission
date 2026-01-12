
import { internalMutation } from "./_generated/server";

export const clearAll = internalMutation({
    args: {},
    handler: async (ctx) => {
        // List of tables to clear
        const tables = [
            "documents",
            "obligations",
            "clauses",
            "deals",
            "parties",
            "covenants",
            "activity_log"
        ];

        for (const table of tables) {
            const records = await ctx.db.query(table as any).collect();
            for (const record of records) {
                await ctx.db.delete(record._id);
            }
        }

        console.log("Database cleared successfully.");
    },
});
