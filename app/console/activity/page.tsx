"use client"

import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Clock, DocumentText, User, DocumentUpload, Edit, TickCircle, CloseCircle, Note } from "iconsax-reactjs"
import { cn } from "@/lib/utils"
import Link from "next/link"

type ActivityItem = {
    id: string
    type: "upload" | "status_change" | "note" | "extraction"
    title: string
    description: string
    user: string
    timestamp: number
    documentId?: string
    documentName?: string
}

export default function ActivityPage() {
    const documents = useQuery(api.documents.list) || []

    // Generate activity from documents
    const activities: ActivityItem[] = documents.flatMap(doc => {
        const items: ActivityItem[] = []

        // Upload activity
        items.push({
            id: `${doc._id}-upload`,
            type: "upload",
            title: "Document uploaded",
            description: `"${doc.name}" was uploaded for processing`,
            user: "Agent User",
            timestamp: doc.uploadedAt,
            documentId: doc._id,
            documentName: doc.name
        })

        // Status change if completed
        if (doc.status === "completed") {
            items.push({
                id: `${doc._id}-extraction`,
                type: "extraction",
                title: "Extraction completed",
                description: `${doc.obligationCount || 0} obligations extracted from "${doc.name}"`,
                user: "System",
                timestamp: doc.uploadedAt + 30000, // 30 seconds after upload
                documentId: doc._id,
                documentName: doc.name
            })
        }

        return items
    })

    const allActivities = activities.sort((a, b) => b.timestamp - a.timestamp)

    const getIcon = (type: string) => {
        switch (type) {
            case "upload": return <DocumentUpload size={16} className="text-blue-500" />
            case "extraction": return <TickCircle size={16} className="text-emerald-500" variant="Bold" />
            case "status_change": return <Edit size={16} className="text-amber-500" />
            case "note": return <Note size={16} className="text-purple-500" />
            default: return <Clock size={16} className="text-zinc-400" />
        }
    }

    const getTimeAgo = (timestamp: number) => {
        const seconds = Math.floor((Date.now() - timestamp) / 1000)
        if (seconds < 60) return "Just now"
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
        if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
        return new Date(timestamp).toLocaleDateString()
    }

    return (
        <div className="p-8 max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-black">Activity Log</h1>
                <p className="text-zinc-500 text-sm mt-1">Track all actions and changes across your portfolio.</p>
            </div>

            {/* Activity Feed */}
            <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
                {allActivities.length > 0 ? (
                    <div className="divide-y divide-zinc-100">
                        {allActivities.map((activity, index) => (
                            <div
                                key={activity.id}
                                className="p-4 hover:bg-zinc-50 transition-colors flex items-start gap-4"
                            >
                                {/* Icon */}
                                <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center shrink-0 mt-0.5">
                                    {getIcon(activity.type)}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <h3 className="text-sm font-medium text-zinc-900">
                                            {activity.title}
                                        </h3>
                                        <span className="text-xs text-zinc-400">
                                            {getTimeAgo(activity.timestamp)}
                                        </span>
                                    </div>
                                    <p className="text-sm text-zinc-500">
                                        {activity.description}
                                    </p>
                                    <div className="flex items-center gap-3 mt-2 text-xs text-zinc-400">
                                        <span className="flex items-center gap-1">
                                            <User size={12} />
                                            {activity.user}
                                        </span>
                                        {activity.documentName && (
                                            <span className="flex items-center gap-1">
                                                <DocumentText size={12} />
                                                {activity.documentName}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Link if document */}
                                {activity.documentId && (
                                    <Link
                                        href={`/console/documents/${activity.documentId}`}
                                        className="text-xs text-zinc-500 hover:text-zinc-900 transition-colors"
                                    >
                                        View →
                                    </Link>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <Clock size={32} className="mx-auto text-zinc-300 mb-3" />
                        <h3 className="text-base font-medium text-zinc-900 mb-1">No activity yet</h3>
                        <p className="text-sm text-zinc-500">Upload a document to see activity here.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
