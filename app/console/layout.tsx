"use client"

import { Sidebar } from "@/app/components/ui/Sidebar"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function ConsoleLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const profile = useQuery(api.settings.getCurrentProfile)
    const workspaces = useQuery(api.settings.listWorkspaces)

    // Redirect to onboarding if no workspaces
    useEffect(() => {
        if (profile && workspaces !== undefined && workspaces.length === 0) {
            router.push("/onboarding")
        }
    }, [profile, workspaces, router])

    // Show loading while checking
    if (profile === undefined || workspaces === undefined) {
        return (
            <div className="flex min-h-screen bg-white items-center justify-center">
                <div className="w-10 h-10 border-4 border-zinc-200 border-t-zinc-900 rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <div className="flex min-h-screen bg-white">
            <Sidebar />
            <main className="flex-1 overflow-y-auto h-screen">
                {children}
            </main>
        </div>
    )
}
