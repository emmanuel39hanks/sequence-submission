"use client"

import { Building, ArrowRight2, TickCircle, Warning2, CloseCircle, DocumentText, Calendar, Profile2User, TaskSquare } from "iconsax-reactjs"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Badge } from "@/app/components/ui/Badge"
import { Button } from "@/app/components/ui/Button"

export default function PortfolioPage() {
    const deals = useQuery(api.deals.list)

    if (deals === undefined) {
        return (
            <div className="p-8 max-w-7xl mx-auto space-y-8">
                <div className="p-12 text-center text-zinc-400">Loading portfolio...</div>
            </div>
        )
    }

    const totalDeals = deals.length
    const totalObligations = deals.reduce((sum, d) => sum + d.totalObligations, 0)
    const totalAtRisk = deals.reduce((sum, d) => sum + d.atRisk, 0)
    const totalBreached = deals.reduce((sum, d) => sum + d.breached, 0)

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black">Portfolio Overview</h1>
                    <p className="text-zinc-500 text-sm mt-1">Monitor all active deals, risk exposure, and compliance status.</p>
                </div>
                <Link href="/console/documents">
                    <Button className="gap-2 rounded-xl">
                        <Building size={20} />
                        New Deal
                    </Button>
                </Link>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                            <Building variant="Bulk" size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Total Deals</p>
                            <p className="text-2xl font-semibold text-black">{totalDeals}</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600">
                            <TaskSquare variant="Bulk" size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Obligations</p>
                            <p className="text-2xl font-semibold text-black">{totalObligations}</p>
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
                            <p className="text-2xl font-semibold text-amber-600">{totalAtRisk}</p>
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
                            <p className="text-2xl font-semibold text-red-600">{totalBreached}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Deals Grid */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-medium text-black">Active Agreements</h2>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {deals.map(deal => (
                        <div
                            key={deal._id}
                            className="group p-5 rounded-2xl bg-white border border-zinc-200 hover:border-zinc-300 transition-all shadow-sm hover:shadow-md flex items-center justify-between"
                        >
                            <Link href="/console/documents" className="flex-1 flex items-center gap-6">
                                <div className="h-12 w-12 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 group-hover:text-black group-hover:bg-zinc-100 transition-colors">
                                    <Building size={24} variant="Bulk" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="font-semibold text-zinc-900 group-hover:text-blue-600 transition-colors">{deal.name}</h3>
                                    <div className="flex items-center gap-3 text-xs text-zinc-500">
                                        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-50 border border-zinc-100">
                                            <DocumentText size={12} />
                                            {deal.documentCount} Documents
                                        </span>
                                        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-50 border border-zinc-100">
                                            <TaskSquare size={12} />
                                            {deal.totalObligations} Obligations
                                        </span>
                                    </div>
                                </div>
                            </Link>

                            <div className="flex items-center gap-6">
                                {/* Risk Badges */}
                                <div className="flex items-center gap-2">
                                    {deal.breached > 0 && (
                                        <Badge variant="destructive" className="h-7 px-3">
                                            {deal.breached} Breached
                                        </Badge>
                                    )}
                                    {deal.atRisk > 0 && (
                                        <Badge variant="warning" className="h-7 px-3">
                                            {deal.atRisk} At Risk
                                        </Badge>
                                    )}
                                    {deal.breached === 0 && deal.atRisk === 0 && (
                                        <Badge variant="success" className="h-7 px-3">
                                            On Track
                                        </Badge>
                                    )}
                                </div>

                                <div className="h-8 w-px bg-zinc-100 mx-2" />

                                <Link href="/console/documents">
                                    <Button variant="ghost" size="icon" className="h-9 w-9 text-zinc-400 hover:text-black">
                                        <ArrowRight2 size={18} />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Empty State */}
                {deals.length === 0 && (
                    <div className="text-center py-20 bg-zinc-50 rounded-2xl border border-dashed border-zinc-300">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-zinc-100">
                            <Building size={32} className="text-zinc-400" variant="Bulk" />
                        </div>
                        <h3 className="text-lg font-medium text-zinc-900 mb-1">No active deals</h3>
                        <p className="text-zinc-500 max-w-sm mx-auto mb-6">Upload a credit agreement to automatically create a deal and start monitoring.</p>
                        <Link href="/console/documents">
                            <Button>Upload Agreement</Button>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}
