"use client"

import { Button } from "@/app/components/ui/Button"
import { Input } from "@/app/components/ui/Input"
import { Label } from "@/app/components/ui/Label"
import { Badge } from "@/app/components/ui/Badge"
import { Add, Profile, SecurityUser, Trash, Copy, TickCircle, Link1 } from "iconsax-reactjs"
import { useState, useEffect } from "react"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"
import { Modal } from "@/app/components/ui/Modal"
import { cn } from "@/lib/utils"

export default function SettingsPage() {
    const profile = useQuery(api.settings.getCurrentProfile)
    const workspaces = useQuery(api.settings.listWorkspaces) || []

    // Get first workspace (or null)
    const activeWorkspace = workspaces[0]
    const members = useQuery(
        api.settings.listMembers,
        activeWorkspace ? { workspaceId: activeWorkspace._id } : "skip"
    ) || []

    const updateProfile = useMutation(api.settings.updateProfile)
    const createWorkspace = useMutation(api.settings.createWorkspace)
    const createInviteLink = useMutation(api.settings.createInviteLink)
    const removeMember = useMutation(api.settings.removeMember)

    const [name, setName] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [isInviteOpen, setIsInviteOpen] = useState(false)
    const [inviteCode, setInviteCode] = useState<string | null>(null)
    const [copied, setCopied] = useState(false)
    const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor")

    // Set initial name from profile
    useEffect(() => {
        if (profile?.name) setName(profile.name)
    }, [profile?.name])

    // Auto-create workspace if none exists
    useEffect(() => {
        if (profile && workspaces.length === 0) {
            createWorkspace({ name: "My Workspace" })
        }
    }, [profile, workspaces.length, createWorkspace])

    const handleSaveProfile = async () => {
        setIsSaving(true)
        try {
            await updateProfile({ name })
            setSaved(true)
            setTimeout(() => setSaved(false), 2000)
        } finally {
            setIsSaving(false)
        }
    }

    const handleGenerateInvite = async () => {
        if (!activeWorkspace) return
        const code = await createInviteLink({
            workspaceId: activeWorkspace._id,
            role: inviteRole
        })
        setInviteCode(code)
    }

    const handleCopyLink = () => {
        if (!inviteCode) return
        const url = `${window.location.origin}/invite/${inviteCode}`
        navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handleRemoveMember = async (memberId: Id<"workspaceMembers">) => {
        if (!activeWorkspace) return
        if (!confirm("Remove this member from the workspace?")) return
        await removeMember({ workspaceId: activeWorkspace._id, memberId })
    }

    const getInitials = (name: string) => {
        return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    }

    const getAvatarColor = (name: string) => {
        const colors = [
            "bg-zinc-200 text-zinc-700",
            "bg-zinc-300 text-zinc-800",
            "bg-zinc-100 text-zinc-600",
        ]
        return colors[name.length % colors.length]
    }

    if (!profile) {
        return (
            <div className="p-8 max-w-4xl mx-auto">
                <div className="animate-pulse space-y-8">
                    <div className="h-8 bg-zinc-200 rounded w-48"></div>
                    <div className="h-40 bg-zinc-100 rounded-2xl"></div>
                </div>
            </div>
        )
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-12">
            {/* Invite Modal */}
            <Modal
                isOpen={isInviteOpen}
                onClose={() => { setIsInviteOpen(false); setInviteCode(null); }}
                title="Invite Team Member"
                description="Share this link to invite someone to your workspace."
            >
                <div className="mt-6 space-y-6">
                    {!inviteCode ? (
                        <>
                            <div className="space-y-2">
                                <Label>Role</Label>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setInviteRole("editor")}
                                        className={cn(
                                            "flex-1 p-3 rounded-xl border text-sm font-medium transition-colors",
                                            inviteRole === "editor"
                                                ? "bg-zinc-900 text-white border-zinc-900"
                                                : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                                        )}
                                    >
                                        Editor
                                        <span className="block text-xs font-normal opacity-70 mt-0.5">
                                            Can edit documents
                                        </span>
                                    </button>
                                    <button
                                        onClick={() => setInviteRole("viewer")}
                                        className={cn(
                                            "flex-1 p-3 rounded-xl border text-sm font-medium transition-colors",
                                            inviteRole === "viewer"
                                                ? "bg-zinc-900 text-white border-zinc-900"
                                                : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                                        )}
                                    >
                                        Viewer
                                        <span className="block text-xs font-normal opacity-70 mt-0.5">
                                            Read-only access
                                        </span>
                                    </button>
                                </div>
                            </div>
                            <Button onClick={handleGenerateInvite} className="w-full">
                                <Link1 size={16} className="mr-2" />
                                Generate Invite Link
                            </Button>
                        </>
                    ) : (
                        <div className="space-y-4">
                            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                                <p className="text-xs text-zinc-500 mb-2">Invite Link</p>
                                <p className="text-sm font-mono break-all text-zinc-900">
                                    {window.location.origin}/invite/{inviteCode}
                                </p>
                            </div>
                            <Button onClick={handleCopyLink} className="w-full gap-2">
                                {copied ? <TickCircle size={16} /> : <Copy size={16} />}
                                {copied ? "Copied!" : "Copy Link"}
                            </Button>
                            <p className="text-xs text-zinc-400 text-center">
                                This link expires in 7 days
                            </p>
                        </div>
                    )}
                </div>
            </Modal>

            <div>
                <h1 className="text-2xl font-semibold text-black">Settings</h1>
                <p className="text-zinc-500 text-sm mt-1">Manage your account and team members.</p>
            </div>

            {/* Profile Section */}
            <section className="space-y-6">
                <div className="flex items-center gap-4 border-b border-zinc-200 pb-4">
                    <div className="h-10 w-10 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-500">
                        <Profile variant="Bulk" size={20} />
                    </div>
                    <div>
                        <h2 className="text-lg font-medium text-black">Your Profile</h2>
                        <p className="text-sm text-zinc-500">Update your personal information.</p>
                    </div>
                </div>

                <div className="grid gap-6 max-w-xl">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Display Name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                            id="email"
                            value={profile.email}
                            disabled
                            className="bg-zinc-50 text-zinc-500"
                        />
                    </div>
                    <div className="pt-2">
                        <Button
                            onClick={handleSaveProfile}
                            disabled={isSaving || name === profile.name}
                            className="bg-black text-white hover:bg-zinc-800"
                        >
                            {saved ? "Saved!" : isSaving ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </div>
            </section>

            {/* Team Management Section */}
            <section className="space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-500">
                            <SecurityUser variant="Bulk" size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-medium text-black">Team Members</h2>
                            <p className="text-sm text-zinc-500">
                                {activeWorkspace?.name || "Workspace"} • {members.length} member{members.length !== 1 ? "s" : ""}
                            </p>
                        </div>
                    </div>
                    <Button variant="outline" className="gap-2 text-xs h-9" onClick={() => setIsInviteOpen(true)}>
                        <Add size={16} />
                        Invite Member
                    </Button>
                </div>

                <div className="border border-zinc-200 rounded-2xl overflow-hidden bg-white">
                    <div className="grid grid-cols-1 divide-y divide-zinc-100">
                        {members.map((member) => (
                            <div key={member._id} className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={cn(
                                        "h-10 w-10 rounded-full flex items-center justify-center font-medium text-sm",
                                        getAvatarColor(member.name)
                                    )}>
                                        {getInitials(member.name)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-black">
                                            {member.name}
                                            {member.userId === profile.id && " (You)"}
                                        </p>
                                        <p className="text-xs text-zinc-500">{member.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <Badge
                                        variant={member.role === "owner" ? "secondary" : "outline"}
                                        className={member.role === "owner" ? "bg-zinc-100 text-zinc-600 border-zinc-200" : "text-zinc-500"}
                                    >
                                        {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                                    </Badge>
                                    {member.role !== "owner" && member.userId !== profile.id && (
                                        <button
                                            onClick={() => handleRemoveMember(member._id)}
                                            className="text-zinc-400 hover:text-zinc-600 transition-colors p-2"
                                        >
                                            <Trash size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                        {members.length === 0 && (
                            <div className="p-8 text-center text-zinc-400 text-sm">
                                No team members yet. Invite someone to get started.
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    )
}
