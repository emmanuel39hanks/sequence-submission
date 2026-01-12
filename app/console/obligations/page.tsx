"use client"

import { Button } from "@/app/components/ui/Button"
import { DataTable } from "@/app/components/ui/Table"
import { Badge } from "@/app/components/ui/Badge"
import { Calendar, DocumentText, Filter, SearchNormal1 } from "iconsax-reactjs"
import { Input } from "@/app/components/ui/Input"
import { ColumnDef } from "@tanstack/react-table"
import Link from "next/link"
import { useState } from "react"
// New Imports
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"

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

const columns: ColumnDef<Obligation>[] = [
    {
        accessorKey: "description",
        header: "Obligation Description",
        cell: ({ row }) => <span className="font-medium text-black">{row.getValue("description")}</span>,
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

    // Adapt Data
    const obligations: Obligation[] = (rawObligations || []).map(o => ({
        id: o._id,
        description: o.actionSummary || "", // actionSummary from schema
        type: o.category || "Other", // category from schema
        dueRule: o.dueRule || "", // Temporal rule from extraction
        dueDate: o.nextDueDate ? new Date(o.nextDueDate).toLocaleDateString() : "",
        status: o.status as any, // Mapped from backend status
        documentName: o.documentName,
        documentId: o.documentId,
    }))

    // Filter Logic
    const filteredObligations = obligations.filter(o => {
        const matchesSearch = o.description.toLowerCase().includes(search.toLowerCase()) || o.documentName.toLowerCase().includes(search.toLowerCase())
        return matchesSearch
    })

    const handleExport = () => {
        const headers = ["Description", "Type", "Document", "Due Date", "Status"]
        const csvContent = [
            headers.join(","),
            ...filteredObligations.map(o => [
                `"${o.description}"`,
                o.type,
                `"${o.documentName}"`,
                o.dueDate,
                o.status
            ].join(","))
        ].join("\n")

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
        const link = document.createElement("a")
        const url = URL.createObjectURL(blob)
        link.setAttribute("href", url)
        link.setAttribute("download", "obligations.csv")
        link.style.visibility = "hidden"
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black">Obligations</h1>
                    <p className="text-zinc-500 text-sm mt-1">Track covenants, reporting requirements, and critical deadlines.</p>
                </div>
                <Button variant="secondary" className="gap-2 bg-white border border-zinc-200" onClick={handleExport}>
                    Export to Excel
                </Button>
            </div>

            {/* Filters */}
            <div className="flex gap-4">
                <div className="relative flex-1 max-w-sm">
                    <SearchNormal1 className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <Input
                        placeholder="Search obligations..."
                        className="pl-10 bg-white"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <Button variant="secondary" className="gap-2 bg-white border border-zinc-200">
                    <Filter size={18} />
                    Filter by Status
                </Button>
            </div>

            {/* Table */}
            <DataTable columns={columns} data={filteredObligations} />
        </div>
    )
}
