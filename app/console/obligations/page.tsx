"use client"

import { Button } from "@/app/components/ui/Button"
import { DataTable } from "@/app/components/ui/Table"
import { Badge } from "@/app/components/ui/Badge"
import { Calendar, DocumentText, Filter, SearchNormal1, ArrowRight, FolderOpen } from "iconsax-reactjs"
import { Input } from "@/app/components/ui/Input"
import { ColumnDef } from "@tanstack/react-table"
import Link from "next/link"
import { useState, useMemo } from "react"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

// --- Types ---

type Obligation = {
    id: string
    description: string
    type: string
    dueDate: string
    dueRule: string // Temporal rule like "45 days after quarter end"
    status: "on_track" | "at_risk" | "breached" | "completed" | "resolved" | "open" | "under_review" | "waived"
    documentName: string
    documentId: string
}

// Columns only used if we drilled down, but we are using cards now. 
// Keeping purely for reference or future list view switch.
const columns: ColumnDef<Obligation>[] = [
    {
        accessorKey: "description",
        header: "Obligation Description",
        cell: ({ row }) => <span className="font-medium text-black whitespace-pre-wrap line-clamp-2">{row.getValue("description")}</span>,
    },
    {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => (
            <span className="text-zinc-500 bg-zinc-50 px-2 py-1 rounded border border-zinc-100 text-xs">
                {row.getValue("type")}
            </span>
        ),
    },
    {
        accessorKey: "documentName",
        header: "Source Document",
        cell: ({ row }) => (
            <Link href={`/console/documents/${row.original.documentId}`} className="flex items-center gap-1 text-zinc-500 hover:text-black hover:underline underline-offset-4">
                <DocumentText size={14} />
                {row.getValue("documentName")}
            </Link>
        ),
    },
    {
        accessorKey: "dueRule",
        header: "Temporal Rule",
        cell: ({ row }) => (
            <span className="text-zinc-600 text-sm italic">
                {row.getValue("dueRule") || "No rule specified"}
            </span>
        ),
    },
    {
        accessorKey: "dueDate",
        header: "Due Date",
        cell: ({ row }) => (
            <div className="flex items-center gap-2 text-zinc-600">
                <Calendar size={14} />
                {row.getValue("dueDate") || "N/A"}
            </div>
        ),
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.getValue("status") as string
            return (
                <Badge
                    variant={
                        status === "on_track" || status === "resolved"
                            ? "success"
                            : status === "at_risk" || status === "under_review"
                                ? "warning"
                                : status === "breached"
                                    ? "destructive"
                                    : "secondary"
                    }
                >
                    {status.replace("_", " ").toUpperCase()}
                </Badge>
            )
        },
    },
]

export default function ObligationsPage() {
    const [search, setSearch] = useState("")
    const rawObligations = useQuery(api.documents.listObligations)
    const router = useRouter()

    const obligations: Obligation[] = (rawObligations || []).map(o => ({
        id: o._id,
        description: o.actionSummary || "",
        type: o.category || "Other",
        dueRule: o.dueRule || "Continuous",
        dueDate: o.nextDueDate ? new Date(o.nextDueDate).toLocaleDateString() : (o.dueRule?.includes("Continuous") ? "Ongoing" : "N/A"),
        status: o.status as any,
        documentName: o.documentName,
        documentId: o.documentId,
    }))

    const filteredObligations = obligations.filter(o =>
        o.description.toLowerCase().includes(search.toLowerCase()) ||
        o.documentName.toLowerCase().includes(search.toLowerCase())
    )

    const groupedObligations = useMemo(() => {
        const groups: Record<string, Obligation[]> = {}
        filteredObligations.forEach(obl => {
            const name = obl.documentName || "Unknown Document"
            if (!groups[name]) groups[name] = []
            groups[name].push(obl)
        })
        return groups
    }, [filteredObligations])

    const stats = {
        total: obligations.length,
        onTrack: obligations.filter(o => o.status === "on_track").length,
        atRisk: obligations.filter(o => o.status === "at_risk").length
    }

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black">Obligations by Document</h1>
                    <p className="text-zinc-500 text-sm mt-1">Select a document to view and manage its obligations.</p>
                </div>
                <div className="flex gap-4 items-center">
                    <div className="flex gap-4 px-4 py-2 bg-zinc-50 rounded-lg border border-zinc-100">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-zinc-900" />
                            <span className="text-xs font-medium text-zinc-600">{stats.total} Total</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span className="text-xs font-medium text-zinc-600">{stats.onTrack} On Track</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-amber-500" />
                            <span className="text-xs font-medium text-zinc-600">{stats.atRisk} At Risk</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4 w-full">
                <div className="relative flex-1 max-w-sm">
                    <SearchNormal1 className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <Input
                        placeholder="Search obligations or documents..."
                        className="pl-10 bg-white"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>


            {/* Document Grid */}
            {!rawObligations ? (
                <div className="text-center py-20 text-zinc-500">Loading documents...</div>
            ) : Object.keys(groupedObligations).length === 0 ? (
                <div className="text-center py-20 text-zinc-500 flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center">
                        <FolderOpen size={32} variant="Bulk" className="text-zinc-400" />
                    </div>
                    <p>No documents with obligations found.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Object.entries(groupedObligations).map(([docName, docObligations]) => {
                        const count = docObligations.length
                        const atRisk = docObligations.filter(o => o.status === "at_risk").length
                        const onTrack = docObligations.filter(o => o.status === "on_track").length
                        const documentId = docObligations[0]?.documentId

                        // Find nearest due date
                        const dates = docObligations
                            .map(o => o.dueDate !== "N/A" && o.dueDate !== "Ongoing" ? new Date(o.dueDate).getTime() : null)
                            .filter(Boolean) as number[]
                        const nextDue = dates.length > 0 ? new Date(Math.min(...dates)).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : "No upcoming dates"

                        return (
                            <button
                                key={docName}
                                onClick={() => router.push(`/console/documents/${documentId}?view=obligations`)}
                                className="group flex flex-col p-0 bg-white border border-zinc-200 rounded-xl hover:border-zinc-300 hover:shadow-lg hover:shadow-zinc-200/50 transition-all text-left overflow-hidden h-full"
                            >
                                {/* Card Header */}
                                <div className="p-6 pb-4 flex items-start justify-between w-full">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                            <DocumentText size={20} variant="Bulk" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-medium text-zinc-900 text-base truncate pr-2 max-w-[200px]" title={docName}>
                                                {docName}
                                            </h3>
                                            <p className="text-xs text-zinc-500 mt-0.5">Credit Agreement</p>
                                        </div>
                                    </div>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-1 group-hover:translate-x-0">
                                        <span className="px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-600 text-xs font-medium border border-zinc-200 hover:bg-zinc-200 transition-colors">
                                            View
                                        </span>
                                    </div>
                                </div>

                                {/* Stats Grid - Flat & Clean */}
                                <div className="px-6 py-2 grid grid-cols-3 gap-2 w-full">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] uppercase font-semibold text-zinc-400 tracking-wider">Total</span>
                                        <span className="text-lg font-medium text-zinc-700">{count}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] uppercase font-semibold text-zinc-400 tracking-wider">On Track</span>
                                        <span className="text-lg font-medium text-emerald-600">{onTrack}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] uppercase font-semibold text-zinc-400 tracking-wider">At Risk</span>
                                        <span className={cn("text-lg font-medium", atRisk > 0 ? "text-amber-600" : "text-zinc-300")}>{atRisk}</span>
                                    </div>
                                </div>

                                {/* Footer Info */}
                                <div className="mt-auto px-6 py-4 bg-zinc-50/50 border-t border-zinc-100 w-full flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className={cn("w-1.5 h-1.5 rounded-full", atRisk > 0 ? "bg-amber-500" : "bg-emerald-500")} />
                                        <span className={cn("text-xs font-medium", atRisk > 0 ? "text-amber-700" : "text-emerald-700")}>
                                            {atRisk > 0 ? `${atRisk} Actions Required` : "All Compliant"}
                                        </span>
                                    </div>
                                    <span className="text-xs text-zinc-400 font-medium">
                                        Due {nextDue}
                                    </span>
                                </div>
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
