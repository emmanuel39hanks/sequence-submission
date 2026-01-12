"use client"

import { Button } from "@/app/components/ui/Button"
import { Badge } from "@/app/components/ui/Badge"
import { Add, ArrowRight2, Building, TaskSquare, Warning2, MagicStar, DocumentText } from "iconsax-reactjs"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"

export default function ConsolePage() {
    const deals = useQuery(api.deals.list)
    const docStats = useQuery(api.documents.getDashboardStats)

    // Calculate aggregated stats from Deals
    const totalDeals = deals?.length || 0
    const totalObligations = deals?.reduce((acc, d) => acc + d.totalObligations, 0) || 0
    const totalAtRisk = deals?.reduce((acc, d) => acc + d.atRisk, 0) || 0
    const totalBreached = deals?.reduce((acc, d) => acc + d.breached, 0) || 0

    // Sort deals by risk or activity
    const activeDeals = deals ? [...deals].sort((a, b) => b.riskScore - a.riskScore).slice(0, 5) : []

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black">Deal Dashboard</h1>
                    <p className="text-zinc-500 text-sm mt-1">Welcome back, Emmanuel.</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/console/actions">
                        <Button variant="outline" className="gap-2 rounded-xl">
                            <MagicStar size={20} />
                            Suggested Actions
                        </Button>
                    </Link>
                    <Link href="/console/documents">
                        <Button className="gap-2 rounded-xl">
                            <Add size={20} />
                            New Deal
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                            <Building variant="Bulk" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Active Deals</p>
                            <p className="text-2xl font-semibold text-black">{totalDeals}</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600">
                            <TaskSquare variant="Bulk" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Total Obligations</p>
                            <p className="text-2xl font-semibold text-black">{totalObligations}</p>
                        </div>
                    </div>
                </div>
                <div className={cn("p-6 rounded-2xl bg-white border shadow-sm transition-all", (totalAtRisk + totalBreached) > 0 ? "border-red-100 ring-4 ring-red-50/50" : "border-zinc-200")}>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                            <Warning2 variant="Bulk" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Risk Exposure</p>
                            <div className="flex items-baseline gap-2">
                                <p className={cn("text-2xl font-semibold", (totalAtRisk + totalBreached) > 0 ? "text-red-600" : "text-black")}>
                                    {totalAtRisk + totalBreached}
                                </p>
                                <span className="text-xs text-zinc-400">issues detected</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Active Deals List */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-medium">Priority Deals</h2>
                    <Link href="/console/portfolio" className="text-sm text-zinc-500 hover:text-black flex items-center gap-1 transition-colors">
                        View Portfolio <ArrowRight2 size={16} />
                    </Link>
                </div>

                <div className="grid gap-4">
                    {deals ? activeDeals.map(deal => (
                        <div key={deal._id} className="p-4 rounded-xl bg-white border border-zinc-200 flex items-center justify-between hover:border-zinc-300 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-500">
                                    <Building size={20} variant="Bulk" />
                                </div>
                                <div>
                                    <h3 className="font-medium text-sm text-zinc-900">{deal.name}</h3>
                                    <p className="text-xs text-zinc-500">{deal.documentCount} docs • {deal.totalObligations} obligations</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                {deal.breached > 0 && <Badge variant="destructive" className="text-[10px] h-6">{deal.breached} Breached</Badge>}
                                {deal.atRisk > 0 && <Badge variant="warning" className="text-[10px] h-6">{deal.atRisk} At Risk</Badge>}
                                {deal.onTrack > 0 && <Badge variant="success" className="text-[10px] h-6">{deal.onTrack} On Track</Badge>}
                                <Link href="/console/documents">
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <ArrowRight2 size={16} className="text-zinc-400" />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )) : (
                        <div className="p-8 text-center text-zinc-400 bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
                            Loading deals...
                        </div>
                    )}
                    {deals && deals.length === 0 && (
                        <div className="p-8 text-center text-zinc-400 bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
                            No active deals found. Upload a document to start.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
