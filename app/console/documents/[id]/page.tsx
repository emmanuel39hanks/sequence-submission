"use client"

import { Badge } from "@/app/components/ui/Badge"
import { ArrowLeft, DocumentText, CloseSquare, Book1, Task, ArrowRight2 } from "iconsax-reactjs"
import Link from "next/link"
import { useState, useMemo } from "react"
import { cn } from "@/lib/utils"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useParams } from "next/navigation"
import { Id } from "@/convex/_generated/dataModel"
import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'

type TabType = "clauses" | "obligations"

export default function DocumentDetailPage() {
    const params = useParams()
    const documentId = params?.id as string
    const [isPdfModalOpen, setIsPdfModalOpen] = useState(false)
    const [activeTab, setActiveTab] = useState<TabType>("clauses")
    const [selectedClauseId, setSelectedClauseId] = useState<string | null>(null)

    // Validate document ID - skip query if it's a route segment like 'brain'
    const isValidId = documentId && documentId.length > 10 && !['brain', 'edit', 'settings'].includes(documentId)
    const data = useQuery(api.documents.get, isValidId ? { id: documentId as Id<"documents"> } : "skip")

    // Split content into pages (by "---" or by sections)
    const pages = useMemo(() => {
        if (!data?.content) return []
        // Split by horizontal rules or double newlines with headings
        const sections = data.content.split(/(?=^#{1,2}\s)/m).filter(Boolean)
        return sections.length > 0 ? sections : [data.content]
    }, [data?.content])

    const [currentPage, setCurrentPage] = useState(0)

    // If the ID is a route segment (like 'brain'), don't render this page
    // Let the nested route handle it
    if (!isValidId) {
        return null
    }

    if (data === undefined) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#FBFBFA]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-zinc-200 border-t-zinc-900 rounded-full animate-spin" />
                </div>
            </div>
        )
    }

    if (data === null) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#FBFBFA]">
                <div className="text-center">
                    <p className="text-red-500 font-medium">Document not found or unauthorized.</p>
                    <Link href="/console/documents" className="text-sm text-blue-600 hover:underline mt-2 block">
                        ← Back to Documents
                    </Link>
                </div>
            </div>
        )
    }

    const { clauses, obligations, ...doc } = data

    // Map clauses to display format
    const mappedClauses = clauses.map((c, idx) => ({
        id: c._id,
        index: idx + 1,
        type: c.type,
        sourceText: c.sourceText,
        normalizedText: c.normalizedText,
        page: c.page,
        confidence: c.confidence,
    }))

    // Map obligations with source clause info
    const mappedObligations = obligations.map((o, idx) => {
        const sourceClause = clauses.find(c => c._id === o.sourceClauseId)
        return {
            id: o._id,
            index: idx + 1,
            // Map new fields to UI
            description: o.actionSummary || "No action summary", // Fallback for legacy
            responsibleParty: o.responsibleParty || "Unknown",
            category: o.category || "General",
            dueDate: o.nextDueDate || o.dueRule, // Show date if calc, else rule
            dueRule: o.dueRule,
            severity: o.severity || "Low",

            // Standard fields
            status: o.status,
            resolutionStatus: o.resolutionStatus,
            sourceClauseId: o.sourceClauseId,
            sourceClauseType: sourceClause?.type || "Unknown",
            sourceClausePage: sourceClause?.page || 1,
        }
    })

    const handleClauseClick = (clauseId: string) => {
        setSelectedClauseId(selectedClauseId === clauseId ? null : clauseId)
    }

    return (
        <div className="flex h-screen overflow-hidden bg-[#FBFBFA]">
            {/* Main Content Area */}
            <div className="flex-[3] flex flex-col border-r border-zinc-200 h-full relative">
                {/* Header */}
                <div className="h-14 border-b border-zinc-200 bg-white/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-10 shrink-0">
                    <div className="flex items-center gap-3">
                        <Link href="/console/documents" className="text-zinc-500 hover:text-black transition-colors rounded-lg p-1.5 hover:bg-zinc-100">
                            <ArrowLeft size={18} />
                        </Link>
                        <span className="text-sm font-semibold text-zinc-900 truncate max-w-[300px]">{doc.name}</span>
                        <Badge variant="outline" className={cn(
                            "gap-1",
                            doc.status === "completed" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                doc.status === "processing" ? "bg-amber-50 text-amber-700 border-amber-200" :
                                    "bg-zinc-50 text-zinc-500 border-zinc-200"
                        )}>
                            <div className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                doc.status === "completed" ? "bg-emerald-500" :
                                    doc.status === "processing" ? "bg-amber-500 animate-pulse" :
                                        "bg-zinc-400"
                            )} />
                            {doc.status === "completed" ? "Analyzed" : doc.status}
                        </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Page Navigation */}
                        {pages.length > 1 && (
                            <div className="flex items-center gap-1 bg-zinc-100 rounded-lg px-2 py-1 mr-2">
                                <button
                                    onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                                    disabled={currentPage === 0}
                                    className="p-1 hover:bg-zinc-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    <ArrowLeft size={14} />
                                </button>
                                <span className="text-xs font-medium text-zinc-600 min-w-[60px] text-center">
                                    Section {currentPage + 1} / {pages.length}
                                </span>
                                <button
                                    onClick={() => setCurrentPage(Math.min(pages.length - 1, currentPage + 1))}
                                    disabled={currentPage === pages.length - 1}
                                    className="p-1 hover:bg-zinc-200 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    <ArrowRight2 size={14} />
                                </button>
                            </div>
                        )}
                        <button
                            onClick={() => setIsPdfModalOpen(true)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 text-white hover:bg-zinc-800 rounded-lg text-xs font-medium transition-colors"
                        >
                            <DocumentText size={14} variant="Bold" />
                            View Original
                        </button>
                    </div>
                </div>

                {/* Markdown Reader */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden p-8">
                    <div
                        className="max-w-4xl mx-auto bg-white shadow-lg border border-zinc-200 rounded-xl p-10 min-h-full"
                        style={{ fontFamily: "'Georgia', serif" }}
                    >
                        {doc.content ? (
                            <article
                                className="prose prose-sm max-w-none overflow-hidden"
                                style={{
                                    wordBreak: 'break-word',
                                    overflowWrap: 'break-word',
                                }}
                            >
                                <style>{`
                                    article * { max-width: 100% !important; overflow-wrap: break-word !important; word-break: break-word !important; }
                                    article table { width: 100% !important; table-layout: fixed !important; }
                                    article td, article th { word-break: break-word !important; overflow-wrap: break-word !important; padding: 6px 8px !important; border: 1px solid #d4d4d8 !important; vertical-align: top !important; font-size: 11px !important; }
                                    article th { background: #f4f4f5 !important; font-weight: 600 !important; }
                                    article tr:hover { background: #fafafa !important; }
                                    article h1, article h2 { font-weight: bold !important; color: #18181b !important; }
                                    article h1 { font-size: 1.25rem !important; text-align: center !important; border-bottom: 1px solid #e4e4e7 !important; padding-bottom: 1rem !important; margin-bottom: 1.5rem !important; }
                                    article h2 { font-size: 1rem !important; margin-top: 2rem !important; margin-bottom: 0.75rem !important; }
                                    article p { color: #3f3f46 !important; line-height: 1.7 !important; text-align: justify !important; }
                                    article strong { font-weight: bold !important; }
                                    article a { color: #2563eb !important; }
                                `}</style>
                                <ReactMarkdown rehypePlugins={[rehypeRaw]}>
                                    {pages[currentPage] || doc.content}
                                </ReactMarkdown>
                            </article>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-zinc-400 gap-4">
                                <DocumentText size={48} variant="TwoTone" className="opacity-50" />
                                <p>No content extracted from this document.</p>
                                <button onClick={() => setIsPdfModalOpen(true)} className="text-sm text-blue-600 hover:underline">
                                    View original PDF
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Sidebar - Tabbed */}
            <div className="w-[420px] flex flex-col bg-white h-full border-l border-zinc-100">
                {/* Tab Headers */}
                <div className="h-14 border-b border-zinc-200 flex items-center px-2 shrink-0">
                    <button
                        onClick={() => setActiveTab("clauses")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                            activeTab === "clauses"
                                ? "bg-zinc-900 text-white"
                                : "text-zinc-500 hover:bg-zinc-100"
                        )}
                    >
                        <Book1 size={16} variant={activeTab === "clauses" ? "Bold" : "Outline"} />
                        Clauses
                        <Badge className={cn(
                            "ml-1 text-[10px] px-1.5",
                            activeTab === "clauses" ? "bg-white/20 text-white" : "bg-zinc-100"
                        )}>{clauses.length}</Badge>
                    </button>
                    <button
                        onClick={() => setActiveTab("obligations")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                            activeTab === "obligations"
                                ? "bg-zinc-900 text-white"
                                : "text-zinc-500 hover:bg-zinc-100"
                        )}
                    >
                        <Task size={16} variant={activeTab === "obligations" ? "Bold" : "Outline"} />
                        Obligations
                        <Badge className={cn(
                            "ml-1 text-[10px] px-1.5",
                            activeTab === "obligations" ? "bg-white/20 text-white" : "bg-zinc-100"
                        )}>{obligations.length}</Badge>
                    </button>
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto">
                    {activeTab === "clauses" && (
                        <div className="divide-y divide-zinc-100">
                            {mappedClauses.length === 0 ? (
                                <div className="p-8 text-center text-zinc-400 text-sm">
                                    No clauses extracted yet.
                                </div>
                            ) : (
                                mappedClauses.map((clause) => (
                                    <div
                                        key={clause.id}
                                        onClick={() => handleClauseClick(clause.id)}
                                        className={cn(
                                            "p-4 cursor-pointer transition-colors",
                                            selectedClauseId === clause.id ? "bg-blue-50" : "hover:bg-zinc-50"
                                        )}
                                    >
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold text-zinc-400">#{clause.index}</span>
                                                <Badge variant="outline" className="text-[10px] capitalize">
                                                    {clause.type}
                                                </Badge>
                                            </div>
                                            <span className="text-[10px] text-zinc-400">Page {clause.page}</span>
                                        </div>
                                        <p className={cn(
                                            "text-xs text-zinc-600 leading-relaxed",
                                            selectedClauseId !== clause.id && "line-clamp-2"
                                        )}>
                                            {clause.sourceText}
                                        </p>
                                        {selectedClauseId === clause.id && (
                                            <div className="mt-3 pt-3 border-t border-zinc-200">
                                                <p className="text-[10px] text-zinc-400 uppercase font-medium mb-1">Normalized</p>
                                                <p className="text-xs text-zinc-700">{clause.normalizedText}</p>
                                                <div className="mt-2 flex items-center gap-2">
                                                    <span className="text-[10px] text-zinc-400">Confidence:</span>
                                                    <div className="flex-1 h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-emerald-500 rounded-full"
                                                            style={{ width: `${clause.confidence * 100}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-[10px] text-zinc-600">{Math.round(clause.confidence * 100)}%</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === "obligations" && (
                        <div className="divide-y divide-zinc-100">
                            {mappedObligations.length === 0 ? (
                                <div className="p-8 text-center text-zinc-400 text-sm">
                                    No obligations found.
                                </div>
                            ) : (
                                mappedObligations.map((obl) => (
                                    <div key={obl.id} className="p-4 hover:bg-zinc-50 transition-colors">
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-[10px] font-bold text-zinc-400">#{obl.index}</span>
                                                <Badge variant="outline" className="text-[9px] px-1.5 bg-blue-50 text-blue-700 border-blue-100">
                                                    {obl.responsibleParty}
                                                </Badge>
                                                <Badge variant="outline" className="text-[9px] px-1.5 bg-zinc-50 text-zinc-600 border-zinc-200">
                                                    {obl.category}
                                                </Badge>
                                                <Badge
                                                    variant={
                                                        obl.status === "on_track" ? "success" :
                                                            obl.status === "at_risk" ? "warning" :
                                                                "destructive"
                                                    }
                                                    className="text-[9px] px-1.5"
                                                >
                                                    {obl.status ? obl.status.replace("_", " ").toUpperCase() : "UNKNOWN"}
                                                </Badge>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                {obl.dueDate && (
                                                    <span className="text-[10px] text-zinc-500 font-medium">
                                                        {obl.dueDate}
                                                    </span>
                                                )}
                                                {obl.severity && (
                                                    <span className={cn(
                                                        "text-[9px] uppercase font-bold mt-1",
                                                        obl.severity === "High" ? "text-red-600" :
                                                            obl.severity === "Medium" ? "text-amber-600" : "text-zinc-400"
                                                    )}>
                                                        {obl.severity} Priority
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <p className="text-xs text-zinc-900 font-medium leading-relaxed mb-1">
                                            {obl.description}
                                        </p>
                                        <p className="text-[10px] text-zinc-500 mb-2">
                                            Rule: {obl.dueRule || "No explicit rule"}
                                        </p>
                                        {/* Source Mapping */}
                                        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-zinc-100">
                                            <span className="text-[10px] text-zinc-400">Source:</span>
                                            <button
                                                onClick={() => {
                                                    setActiveTab("clauses")
                                                    setSelectedClauseId(obl.sourceClauseId)
                                                }}
                                                className="text-[10px] text-blue-600 hover:underline flex items-center gap-1"
                                            >
                                                {obl.sourceClauseType} clause (Page {obl.sourceClausePage})
                                                <ArrowRight2 size={10} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* PDF Modal */}
            {isPdfModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-8 animate-in fade-in duration-200">
                    <div className="bg-white w-full h-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden flex flex-col relative animate-in zoom-in-95 duration-200">
                        <div className="h-12 border-b border-zinc-200 flex items-center justify-between px-4 bg-zinc-50 shrink-0">
                            <span className="text-sm font-medium text-zinc-700">{doc.name} (Original PDF)</span>
                            <button
                                onClick={() => setIsPdfModalOpen(false)}
                                className="p-1.5 hover:bg-zinc-200 rounded-md text-zinc-500 transition-colors"
                            >
                                <CloseSquare size={20} />
                            </button>
                        </div>
                        <div className="flex-1 bg-zinc-200 relative">
                            <object
                                data={doc.fileUrl ?? undefined}
                                type="application/pdf"
                                className="w-full h-full block"
                            >
                                <div className="flex flex-col items-center justify-center h-full text-zinc-500 gap-4">
                                    <p>Unable to display PDF directly.</p>
                                    <a
                                        href={doc.fileUrl ?? ""}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium text-sm"
                                    >
                                        Download PDF
                                    </a>
                                </div>
                            </object>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
