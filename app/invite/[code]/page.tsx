"use client"

import { useParams, useRouter } from "next/navigation"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Button } from "@/app/components/ui/Button"
import { TickCircle, CloseCircle, People, Warning2 } from "iconsax-reactjs"
import { useState } from "react"
import Link from "next/link"

export default function InvitePage() {
    const params = useParams()
    const router = useRouter()
    const code = params?.code as string

    const invite = useQuery(api.settings.getInviteByCode, { code })
    const profile = useQuery(api.settings.getCurrentProfile)
    const acceptInvite = useMutation(api.settings.acceptInvite)

    const [isAccepting, setIsAccepting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    const handleAccept = async () => {
        setIsAccepting(true)
        setError(null)
        try {
            await acceptInvite({ code })
            setSuccess(true)
            setTimeout(() => router.push("/console"), 1500)
        } catch (e: any) {
            setError(e.message || "Failed to accept invite")
        } finally {
            setIsAccepting(false)
        }
    }

    // Loading state
    if (invite === undefined) {
        return (
            <div className="min-h-screen bg-[#F4F0EC] flex items-center justify-center p-6">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
                    <div className="w-12 h-12 border-4 border-zinc-200 border-t-zinc-900 rounded-full animate-spin mx-auto" />
                    <p className="text-zinc-500 mt-4">Loading invite...</p>
                </div>
            </div>
        )
    }

    // Invalid invite
    if (!invite || invite.status === "used" || invite.status === "expired") {
        return (
            <div className="min-h-screen bg-[#F4F0EC] flex items-center justify-center p-6">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
                    <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CloseCircle size={32} className="text-zinc-400" variant="Bold" />
                    </div>
                    <h1 className="text-xl font-semibold text-zinc-900 mb-2">
                        {invite?.status === "used" ? "Invite Already Used" :
                            invite?.status === "expired" ? "Invite Expired" : "Invalid Invite"}
                    </h1>
                    <p className="text-zinc-500 text-sm mb-6">
                        {invite?.status === "used"
                            ? "This invite link has already been used by someone."
                            : invite?.status === "expired"
                                ? "This invite link has expired. Ask for a new one."
                                : "This invite link is not valid. Please check the URL."}
                    </p>
                    <Link href="/signin">
                        <Button variant="outline" className="w-full">
                            Go to Sign In
                        </Button>
                    </Link>
                </div>
            </div>
        )
    }

    // Success state
    if (success) {
        return (
            <div className="min-h-screen bg-[#F4F0EC] flex items-center justify-center p-6">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <TickCircle size={32} className="text-emerald-600" variant="Bold" />
                    </div>
                    <h1 className="text-xl font-semibold text-zinc-900 mb-2">Welcome to the Team!</h1>
                    <p className="text-zinc-500 text-sm">Redirecting you to the workspace...</p>
                </div>
            </div>
        )
    }

    // Not logged in
    if (!profile) {
        return (
            <div className="min-h-screen bg-[#F4F0EC] flex items-center justify-center p-6">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
                    <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <People size={32} className="text-zinc-500" variant="Bold" />
                    </div>
                    <h1 className="text-xl font-semibold text-zinc-900 mb-2">
                        Join {invite.workspaceName}
                    </h1>
                    <p className="text-zinc-500 text-sm mb-1">
                        You've been invited as <span className="font-medium text-zinc-700">{invite.role}</span>
                    </p>
                    <p className="text-zinc-400 text-xs mb-6">
                        Sign in or create an account to accept this invite
                    </p>
                    <div className="space-y-3">
                        <Link href={`/signin?redirect=/invite/${code}`}>
                            <Button className="w-full">Sign In</Button>
                        </Link>
                        <Link href={`/signup?redirect=/invite/${code}`}>
                            <Button variant="outline" className="w-full">Create Account</Button>
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    // Valid invite - show accept screen
    return (
        <div className="min-h-screen bg-[#F4F0EC] flex items-center justify-center p-6">
            <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
                <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <People size={32} className="text-white" variant="Bold" />
                </div>
                <h1 className="text-xl font-semibold text-zinc-900 mb-2">
                    Join {invite.workspaceName}
                </h1>
                <p className="text-zinc-500 text-sm mb-1">
                    You've been invited to join as <span className="font-medium text-zinc-700">{invite.role}</span>
                </p>
                <p className="text-zinc-400 text-xs mb-6">
                    Signed in as {profile.email}
                </p>

                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 flex items-center gap-2 text-sm text-red-700">
                        <Warning2 size={16} />
                        {error}
                    </div>
                )}

                <div className="space-y-3">
                    <Button
                        onClick={handleAccept}
                        disabled={isAccepting}
                        className="w-full"
                    >
                        {isAccepting ? "Joining..." : "Accept Invite"}
                    </Button>
                    <Link href="/console">
                        <Button variant="ghost" className="w-full text-zinc-500">
                            Cancel
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}
