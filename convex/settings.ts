import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";

// ============ QUERIES ============

// Get current user's profile
export const getCurrentProfile = query({
    args: {},
    handler: async (ctx) => {
        try {
            const user = await authComponent.getAuthUser(ctx);
            if (!user) return null;
            return {
                id: user._id,
                name: user.name,
                email: user.email,
                image: user.image,
            };
        } catch {
            return null;
        }
    },
});

// List user's workspaces
export const listWorkspaces = query({
    args: {},
    handler: async (ctx) => {
        try {
            const user = await authComponent.getAuthUser(ctx);
            if (!user) return [];

            // Get workspaces where user is a member
            const memberships = await ctx.db
                .query("workspaceMembers")
                .withIndex("by_userId", (q) => q.eq("userId", user._id))
                .collect();

            const workspaces = await Promise.all(
                memberships.map(async (m) => {
                    const workspace = await ctx.db.get(m.workspaceId);
                    return workspace ? { ...workspace, role: m.role } : null;
                })
            );

            return workspaces.filter(Boolean);
        } catch {
            return [];
        }
    },
});

// List workspace members
export const listMembers = query({
    args: { workspaceId: v.id("workspaces") },
    handler: async (ctx, args) => {
        const members = await ctx.db
            .query("workspaceMembers")
            .withIndex("by_workspace", (q) => q.eq("workspaceId", args.workspaceId))
            .collect();
        return members;
    },
});

// Get invite by code
export const getInviteByCode = query({
    args: { code: v.string() },
    handler: async (ctx, args) => {
        const invite = await ctx.db
            .query("inviteLinks")
            .withIndex("by_code", (q) => q.eq("code", args.code))
            .first();

        if (!invite) return null;

        // Check if already used or expired
        if (invite.usedAt) return { ...invite, status: "used" };
        if (invite.expiresAt && invite.expiresAt < Date.now()) {
            return { ...invite, status: "expired" };
        }

        // Get workspace info
        const workspace = await ctx.db.get(invite.workspaceId);
        return { ...invite, status: "valid", workspaceName: workspace?.name };
    },
});

// ============ MUTATIONS ============

// Create a new workspace
export const createWorkspace = mutation({
    args: { name: v.string() },
    handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthenticated");

        // Create workspace
        const workspaceId = await ctx.db.insert("workspaces", {
            name: args.name,
            ownerId: user._id,
            createdAt: Date.now(),
        });

        // Add creator as owner member
        await ctx.db.insert("workspaceMembers", {
            workspaceId,
            userId: user._id,
            email: user.email,
            name: user.name,
            role: "owner",
            joinedAt: Date.now(),
        });

        return workspaceId;
    },
});

// Update user profile name
export const updateProfile = mutation({
    args: { name: v.string() },
    handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthenticated");

        // Update name in all workspace memberships
        const memberships = await ctx.db
            .query("workspaceMembers")
            .withIndex("by_userId", (q) => q.eq("userId", user._id))
            .collect();

        for (const m of memberships) {
            await ctx.db.patch(m._id, { name: args.name });
        }

        return { success: true };
    },
});

// Generate invite link
export const createInviteLink = mutation({
    args: {
        workspaceId: v.id("workspaces"),
        role: v.union(v.literal("editor"), v.literal("viewer")),
    },
    handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthenticated");

        // Generate unique code
        const code = Math.random().toString(36).substring(2, 10).toUpperCase();

        await ctx.db.insert("inviteLinks", {
            workspaceId: args.workspaceId,
            code,
            role: args.role,
            createdBy: user._id,
            createdAt: Date.now(),
            expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        return code;
    },
});

// Accept invite
export const acceptInvite = mutation({
    args: { code: v.string() },
    handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthenticated");

        const invite = await ctx.db
            .query("inviteLinks")
            .withIndex("by_code", (q) => q.eq("code", args.code))
            .first();

        if (!invite) throw new Error("Invalid invite code");
        if (invite.usedAt) throw new Error("Invite already used");
        if (invite.expiresAt && invite.expiresAt < Date.now()) {
            throw new Error("Invite expired");
        }

        // Check if already a member
        const existing = await ctx.db
            .query("workspaceMembers")
            .withIndex("by_workspace", (q) => q.eq("workspaceId", invite.workspaceId))
            .filter((q) => q.eq(q.field("userId"), user._id))
            .first();

        if (existing) throw new Error("Already a member of this workspace");

        // Add user as member
        await ctx.db.insert("workspaceMembers", {
            workspaceId: invite.workspaceId,
            userId: user._id,
            email: user.email,
            name: user.name,
            role: invite.role,
            joinedAt: Date.now(),
        });

        // Mark invite as used
        await ctx.db.patch(invite._id, {
            usedBy: user._id,
            usedAt: Date.now(),
        });

        return invite.workspaceId;
    },
});

// Remove member
export const removeMember = mutation({
    args: {
        workspaceId: v.id("workspaces"),
        memberId: v.id("workspaceMembers"),
    },
    handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthenticated");

        // Check if user is owner
        const callerMember = await ctx.db
            .query("workspaceMembers")
            .withIndex("by_workspace", (q) => q.eq("workspaceId", args.workspaceId))
            .filter((q) => q.eq(q.field("userId"), user._id))
            .first();

        if (!callerMember || callerMember.role !== "owner") {
            throw new Error("Only owners can remove members");
        }

        // Can't remove yourself
        const targetMember = await ctx.db.get(args.memberId);
        if (targetMember?.userId === user._id) {
            throw new Error("Cannot remove yourself");
        }

        await ctx.db.delete(args.memberId);
        return { success: true };
    },
});

// Update member role
export const updateMemberRole = mutation({
    args: {
        memberId: v.id("workspaceMembers"),
        role: v.union(v.literal("editor"), v.literal("viewer")),
    },
    handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthenticated");

        const member = await ctx.db.get(args.memberId);
        if (!member) throw new Error("Member not found");

        // Check if user is owner of workspace
        const callerMember = await ctx.db
            .query("workspaceMembers")
            .withIndex("by_workspace", (q) => q.eq("workspaceId", member.workspaceId))
            .filter((q) => q.eq(q.field("userId"), user._id))
            .first();

        if (!callerMember || callerMember.role !== "owner") {
            throw new Error("Only owners can change roles");
        }

        await ctx.db.patch(args.memberId, { role: args.role });
        return { success: true };
    },
});
