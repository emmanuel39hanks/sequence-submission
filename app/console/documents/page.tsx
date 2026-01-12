"use client"

import { Button } from "@/app/components/ui/Button"
import { FilterButton } from "@/app/components/ui/FilterButton"
import { DataTable } from "@/app/components/ui/Table"
import { Badge } from "@/app/components/ui/Badge"
import { DocumentText, ExportSquare, SearchNormal1, Clock } from "iconsax-reactjs"
import { Input } from "@/app/components/ui/Input"
import { ColumnDef } from "@tanstack/react-table"
import Link from "next/link"
import { useState } from "react"
import { UploadModal } from "@/app/components/modals/UploadModal"
import { ExportModal } from "@/app/components/modals/ExportModal"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Doc as ConvexDoc } from "@/convex/_generated/dataModel"

// Adapter type for table
type Doc = {
    id: string
    name: string
    borrower: string // Mocked for now as we don't have this in schema yet
    type: string // Mocked or derived
    uploadDate: string
    status: "processing" | "completed" | "failed" | "uploading"
    obligations: number
}

const columns: ColumnDef<Doc>[] = [
    {
        accessorKey: "name",
        header: "Document Name",
        cell: ({ row }) => (
            <Link href={`/console/documents/${row.original.id}`} className="flex items-center gap-3 hover:opacity-70 transition-opacity group">
                <div className="h-8 w-8 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-500 group-hover:bg-zinc-200 transition-colors">
                    <DocumentText size={16} variant="Bulk" />
                </div>
                <span className="font-medium">{row.getValue("name")}</span>
            </Link>
        ),
    },
    {
        accessorKey: "borrower",
        header: "Deal / Context",
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                <span className="text-zinc-600 font-medium text-sm">{row.getValue("borrower")}</span>
            </div>
        ),
    },
    {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => (
            <span className="text-zinc-500 bg-zinc-50 px-2 py-1 rounded border border-zinc-100 text-xs">
                {row.getValue("type")}
            </span>
        )
    },
    {
        accessorKey: "uploadDate",
        header: "Date",
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.getValue("status") as string
            let variant: "success" | "secondary" | "destructive" = "secondary"
            if (status === "completed") variant = "success"
            if (status === "failed") variant = "destructive"

            return (
                <Badge variant={variant}>
                    {status === "processing" ? "Processing..." : status.charAt(0).toUpperCase() + status.slice(1)}
                </Badge>
            )
        },
    },
    {
        accessorKey: "obligations",
        header: "Obligations",
        cell: ({ row }) => {
            const count = row.getValue("obligations") as number
            return count > 0 ? (
                <span className="font-mono text-xs bg-zinc-100 px-2 py-1 rounded-md">{count}</span>
            ) : (
                <span className="text-zinc-400">-</span>
            )
        },
    },
]

export default function DocumentsPage() {
    const [search, setSearch] = useState("")
    const [statusFilter, setStatusFilter] = useState<string | null>(null)

    const [isUploadOpen, setIsUploadOpen] = useState(false)
    const [isExportOpen, setIsExportOpen] = useState(false)

    // Fetch Real Data
    const documents = useQuery(api.documents.list)
    const deals = useQuery(api.deals.list)

    // Create Deal Map for lookup
    const dealMap = new Map(deals?.map(d => [d._id, d.name]))

    // Map to Table Format
    const tableData: Doc[] = (documents || []).map((doc) => ({
        id: doc._id,
        name: doc.name,
        borrower: dealMap.get(doc.dealId) || "No Deal", // Now mapped to Deal Name
        type: "Agreement",
        uploadDate: new Date(doc.uploadedAt).toLocaleDateString(),
        status: doc.status as any,
        obligations: doc.obligationCount || 0,
    }))

    // Filter Logic
    const filteredDocs = tableData.filter(doc => {
        const matchesSearch = doc.name.toLowerCase().includes(search.toLowerCase())
        const matchesStatus = statusFilter ? doc.status === statusFilter : true
        return matchesSearch && matchesStatus
    })

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8">
            {/* Upload Modal */}
            <UploadModal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} />
            <ExportModal isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} />

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black">Documents</h1>
                    <p className="text-zinc-500 text-sm mt-1">Manage and sort your extracted loan agreements.</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/console/activity">
                        <Button variant="outline" className="gap-2 rounded-xl">
                            <Clock size={16} />
                            Activity Log
                        </Button>
                    </Link>
                    <Button variant="outline" className="gap-2 rounded-xl" onClick={() => setIsExportOpen(true)}>
                        <ExportSquare size={16} />
                        Export
                    </Button>
                    <Button className="gap-2 rounded-xl" onClick={() => setIsUploadOpen(true)}>
                        Upload New
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4">
                <div className="relative flex-1 max-w-sm">
                    <SearchNormal1 className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <Input
                        placeholder="Search documents..."
                        className="pl-10 bg-white"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <FilterButton
                        isActive={statusFilter === null}
                        onClick={() => setStatusFilter(null)}
                    >
                        All
                    </FilterButton>
                    <FilterButton
                        isActive={statusFilter === 'completed'}
                        onClick={() => setStatusFilter('completed')}
                    >
                        Completed
                    </FilterButton>
                    <FilterButton
                        isActive={statusFilter === 'processing'}
                        onClick={() => setStatusFilter('processing')}
                    >
                        Processing
                    </FilterButton>
                    <FilterButton
                        isActive={statusFilter === 'failed'}
                        onClick={() => setStatusFilter('failed')}
                    >
                        Failed
                    </FilterButton>
                </div>
            </div>

            {/* Table */}
            <DataTable columns={columns} data={filteredDocs} />
        </div>
    )
}
