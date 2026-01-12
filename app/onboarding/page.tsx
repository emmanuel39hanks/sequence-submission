"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useMutation, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Button } from "@/app/components/ui/Button"
import { Input } from "@/app/components/ui/Input"
import { Label } from "@/app/components/ui/Label"
import { Building, People, ArrowRight2, Copy, TickCircle, Link1 } from "iconsax-reactjs"
import { cn } from "@/lib/utils"

type Step = "workspace" | "invite" | "complete"

export default function OnboardingPage() {
    const router = useRouter()
    const [step, setStep] = useState<Step>("workspace")
    const [workspaceName, setWorkspaceName] = useState("")
    const [isCreating, setIsCreating] = useState(false)
    const [inviteCode, setInviteCode] = useState<string | null>(null)
    const [copied, setCopied] = useState(false)
    const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor")

    const profile = useQuery(api.settings.getCurrentProfile)
    const workspaces = useQuery(api.settings.listWorkspaces) || []
    const createWorkspace = useMutation(api.settings.createWorkspace)
    const createInviteLink = useMutation(api.settings.createInviteLink)

    // If user already has workspaces, redirect to console
    if (workspaces.length > 0 && step === "workspace") {
        router.push("/console")
        return null
    }

    const handleCreateWorkspace = async () => {
        if (!workspaceName.trim()) return
        setIsCreating(true)
        try {
            await createWorkspace({ name: workspaceName.trim() })
            setStep("invite")
        } finally {
            setIsCreating(false)
        }
    }

    const handleGenerateInvite = async () => {
        const ws = workspaces[0]
        if (!ws) return
        const code = await createInviteLink({ workspaceId: ws._id, role: inviteRole })
        setInviteCode(code)
    }

    const handleCopyLink = () => {
        if (!inviteCode) return
        const url = `${window.location.origin}/invite/${inviteCode}`
        navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handleSkip = () => {
        router.push("/console")
    }

    const handleComplete = () => {
        router.push("/console")
    }

    if (!profile) {
        return (
            <div className="min-h-screen bg-[#F4F0EC] flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-zinc-200 border-t-zinc-900 rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#F4F0EC] flex items-center justify-center p-6">
            <div className="w-full max-w-lg">
                {/* Progress */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    {["workspace", "invite", "complete"].map((s, i) => (
                        <div key={s} className="flex items-center gap-2">
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
                                step === s ? "bg-zinc-900 text-white" :
                                    ["workspace", "invite", "complete"].indexOf(step) > i ? "bg-zinc-900 text-white" :
                                        "bg-zinc-200 text-zinc-500"
                            )}>
                                {i + 1}
                            </div>
                            {i < 2 && (
                                <div className={cn(
                                    "w-8 h-0.5 transition-colors",
                                    ["workspace", "invite", "complete"].indexOf(step) > i ? "bg-zinc-900" : "bg-zinc-200"
                                )} />
                            )}
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-8">
                    {/* Step 1: Create Workspace */}
                    {step === "workspace" && (
                        <div className="space-y-6">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-zinc-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <Building size={32} className="text-zinc-600" variant="Bold" />
                                </div>
                                <h1 className="text-2xl font-semibold text-zinc-900">Create your workspace</h1>
                                <p className="text-zinc-500 text-sm mt-1">
                                    Welcome, {profile.name}! Let's set up your first workspace.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="workspace-name">Workspace Name</Label>
                                <Input
                                    id="workspace-name"
                                    placeholder="e.g. Acme Corp Legal"
                                    value={workspaceName}
                                    onChange={(e) => setWorkspaceName(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleCreateWorkspace()}
                                />
                            </div>

                            <Button
                                onClick={handleCreateWorkspace}
                                disabled={isCreating || !workspaceName.trim()}
                                className="w-full gap-2"
                            >
                                {isCreating ? "Creating..." : "Create Workspace"}
                                <ArrowRight2 size={16} />
                            </Button>
                        </div>
                    )}

                    {/* Step 2: Invite Team */}
                    {step === "invite" && (
                        <div className="space-y-6">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-zinc-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <People size={32} className="text-zinc-600" variant="Bold" />
                                </div>
                                <h1 className="text-2xl font-semibold text-zinc-900">Invite your team</h1>
                                <p className="text-zinc-500 text-sm mt-1">
                                    Share an invite link with your colleagues.
                                </p>
                            </div>

                            {!inviteCode ? (
                                <>
                                    <div className="space-y-2">
                                        <Label>Member Role</Label>
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={() => setInviteRole("editor")}
                                                className={cn(
                                                    "p-4 rounded-xl border text-left transition-colors",
                                                    inviteRole === "editor"
                                                        ? "bg-zinc-900 text-white border-zinc-900"
                                                        : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                                                )}
                                            >
                                                <p className="font-medium text-sm">Editor</p>
                                                <p className="text-xs opacity-70 mt-0.5">Can edit documents</p>
                                            </button>
                                            <button
                                                onClick={() => setInviteRole("viewer")}
                                                className={cn(
                                                    "p-4 rounded-xl border text-left transition-colors",
                                                    inviteRole === "viewer"
                                                        ? "bg-zinc-900 text-white border-zinc-900"
                                                        : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                                                )}
                                            >
                                                <p className="font-medium text-sm">Viewer</p>
                                                <p className="text-xs opacity-70 mt-0.5">Read-only access</p>
                                            </button>
                                        </div>
                                    </div>

                                    <Button onClick={handleGenerateInvite} className="w-full gap-2">
                                        <Link1 size={16} />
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
                                    <Button onClick={handleCopyLink} variant="outline" className="w-full gap-2">
                                        {copied ? <TickCircle size={16} /> : <Copy size={16} />}
                                        {copied ? "Copied!" : "Copy Link"}
                                    </Button>
                                </div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <Button
                                    variant="ghost"
                                    onClick={handleSkip}
                                    className="flex-1 text-zinc-500"
                                >
                                    Skip for now
                                </Button>
                                <Button
                                    onClick={() => setStep("complete")}
                                    className="flex-1 gap-2"
                                >
                                    Continue
                                    <ArrowRight2 size={16} />
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Complete */}
                    {step === "complete" && (
                        <div className="space-y-6 text-center">
                            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                                <TickCircle size={40} className="text-emerald-600" variant="Bold" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-semibold text-zinc-900">You're all set!</h1>
                                <p className="text-zinc-500 text-sm mt-1">
                                    Your workspace is ready. Start uploading contracts to extract obligations.
                                </p>
                            </div>

                            <Button onClick={handleComplete} className="w-full gap-2">
                                Go to Dashboard
                                <ArrowRight2 size={16} />
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
