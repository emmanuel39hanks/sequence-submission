"use client"

import { useState, useMemo } from "react"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { MagicStar, TickCircle, ArrowRight2, Warning2, CloseCircle, Calendar, DocumentText, Bank, Cpu } from "iconsax-reactjs"
import { cn } from "@/lib/utils"
import { Button } from "@/app/components/ui/Button"
import { Modal } from "@/app/components/ui/Modal"
import { AgentModal } from "@/app/components/ai"
import Link from "next/link"

export default function ActionsPage() {
    const rawObligations = useQuery(api.documents.listObligations)
    const rawCovenants = useQuery(api.covenants.list)
    const resolveObligation = useMutation(api.documents.resolveObligation)

    const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set())
    const [selectedAction, setSelectedAction] = useState<any | null>(null)
    const [isCompleting, setIsCompleting] = useState(false)
    const [isAgentOpen, setIsAgentOpen] = useState(false)
    const [agentContext, setAgentContext] = useState<any>(null)

    // Aggregate Actions
    const actions = useMemo(() => {
        const items: any[] = []

        // 1. Process Obligations
        if (rawObligations) {
            rawObligations
                .filter(o =>
                    o.status !== "on_track" &&
                    o.resolutionStatus !== "resolved" &&
                    o.resolutionStatus !== "waived" &&
                    o.resolutionStatus !== "under_review"
                )
                .forEach(o => {
                    let title = "Action Required"
                    let description = `Obligation "${o.actionSummary}" requires attention.`
                    let label = "Review"
                    let className = ""
                    let icon = <DocumentText size={24} variant="Bulk" />
                    let iconBg = "bg-zinc-100 text-zinc-500"

                    if (o.status === "breached") {
                        title = "Critical: Obligation Breached"
                        description = `Breach detected in ${o.documentName}. Corrective action required immediately.`
                        label = "Draft Waiver"
                        className = "border-red-100 bg-red-50/10"
                        icon = <CloseCircle size={24} variant="Bulk" />
                        iconBg = "bg-red-50 text-red-600"
                    } else if (o.status === "at_risk") {
                        title = "Warning: Obligation At Risk"
                        description = `Risk of breach for "${o.actionSummary}". Review covenant compliance.`
                        label = "Analyze Risk"
                        className = "border-amber-100 bg-amber-50/10"
                        icon = <Warning2 size={24} variant="Bulk" />
                        iconBg = "bg-amber-50 text-amber-600"
                    }

                    items.push({
                        id: o._id,
                        title,
                        description,
                        actionLabel: label,
                        className,
                        icon,
                        iconBg,
                        documentId: o.documentId,
                        currentStatus: o.status,
                        source: "obligation",
                        timestamp: o.nextDueDate ? new Date(o.nextDueDate).getTime() : Date.now()
                    })
                })
        }

        // 2. Process Covenants
        if (rawCovenants) {
            rawCovenants
                .filter(c => c.status === "breached" || c.status === "warning")
                .forEach(c => {
                    let title = "Financial Covenant Alert"
                    let description = `${c.name}: ${c.currentValue}${c.unit} vs ${c.thresholdOperator}${c.threshold}${c.unit}`
                    let label = "Address Breach"
                    let className = ""
                    let icon = <Bank size={24} variant="Bulk" />
                    let iconBg = "bg-zinc-100 text-zinc-500"

                    if (c.status === "breached") {
                        title = "Critical: Financial Covenant Breach"
                        label = "Draft Waiver"
                        className = "border-red-100 bg-red-50/10"
                        icon = <CloseCircle size={24} variant="Bulk" />
                        iconBg = "bg-red-50 text-red-600"
                    } else if (c.status === "warning") {
                        title = "Warning: Financial Covenant At Risk"
                        label = "Monitor"
                        className = "border-amber-100 bg-amber-50/10"
                        icon = <Warning2 size={24} variant="Bulk" />
                        iconBg = "bg-amber-50 text-amber-600"
                    }

                    items.push({
                        id: c.id,
                        title,
                        description,
                        actionLabel: label,
                        className,
                        icon,
                        iconBg,
                        documentId: c.documentId,
                        currentStatus: c.status,
                        source: "covenant",
                        timestamp: c.lastUpdated ? new Date(c.lastUpdated).getTime() : Date.now()
                    })
                })
        }

        return items
            .filter(a => !dismissedIds.has(a.id))
            .sort((a, b) => b.timestamp - a.timestamp)
    }, [rawObligations, rawCovenants, dismissedIds])

    const handleAction = async () => {
        if (!selectedAction) return

        setIsCompleting(true)

        // Simulate API call / processing
        setTimeout(async () => {
            if (selectedAction.source === "obligation") {
                try {
                    await resolveObligation({
                        obligationId: selectedAction.id,
                        status: selectedAction.currentStatus,
                        resolutionStatus: "under_review"
                    })
                } catch (e) {
                    console.error("Failed to resolve", e)
                }
            } else {
                // Local dismiss for covenants for now
                setDismissedIds(prev => new Set(prev).add(selectedAction.id))
            }

            setIsCompleting(false)
            setSelectedAction(null)
        }, 1500)
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            <Modal
                isOpen={!!selectedAction}
                onClose={() => setSelectedAction(null)}
                title={selectedAction?.title || "Action"}
                description="Review the details below to proceed."
            >
                <div className="mt-6">
                    <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 mb-6">
                        <p className="text-sm text-zinc-600 font-medium">Context</p>
                        <p className="text-sm text-zinc-500 mt-1">{selectedAction?.description}</p>
                    </div>

                    {isCompleting ? (
                        <div className="text-center py-8">
                            <div className="w-10 h-10 border-4 border-zinc-200 border-t-zinc-900 rounded-full animate-spin mx-auto mb-4" />
                            <p className="text-zinc-500 text-sm">Processing action...</p>
                        </div>
                    ) : (
                        <div className="flex gap-3">
                            <Button variant="outline" onClick={() => setSelectedAction(null)} className="flex-1 rounded-xl">
                                Cancel
                            </Button>
                            <Button onClick={handleAction} className="flex-1 rounded-xl">
                                Confirm {selectedAction?.actionLabel}
                            </Button>
                        </div>
                    )}
                </div>
            </Modal>

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black">Action Center</h1>
                    <p className="text-zinc-500 text-sm mt-1">
                        {actions.length} items require your attention.
                    </p>
                </div>
                <Button
                    onClick={() => setIsAgentOpen(true)}
                    variant="outline"
                    className="gap-2 rounded-xl"
                >
                    <MagicStar size={16} variant="Bold" />
                    Ask AI
                </Button>
            </div>

            {/* Actions List */}
            <div className="space-y-4">
                {actions.map((action) => (
                    <div
                        key={action.id}
                        className={cn(
                            "p-5 rounded-2xl bg-white border border-zinc-200 transition-all hover:border-zinc-300 hover:shadow-md flex gap-5",
                            action.className
                        )}
                    >
                        <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center shrink-0", action.iconBg)}>
                            {action.icon}
                        </div>

                        <div className="flex-1 min-w-0 py-1">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <h3 className="font-semibold text-zinc-900">{action.title}</h3>
                                    <p className="text-sm text-zinc-500 mt-0.5">{action.description}</p>
                                </div>
                                <Button
                                    onClick={() => setSelectedAction(action)}
                                    size="sm"
                                    className="rounded-lg h-9 px-4 gap-2 shrink-0"
                                >
                                    <MagicStar size={16} variant="Bold" className="text-white/80" />
                                    {action.actionLabel}
                                </Button>
                            </div>

                            <div className="flex items-center gap-4 mt-3">
                                {action.source === "obligation" && (
                                    <Link href={`/console/documents/${action.documentId}`} className="text-xs font-medium text-zinc-400 hover:text-zinc-900 flex items-center gap-1.5 transition-colors">
                                        <DocumentText size={14} />
                                        View Document
                                    </Link>
                                )}
                                <button
                                    onClick={() => {
                                        setAgentContext(action)
                                        setIsAgentOpen(true)
                                    }}
                                    className="text-xs font-medium text-blue-500 hover:text-blue-700 flex items-center gap-1.5 transition-colors"
                                >
                                    <Cpu size={14} />
                                    Ask AI
                                </button>
                                <span className="text-[10px] text-zinc-300">
                                    ID: {action.id.slice(0, 8)}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}

                {actions.length === 0 && (
                    <div className="text-center py-24 bg-zinc-50 rounded-3xl border border-dashed border-zinc-300">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-zinc-100">
                            <TickCircle size={32} className="text-emerald-500" variant="Bulk" />
                        </div>
                        <h3 className="text-lg font-semibold text-zinc-900 mb-2">All caught up!</h3>
                        <p className="text-zinc-500 max-w-sm mx-auto">
                            No pending actions. Check back later or review your portfolio monitoring settings.
                        </p>
                    </div>
                )}
            </div>

            {/* AI Agent Modal */}
            <AgentModal
                isOpen={isAgentOpen}
                onClose={() => {
                    setIsAgentOpen(false)
                    setAgentContext(null)
                }}
                context={agentContext}
                title="Action Assistant"
            />
        </div>
    )
}
