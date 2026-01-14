"use client"

import { useParams, useRouter } from "next/navigation"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useChat } from "@ai-sdk/react"
import { useRef, useEffect, useState } from "react"
import { Button } from "@/app/components/ui/Button"
import { ArrowLeft2, DocumentText, CloseCircle, Send, GlobalSearch, Code1 } from "iconsax-reactjs"
import Link from "next/link"
import { Id } from "@/convex/_generated/dataModel"
import ReactMarkdown from "react-markdown"
import AILoadingState from "@/app/components/ui/ai-loading"
import { AgentModal } from "@/app/components/ai"
import { motion, AnimatePresence } from "framer-motion"

const SUGGESTED_QUESTIONS = [
    "What are the key financial covenants?",
    "Who are the parties involved?",
    "When is the next payment due?",
    "What triggers a default event?",
    "What are the extension conditions?",
    "Summarize the main obligations"
]

const MARKDOWN_COMPONENTS: any = {
    h1: ({ node, ...props }: any) => <h1 className="text-xl font-bold text-zinc-900 mt-6 mb-3" {...props} />,
    h2: ({ node, ...props }: any) => <h2 className="text-lg font-bold text-zinc-900 mt-5 mb-2" {...props} />,
    h3: ({ node, ...props }: any) => <h3 className="text-base font-semibold text-zinc-900 mt-4 mb-2" {...props} />,
    ul: ({ node, ...props }: any) => <ul className="list-disc list-outside ml-4 space-y-1 mb-4 text-zinc-700" {...props} />,
    ol: ({ node, ...props }: any) => <ol className="list-decimal list-outside ml-4 space-y-1 mb-4 text-zinc-700" {...props} />,
    li: ({ node, ...props }: any) => <li className="pl-1" {...props} />,
    strong: ({ node, ...props }: any) => <strong className="font-semibold text-zinc-900" {...props} />,
    blockquote: ({ node, ...props }: any) => <blockquote className="border-l-4 border-zinc-300 pl-4 py-1 my-4 text-zinc-600 italic" {...props} />,
    a: ({ node, ...props }: any) => <a className="text-blue-600 hover:underline font-medium" {...props} />,
    code: ({ node, ...props }: any) => <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-sm font-mono text-zinc-800" {...props} />,
    p: ({ node, ...props }: any) => <p className="mb-4 last:mb-0 leading-relaxed text-zinc-700" {...props} />,
}

export default function BrainPage() {
    const params = useParams()
    const router = useRouter()
    const documentId = params?.id as string
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const [isDocModalOpen, setIsDocModalOpen] = useState(false)

    // Validate document ID
    const isValidId = documentId && documentId.length > 10 && !['brain', 'edit', 'settings'].includes(documentId)
    const doc = useQuery(api.documents.get, isValidId ? { id: documentId as Id<"documents"> } : "skip")

    // Parse document map
    const docMap = doc?.documentMap ? JSON.parse(doc.documentMap) : null

    // AI Chat - uses /api/chat endpoint
    // In AI SDK v5, body must be passed at request level (in sendMessage), not hook level
    const { messages, sendMessage, status } = useChat({
        onError: (error) => {
            console.error("[Brain] Chat error:", error)
        }
    })

    // Debug log
    useEffect(() => {
        console.log("[Brain] Document ID for chat:", documentId, "isValid:", isValidId)
    }, [documentId, isValidId])

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    // Focus input on mount
    useEffect(() => {
        inputRef.current?.focus()
    }, [])

    const handleSuggestion = (question: string) => {
        console.log("[Brain] Sending message with documentId:", documentId)
        // AI SDK v5: body is the second parameter to sendMessage
        sendMessage(
            { text: question },
            { body: { documentId } }
        )
    }

    if (!isValidId) {
        return null
    }

    if (doc === undefined) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#FBFBFA]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-zinc-200 border-t-zinc-900 rounded-full animate-spin" />
                </div>
            </div>
        )
    }

    if (doc === null) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#FBFBFA]">
                <div className="text-center">
                    <p className="text-red-500 font-medium">Document not found.</p>
                    <Link href="/console/documents" className="text-sm text-blue-600 hover:underline mt-2 block">
                        ← Back to Documents
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-screen bg-[#FBFBFA]">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-zinc-200">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.back()}
                        className="text-zinc-500 hover:text-zinc-900 -ml-2"
                    >
                        <ArrowLeft2 size={16} />
                        <span className="ml-1">Back</span>
                    </Button>
                    <div className="h-4 w-px bg-zinc-200" />
                    <h1 className="font-medium text-zinc-900 truncate max-w-md">
                        {doc.name}
                    </h1>
                </div>

                {/* Document Info Button */}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsDocModalOpen(true)}
                    className="gap-2 rounded-lg"
                >
                    <DocumentText size={14} />
                    View Document Info
                </Button>
            </div>

            {/* Main Chat Area - Full Width */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-6 py-8">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center">
                            <h2 className="text-xl font-semibold text-zinc-900 mb-2">Ask anything</h2>
                            <p className="text-sm text-zinc-500 max-w-md text-center mb-8">
                                I've analyzed this document and can answer questions about covenants, obligations, parties, and more.
                            </p>

                            {/* Suggested Questions */}
                            <div className="flex flex-wrap gap-2 max-w-2xl justify-center">
                                {SUGGESTED_QUESTIONS.map((q, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handleSuggestion(q)}
                                        className="px-4 py-2 rounded-full border border-zinc-200 bg-white text-sm text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50 transition-colors"
                                    >
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-3xl mx-auto space-y-6">
                            {messages.map((message: any) => (
                                <div key={message.id}>
                                    {message.role === "user" ? (
                                        <div className="flex justify-end">
                                            <div className="bg-zinc-900 text-white px-4 py-2.5 rounded-2xl max-w-[80%]">
                                                <p className="text-sm">
                                                    {message.parts?.map((part: any, i: number) =>
                                                        part.type === "text" ? <span key={i}>{part.text}</span> : null
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="max-w-[85%]">
                                            <div className="prose prose-sm prose-zinc max-w-none prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline">
                                                {message.parts?.map((part: any, i: number) => {
                                                    if (part.type === "text") {
                                                        // Parse [tool](description) pattern
                                                        const toolRegex = /\[([a-zA-Z0-9]+)\]\(([^)]+)\)/g
                                                        const text = part.text
                                                        const parts = []
                                                        let lastIndex = 0
                                                        let match

                                                        while ((match = toolRegex.exec(text)) !== null) {
                                                            // Add text before match
                                                            if (match.index > lastIndex) {
                                                                parts.push(
                                                                    <ReactMarkdown key={`${i}-text-${lastIndex}`} components={MARKDOWN_COMPONENTS}>
                                                                        {text.slice(lastIndex, match.index)}
                                                                    </ReactMarkdown>
                                                                )
                                                            }

                                                            // Add tool badge
                                                            const [_, tool, description] = match
                                                            const isWeb = tool.toLowerCase().includes('web')

                                                            parts.push(
                                                                <div key={`${i}-tool-${match.index}`} className="flex items-center gap-2 my-2 p-2 rounded-lg bg-blue-50/50 border border-blue-100/50 w-fit">
                                                                    <div className="h-6 w-6 rounded-md bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                                                                        {isWeb ? <GlobalSearch size={14} variant="Bold" /> : <Code1 size={14} variant="Bold" />}
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">{tool}</span>
                                                                        <span className="text-xs text-zinc-600">{description}</span>
                                                                    </div>
                                                                </div>
                                                            )

                                                            lastIndex = toolRegex.lastIndex
                                                        }

                                                        // Add remaining text
                                                        if (lastIndex < text.length) {
                                                            parts.push(
                                                                <ReactMarkdown key={`${i}-text-${lastIndex}`} components={MARKDOWN_COMPONENTS}>
                                                                    {text.slice(lastIndex)}
                                                                </ReactMarkdown>
                                                            )
                                                        }

                                                        // If no matches, just render text
                                                        if (parts.length === 0) {
                                                            return <ReactMarkdown key={i} components={MARKDOWN_COMPONENTS}>{text}</ReactMarkdown>
                                                        }

                                                        return <div key={i}>{parts}</div>
                                                    }
                                                    return null
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}

                            {status !== "ready" && messages.length > 0 && messages[messages.length - 1]?.role === "user" && (
                                <div className="max-w-[85%]">
                                    <AILoadingState />
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>

                {/* Input */}
                <div className="bg-[#FBFBFA] p-4 pb-6">
                    <div className="max-w-3xl mx-auto">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault()
                                if (inputRef.current?.value.trim() && status === "ready") {
                                    console.log("[Brain] Sending message with documentId:", documentId)
                                    // AI SDK v5: body is the second parameter to sendMessage
                                    sendMessage(
                                        { text: inputRef.current.value.trim() },
                                        { body: { documentId } }
                                    )
                                    inputRef.current.value = ""
                                }
                            }}
                            className="relative"
                        >
                            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder="Ask about this document..."
                                    disabled={status !== "ready"}
                                    className="w-full px-5 py-4 text-base bg-transparent focus:outline-none disabled:opacity-50 pr-14"
                                />

                                {/* Send button - inline arrow */}
                                <button
                                    type="submit"
                                    disabled={status !== "ready"}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-lg bg-zinc-100 hover:bg-zinc-200 disabled:opacity-40 disabled:hover:bg-zinc-100 flex items-center justify-center transition-colors"
                                >
                                    <Send size={20} />
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Document Info Modal */}
            <AnimatePresence>
                {isDocModalOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/40 z-40"
                            onClick={() => setIsDocModalOpen(false)}
                        />

                        {/* Modal */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className="fixed inset-4 md:inset-auto md:top-[10%] md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-lg md:max-h-[80vh] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
                                <div className="flex items-center gap-3">
                                    <div className="h-9 w-9 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-600">
                                        <DocumentText size={18} />
                                    </div>
                                    <div>
                                        <h2 className="font-semibold text-zinc-900 line-clamp-1">{doc.name}</h2>
                                        <p className="text-xs text-zinc-500">Document details</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsDocModalOpen(false)}
                                    className="h-8 w-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
                                >
                                    <CloseCircle size={20} />
                                </button>
                            </div>

                            {/* Modal Content - Scrollable */}
                            <div className="flex-1 overflow-y-auto p-5">
                                {/* Stats */}
                                <div className="flex items-center gap-6 mb-6">
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl font-bold text-zinc-900">{doc.obligationCount || 0}</span>
                                        <span className="text-sm text-zinc-500">Obligations</span>
                                    </div>
                                    <div className="w-px h-6 bg-zinc-200" />
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl font-bold text-zinc-900">{(doc as any).parties?.length || 0}</span>
                                        <span className="text-sm text-zinc-500">Parties</span>
                                    </div>
                                </div>

                                {/* Document Structure */}
                                <div>
                                    <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3">Document Structure</p>

                                    {docMap ? (
                                        <div className="space-y-1">
                                            {Object.entries(docMap).map(([key, val]: any, i) => (
                                                <div
                                                    key={i}
                                                    className="px-3 py-2 rounded-lg bg-zinc-50 hover:bg-zinc-100 transition-colors"
                                                >
                                                    <span className="text-sm font-medium text-zinc-700 line-clamp-1">
                                                        {key}
                                                    </span>
                                                    <span className="text-xs text-zinc-400 block line-clamp-1">
                                                        {val.title}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-zinc-400 italic">No structure available</p>
                                    )}
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="border-t border-zinc-100 p-4">
                                <Link
                                    href={`/console/documents/${documentId}`}
                                    className="block w-full text-center py-2.5 rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
                                >
                                    View Full Document
                                </Link>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    )
}
