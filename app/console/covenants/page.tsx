"use client"

import { useState } from "react"
import { Chart, Edit2, TickCircle, Warning2, CloseCircle, SearchNormal1, Filter, Eye } from "iconsax-reactjs"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { cn } from "@/lib/utils"
import { Button } from "@/app/components/ui/Button"
import { Modal } from "@/app/components/ui/Modal"
import { Input } from "@/app/components/ui/Input"
import { Label } from "@/app/components/ui/Label"
import { Badge } from "@/app/components/ui/Badge"
import { FilterButton } from "@/app/components/ui/FilterButton"

type Covenant = {
    id: string
    _id: string
    name: string
    type: string
    threshold: string
    thresholdOperator: string
    currentValue?: string
    unit: string
    status: string
    lastUpdated?: string
    documentName: string
    documentId: string
}

export default function CovenantsPage() {
    const rawCovenants = useQuery(api.covenants.list)
    const updateCovenantValue = useMutation(api.covenants.updateValue)

    const [editingCovenant, setEditingCovenant] = useState<Covenant | null>(null)
    const [viewingCovenant, setViewingCovenant] = useState<Covenant | null>(null)
    const [newValue, setNewValue] = useState("")
    const [search, setSearch] = useState("")
    const [filter, setFilter] = useState("all")

    const covenants = rawCovenants || []

    const compliantCount = covenants.filter(c => c.status === "compliant").length
    const warningCount = covenants.filter(c => c.status === "warning").length
    const breachCount = covenants.filter(c => c.status === "breached").length

    const filteredCovenants = covenants.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.documentName.toLowerCase().includes(search.toLowerCase())

        let matchesFilter = true
        if (filter === "compliant") matchesFilter = c.status === "compliant"
        if (filter === "at_risk") matchesFilter = c.status === "warning"
        if (filter === "breached") matchesFilter = c.status === "breached"

        return matchesSearch && matchesFilter
    })

    const handleUpdateValue = async () => {
        if (!editingCovenant || !newValue) return

        try {
            await updateCovenantValue({
                id: editingCovenant.id as any,
                currentValue: newValue
            })
            setEditingCovenant(null)
            setNewValue("")
        } catch (error) {
            console.error("Failed to update covenant:", error)
        }
    }

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <Modal
                isOpen={!!editingCovenant}
                onClose={() => { setEditingCovenant(null); setNewValue(""); }}
                title="Update Covenant Value"
                description={`Enter the current value for ${editingCovenant?.name}`}
            >
                <div className="mt-6 space-y-4">
                    <div className="space-y-4">
                        <div>
                            <Label className="text-zinc-500 mb-1.5 block">Current Value ({editingCovenant?.unit})</Label>
                            <Input
                                placeholder={`e.g. ${editingCovenant?.threshold}`}
                                value={newValue}
                                onChange={(e) => setNewValue(e.target.value)}
                                className="font-mono text-lg"
                                autoFocus
                            />
                        </div>
                        <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-100 flex justify-between items-center text-sm">
                            <span className="text-zinc-500">Threshold Rule</span>
                            <span className="font-medium font-mono">
                                {editingCovenant?.thresholdOperator} {editingCovenant?.threshold}{editingCovenant?.unit}
                            </span>
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Button variant="outline" onClick={() => setEditingCovenant(null)} className="flex-1">
                            Cancel
                        </Button>
                        <Button onClick={handleUpdateValue} className="flex-1">
                            Update Value
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Detail View Modal */}
            <Modal
                isOpen={!!viewingCovenant}
                onClose={() => setViewingCovenant(null)}
                title="Covenant Details"
                description={viewingCovenant?.documentName || ""}
            >
                <div className="mt-6 space-y-4">
                    <div className="p-4 bg-zinc-50 rounded-lg border border-zinc-100">
                        <p className="text-sm text-zinc-700 leading-relaxed">
                            {viewingCovenant?.name}
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-100">
                            <p className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 mb-1">Threshold</p>
                            <p className="font-mono text-sm font-medium text-zinc-900">
                                {viewingCovenant?.thresholdOperator} {viewingCovenant?.threshold}{viewingCovenant?.unit}
                            </p>
                        </div>
                        <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-100">
                            <p className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 mb-1">Current Value</p>
                            <p className="font-mono text-sm font-medium text-zinc-900">
                                {viewingCovenant?.currentValue || "Not set"}{viewingCovenant?.unit}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Button variant="outline" onClick={() => setViewingCovenant(null)} className="flex-1">
                            Close
                        </Button>
                        <Button onClick={() => { setEditingCovenant(viewingCovenant); setViewingCovenant(null); }} className="flex-1">
                            Update Value
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black">Financial Covenants</h1>
                    <p className="text-zinc-500 text-sm mt-1">Track financial health and compliance across your portfolio.</p>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                            <TickCircle variant="Bulk" size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Compliant</p>
                            <p className="text-2xl font-semibold text-black">{compliantCount}</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                            <Warning2 variant="Bulk" size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">At Risk</p>
                            <p className="text-2xl font-semibold text-amber-600">{warningCount}</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                            <CloseCircle variant="Bulk" size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Breached</p>
                            <p className="text-2xl font-semibold text-red-600">{breachCount}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <FilterButton isActive={filter === "all"} onClick={() => setFilter("all")}>All</FilterButton>
                    <FilterButton isActive={filter === "at_risk"} onClick={() => setFilter("at_risk")}>At Risk</FilterButton>
                    <FilterButton isActive={filter === "breached"} onClick={() => setFilter("breached")}>Breached</FilterButton>
                </div>

                <div className="relative w-64">
                    <SearchNormal1 className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                    <Input
                        placeholder="Search covenants..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 h-10 bg-white"
                    />
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCovenants.map((covenant) => (
                    <div
                        key={covenant.id}
                        className={cn(
                            "group p-5 rounded-2xl border bg-white transition-all duration-300 hover:shadow-md flex flex-col h-full",
                            covenant.status === "breached" ? "border-red-200 bg-red-50/10" : "border-zinc-200"
                        )}
                    >
                        <div className="flex items-start justify-between mb-6">
                            <div className="space-y-1 cursor-pointer flex-1" onClick={() => setViewingCovenant(covenant)}>
                                <h3 className="font-semibold text-zinc-900 line-clamp-2 hover:text-blue-600 transition-colors" title="Click to view full details">
                                    {covenant.name}
                                </h3>
                                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                                    <Chart size={12} className="text-zinc-400" />
                                    <span className="line-clamp-1">{covenant.documentName}</span>
                                </div>
                            </div>
                            <Badge variant={
                                covenant.status === "compliant" ? "success" :
                                    covenant.status === "warning" ? "warning" : "destructive"
                            }>
                                {covenant.status === "compliant" ? "Pass" :
                                    covenant.status === "warning" ? "Risk" : "Fail"}
                            </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-px bg-zinc-100 rounded-xl overflow-hidden mb-5 border border-zinc-100 mt-auto">
                            <div className="bg-white p-3">
                                <p className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 mb-1">Threshold</p>
                                <p className="font-mono text-sm font-medium text-zinc-600">
                                    {covenant.thresholdOperator} {covenant.threshold}<span className="text-xs text-zinc-400">{covenant.unit}</span>
                                </p>
                            </div>
                            <div className="bg-white p-3">
                                <p className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 mb-1">Actual</p>
                                <div className="flex items-center gap-2">
                                    {covenant.currentValue ? (
                                        <p className={cn(
                                            "font-mono text-base font-bold",
                                            covenant.status === "breached" ? "text-red-600" :
                                                covenant.status === "warning" ? "text-amber-600" : "text-zinc-900"
                                        )}>
                                            {covenant.currentValue}<span className="text-xs font-normal text-zinc-400 ml-0.5">{covenant.unit}</span>
                                        </p>
                                    ) : (
                                        <p className="font-mono text-sm text-zinc-300">--</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-zinc-100 flex items-center justify-between">
                            <span className="text-xs text-zinc-400">
                                {covenant.lastUpdated ? `Updated ${new Date(covenant.lastUpdated).toLocaleDateString()}` : "Pending update"}
                            </span>

                            <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-xs gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => {
                                    setEditingCovenant(covenant)
                                    setNewValue(covenant.currentValue || "")
                                }}
                            >
                                <Edit2 size={12} />
                                Update
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0"
                                onClick={() => setViewingCovenant(covenant)}
                            >
                                <Eye size={14} /> 
                            </Button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredCovenants.length === 0 && (
                <div className="text-center py-20 bg-zinc-50 rounded-2xl border border-dashed border-zinc-300">
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-zinc-100">
                        <SearchNormal1 size={24} className="text-zinc-400" />
                    </div>
                    <h3 className="text-lg font-medium text-zinc-900 mb-1">No covenants found</h3>
                    <p className="text-sm text-zinc-500 max-w-sm mx-auto">
                        Adjust filters or upload a document with financial covenants.
                    </p>
                    <Button variant="outline" className="mt-6" onClick={() => { setSearch(""); setFilter("all"); }}>
                        Clear Filters
                    </Button>
                </div>
            )}
        </div>
    )
}
