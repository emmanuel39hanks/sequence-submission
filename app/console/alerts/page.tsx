"use client"

import { useState } from "react"
import { Badge } from "@/app/components/ui/Badge"
import { Button } from "@/app/components/ui/Button"
import { Modal } from "@/app/components/ui/Modal"
import { Notification, TickCircle, Warning2, CloseCircle, DocumentText, ArrowRight2, Send, Note, RefreshCircle } from "iconsax-reactjs"
import { cn } from "@/lib/utils"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import Link from "next/link"

type ActionType = "waiver" | "notify" | "rerun" | null

export default function AlertsPage() {
    const alerts = useQuery(api.documents.getAlerts) || []
    const [activeAction, setActiveAction] = useState<ActionType>(null)
    const [actionComplete, setActionComplete] = useState(false)

    const criticalCount = alerts.filter(a => a.type === 'critical').length
    const warningCount = alerts.filter(a => a.type === 'warning').length

    const handleAction = (action: ActionType) => {
        setActiveAction(action)
        setActionComplete(false)
    }

    const executeAction = () => {
        // Simulate action completion
        setTimeout(() => {
            setActionComplete(true)
            setTimeout(() => {
                setActiveAction(null)
                setActionComplete(false)
            }, 1500)
        }, 1000)
    }

    const getActionTitle = () => {
        if (activeAction === "waiver") return "Generate Waiver Request"
        if (activeAction === "notify") return "Notify Lender Syndicate"
        if (activeAction === "rerun") return "Re-run Document Extraction"
        return ""
    }

    const getActionDescription = () => {
        if (activeAction === "waiver") return "Create a waiver request document for the missed deadline or covenant breach."
        if (activeAction === "notify") return "Send notification to all lenders in the syndicate about this covenant issue."
        if (activeAction === "rerun") return "Re-process the document with updated extraction parameters."
        return ""
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            {/* Action Modal */}
            <Modal
                isOpen={!!activeAction}
                onClose={() => setActiveAction(null)}
                title={getActionTitle()}
                description={getActionDescription()}
            >
                <div className="mt-6">
                    {actionComplete ? (
                        <div className="text-center py-6">
                            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <TickCircle size={24} className="text-emerald-600" variant="Bold" />
                            </div>
                            <p className="text-sm font-medium text-zinc-900">Action completed successfully</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {activeAction === "waiver" && (
                                <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                                    <p className="text-xs text-zinc-500 mb-2">Waiver preview</p>
                                    <p className="text-sm text-zinc-700">
                                        "We hereby request a waiver of the covenant breach dated [DATE].
                                        The borrower has provided evidence of remediation efforts..."
                                    </p>
                                </div>
                            )}
                            {activeAction === "notify" && (
                                <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                                    <p className="text-xs text-zinc-500 mb-2">Notification preview</p>
                                    <p className="text-sm text-zinc-700">
                                        "To: Lender Syndicate<br />
                                        Subject: Covenant Breach Notice - [Facility Name]<br />
                                        This is to notify you of a potential covenant issue..."
                                    </p>
                                </div>
                            )}
                            <div className="flex gap-3">
                                <Button variant="outline" onClick={() => setActiveAction(null)} className="flex-1">
                                    Cancel
                                </Button>
                                <Button onClick={executeAction} className="flex-1 gap-2">
                                    {activeAction === "waiver" && <><Note size={16} /> Generate Waiver</>}
                                    {activeAction === "notify" && <><Send size={16} /> Send Notification</>}
                                    {activeAction === "rerun" && <><RefreshCircle size={16} /> Re-run Extraction</>}
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black">Alerts</h1>
                    <p className="text-zinc-500 text-sm mt-1">Risk monitoring and recommended actions.</p>
                </div>
                {alerts.length > 0 && (
                    <div className="flex items-center gap-2">
                        {criticalCount > 0 && (
                            <Badge variant="outline" className="gap-1.5 px-2.5 py-1 border-zinc-300 text-zinc-700">
                                {criticalCount} breached
                            </Badge>
                        )}
                        {warningCount > 0 && (
                            <Badge variant="outline" className="gap-1.5 px-2.5 py-1 border-zinc-300 text-zinc-700">
                                {warningCount} at risk
                            </Badge>
                        )}
                    </div>
                )}
            </div>

            {/* Alert Feed */}
            {alerts.length > 0 ? (
                <div className="space-y-3">
                    {alerts.map((alert) => (
                        <div
                            key={alert.id}
                            className="relative p-5 rounded-2xl bg-white border border-zinc-200 transition-all duration-200 group hover:shadow-sm hover:border-zinc-300"
                        >
                            <div className="flex gap-4">
                                {/* Icon */}
                                <div className={cn(
                                    "h-10 w-10 rounded-xl flex-shrink-0 flex items-center justify-center",
                                    alert.type === 'critical' ? "bg-zinc-900 text-white" :
                                        alert.type === 'warning' ? "bg-zinc-200 text-zinc-700" :
                                            "bg-zinc-100 text-zinc-600"
                                )}>
                                    {alert.type === 'success' && <TickCircle variant="Bold" size={18} />}
                                    {alert.type === 'warning' && <Warning2 variant="Bold" size={18} />}
                                    {alert.type === 'critical' && <CloseCircle variant="Bold" size={18} />}
                                    {alert.type === 'info' && <Notification variant="Bold" size={18} />}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-4 mb-0.5">
                                        <h3 className="font-medium text-sm text-zinc-900">
                                            {alert.title}
                                        </h3>
                                        <span className="text-[11px] text-zinc-400 whitespace-nowrap">
                                            {alert.time}
                                        </span>
                                    </div>
                                    <p className="text-zinc-500 text-sm leading-relaxed">
                                        {alert.description}
                                    </p>

                                    {/* Actionable Buttons - CEO Requirement */}
                                    {(alert.type === 'critical' || alert.type === 'warning') && (
                                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-zinc-100">
                                            {alert.type === 'critical' && (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleAction("waiver")}
                                                        className="gap-1.5 text-xs h-8"
                                                    >
                                                        <Note size={14} />
                                                        Generate Waiver
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleAction("notify")}
                                                        className="gap-1.5 text-xs h-8"
                                                    >
                                                        <Send size={14} />
                                                        Notify Lenders
                                                    </Button>
                                                </>
                                            )}
                                            {alert.type === 'warning' && (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleAction("notify")}
                                                        className="gap-1.5 text-xs h-8"
                                                    >
                                                        <Send size={14} />
                                                        Notify Lenders
                                                    </Button>
                                                    <Link href="/console/obligations">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="gap-1.5 text-xs h-8"
                                                        >
                                                            View Obligation
                                                            <ArrowRight2 size={12} />
                                                        </Button>
                                                    </Link>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-zinc-50 rounded-2xl border border-zinc-200">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-zinc-100 flex items-center justify-center">
                        <TickCircle size={24} className="text-zinc-400" variant="Bold" />
                    </div>
                    <h3 className="text-base font-medium text-zinc-900 mb-1">All clear</h3>
                    <p className="text-zinc-500 text-sm">No alerts at this time.</p>
                    <Link href="/console/documents" className="mt-4 inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900">
                        <DocumentText size={14} />
                        Upload a document
                    </Link>
                </div>
            )}
        </div>
    )
}
