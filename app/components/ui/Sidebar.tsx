"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    Element3,
    DocumentText,
    TaskSquare,
    Notification,
    Setting2,
    LogoutCurve,
    MagicStar,
    SidebarLeft,
    SidebarRight,
    ArrowDown2,
    Add,
    Building,
    TickCircle,
    User,
    Calendar,
    Chart,
    Briefcase,
    Clock
} from "iconsax-reactjs"
import { cn } from "@/lib/utils"
import { authClient } from "@/lib/auth-client"
import { useState, useEffect, useRef } from "react"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"
import { Modal } from "@/app/components/ui/Modal"
import { Input } from "@/app/components/ui/Input"
import { Label } from "@/app/components/ui/Label"
import { Button } from "@/app/components/ui/Button"

// ... imports unchanged

const navigation = [
    { name: "Overview", href: "/console", icon: Element3 },
    { name: "Portfolio", href: "/console/portfolio", icon: Briefcase },
    { name: "Documents", href: "/console/documents", icon: DocumentText },
    { name: "Obligations", href: "/console/obligations", icon: TaskSquare },
    { name: "Calendar", href: "/console/calendar", icon: Calendar },
    { name: "Covenants", href: "/console/covenants", icon: Chart },
    { name: "Alerts", href: "/console/alerts", icon: Notification },
    // Actions moved to Overview page
    // Activity moved to Documents page
    // Settings moved to user menu
]

// Global workspace context (simple for now)
let activeWorkspaceId: Id<"workspaces"> | null = null
export const getActiveWorkspaceId = () => activeWorkspaceId
export const setActiveWorkspaceId = (id: Id<"workspaces"> | null) => { activeWorkspaceId = id }

export function Sidebar() {
    const pathname = usePathname()
    const { data: session } = authClient.useSession()
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false)
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [newWorkspaceName, setNewWorkspaceName] = useState("")
    const [isCreating, setIsCreating] = useState(false)

    const dropdownRef = useRef<HTMLDivElement>(null)
    const userMenuRef = useRef<HTMLDivElement>(null)

    const workspaces = useQuery(api.settings.listWorkspaces) || []
    const createWorkspace = useMutation(api.settings.createWorkspace)

    const [selectedWorkspace, setSelectedWorkspace] = useState<typeof workspaces[0] | null>(null)

    // Set initial workspace
    useEffect(() => {
        if (workspaces.length > 0 && !selectedWorkspace) {
            setSelectedWorkspace(workspaces[0])
            setActiveWorkspaceId(workspaces[0]._id)
        }
    }, [workspaces, selectedWorkspace])

    // Close dropdowns on click outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsWorkspaceOpen(false)
            }
            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
                setIsUserMenuOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    // Auto-collapse on /console/obligations
    useEffect(() => {
        if (pathname === "/console/obligations") {
            setIsCollapsed(true)
        }
    }, [pathname])

    const handleSwitchWorkspace = (workspace: typeof workspaces[0]) => {
        setSelectedWorkspace(workspace)
        setActiveWorkspaceId(workspace._id)
        setIsWorkspaceOpen(false)
    }

    const handleCreateWorkspace = async () => {
        if (!newWorkspaceName.trim()) return
        setIsCreating(true)
        try {
            await createWorkspace({ name: newWorkspaceName.trim() })
            setNewWorkspaceName("")
            setIsCreateModalOpen(false)
            setIsWorkspaceOpen(false)
        } finally {
            setIsCreating(false)
        }
    }

    const handleSignOut = async () => {
        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    window.location.href = "/"
                },
            },
        })
    }

    return (
        <>
            {/* Create Workspace Modal */}
            <Modal
                isOpen={isCreateModalOpen}
                onClose={() => { setIsCreateModalOpen(false); setNewWorkspaceName(""); }}
                title="Create Workspace"
                description="Create a new workspace for your team."
            >
                {/* ... same modal content ... */}
                <div className="mt-6 space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="ws-name">Workspace Name</Label>
                        <Input
                            id="ws-name"
                            placeholder="e.g. Acme Corp Legal"
                            value={newWorkspaceName}
                            onChange={(e) => setNewWorkspaceName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleCreateWorkspace()}
                        />
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsCreateModalOpen(false)}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleCreateWorkspace}
                            disabled={isCreating || !newWorkspaceName.trim()}
                            className="flex-1"
                        >
                            {isCreating ? "Creating..." : "Create"}
                        </Button>
                    </div>
                </div>
            </Modal>

            <div
                className={cn(
                    "flex h-screen flex-col border-r border-zinc-200 bg-[#F4F0EC] transition-all duration-300 ease-in-out relative z-[100]",
                    isCollapsed ? "w-20" : "w-64"
                )}
            >
                {/* Header */}
                <div className={cn(
                    "flex h-16 items-center px-6 border-b border-zinc-200/50 justify-between",
                    isCollapsed && "justify-center px-0"
                )}>
                    {!isCollapsed && (
                        <Link href="/" className="flex items-center gap-2 font-extrabold text-xl animate-in fade-in duration-300">
                            Sequence
                        </Link>
                    )}

                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="text-zinc-400 hover:text-black transition-colors"
                    >
                        {isCollapsed ? <SidebarRight size={20} /> : <SidebarLeft size={20} />}
                    </button>
                </div>

                {/* Workspace Switcher */}
                {!isCollapsed && (
                    <div className="px-4 py-3 border-b border-zinc-200/50 relative" ref={dropdownRef}>
                        <button
                            onClick={() => setIsWorkspaceOpen(!isWorkspaceOpen)}
                            className="w-full flex items-center justify-between px-3 py-2.5 bg-white rounded-xl border border-zinc-200 hover:border-zinc-300 transition-colors"
                        >
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-7 h-7 bg-zinc-900 rounded-lg flex items-center justify-center shrink-0">
                                    <Building size={14} className="text-white" variant="Bold" />
                                </div>
                                <span className="text-sm font-medium text-zinc-900 truncate">
                                    {selectedWorkspace?.name || "Select Workspace"}
                                </span>
                            </div>
                            <ArrowDown2 size={16} className={cn("text-zinc-400 transition-transform shrink-0 ml-2", isWorkspaceOpen && "rotate-180")} />
                        </button>

                        {/* Dropdown */}
                        {isWorkspaceOpen && (
                            <div className="absolute left-4 right-4 top-full mt-1 bg-white rounded-xl border border-zinc-200 shadow-xl z-[100] overflow-hidden">
                                <div className="py-1 max-h-48 overflow-y-auto">
                                    {workspaces.length === 0 ? (
                                        <div className="px-4 py-3 text-sm text-zinc-400 text-center">
                                            No workspaces yet
                                        </div>
                                    ) : (
                                        workspaces.map((ws) => (
                                            <button
                                                key={ws._id}
                                                onClick={() => handleSwitchWorkspace(ws)}
                                                className={cn(
                                                    "w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors text-left",
                                                    ws._id === selectedWorkspace?._id
                                                        ? "bg-zinc-100"
                                                        : "hover:bg-zinc-50"
                                                )}
                                            >
                                                <div className="w-6 h-6 bg-zinc-200 rounded-md flex items-center justify-center shrink-0">
                                                    <Building size={12} className="text-zinc-600" />
                                                </div>
                                                <span className="truncate flex-1 text-zinc-900">{ws.name}</span>
                                                {ws._id === selectedWorkspace?._id && (
                                                    <TickCircle size={16} className="text-zinc-900 shrink-0" variant="Bold" />
                                                )}
                                            </button>
                                        ))
                                    )}
                                </div>
                                {/* Create Button */}
                                <div className="border-t border-zinc-100 p-2">
                                    <button
                                        onClick={() => {
                                            setIsWorkspaceOpen(false)
                                            setIsCreateModalOpen(true)
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-zinc-600 hover:bg-zinc-50 transition-colors"
                                    >
                                        <Add size={16} />
                                        Create workspace
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div className="flex-1 flex flex-col justify-between p-4">
                    <nav className="space-y-1">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    title={isCollapsed ? item.name : undefined}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-colors",
                                        isActive
                                            ? "bg-white text-black shadow-sm"
                                            : "text-zinc-500 hover:text-black hover:bg-white/50",
                                        isCollapsed && "justify-center px-2"
                                    )}
                                >
                                    <item.icon
                                        size={20}
                                        variant={isActive ? "Bold" : "Outline"}
                                        className={isActive ? "text-black" : "text-zinc-500"}
                                    />
                                    {!isCollapsed && (
                                        <span className="animate-in fade-in duration-200">{item.name}</span>
                                    )}
                                </Link>
                            )
                        })}
                    </nav>

                    {/* User Menu */}
                    <div className="border-t border-zinc-200/50 pt-4 mt-4 relative" ref={userMenuRef}>
                        {isUserMenuOpen && (
                            <div className={cn(
                                "absolute bottom-full mb-2 bg-white rounded-xl border border-zinc-200 shadow-xl overflow-hidden animate-in zoom-in-95 duration-200 z-50",
                                isCollapsed ? "left-0 w-60" : "left-0 right-0"
                            )}>
                                <div className="p-1">
                                    <Link
                                        href="/console/settings"
                                        onClick={() => setIsUserMenuOpen(false)}
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 rounded-lg transition-colors w-full text-left"
                                    >
                                        <Setting2 size={16} />
                                        Settings
                                    </Link>
                                    <button
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-400 rounded-lg transition-colors w-full text-left cursor-not-allowed"
                                        disabled
                                    >
                                        <MagicStar size={16} />
                                        Billing (Coming Soon)
                                    </button>
                                    <div className="h-px bg-zinc-100 my-1" />
                                    <button
                                        onClick={handleSignOut}
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors w-full text-left"
                                    >
                                        <LogoutCurve size={16} />
                                        Log Out
                                    </button>
                                </div>
                            </div>
                        )}

                        <button
                            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                            title={isCollapsed ? (session?.user?.name || "User") : undefined}
                            className={cn(
                                "flex w-full items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl text-zinc-900 hover:bg-white/50 transition-colors",
                                isUserMenuOpen && "bg-white shadow-sm",
                                isCollapsed && "justify-center px-2"
                            )}
                        >
                            <div className={cn(
                                "w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center shrink-0 text-white font-medium text-xs",
                                isCollapsed && "w-7 h-7"
                            )}>
                                {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : <User size={isCollapsed ? 14 : 16} variant="Bold" />}
                            </div>
                            {!isCollapsed && (
                                <div className="flex-1 text-left truncate flex flex-col items-start leading-none gap-1">
                                    <span className="animate-in fade-in duration-200">{session?.user?.name || "User"}</span>
                                    <span className="text-[10px] text-zinc-500 font-normal">Free Plan</span>
                                </div>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}
