"use client"

import { useState, useRef, useEffect } from "react"
import { useChat } from "@ai-sdk/react"
import { motion, AnimatePresence } from "framer-motion"
import { CloseCircle, MagicStar, Cpu } from "iconsax-reactjs"
import { Button } from "@/app/components/ui/Button"
import { cn } from "@/lib/utils"
import ReactMarkdown from "react-markdown"
import AILoadingState from "@/app/components/ui/ai-loading"

interface AgentModalProps {
    isOpen: boolean
    onClose: () => void
    context?: any
    title?: string
}

const AGENT_SUGGESTIONS = [
    "Analyze the risk profile",
    "Draft a waiver letter",
    "Generate compliance report",
    "Suggest mitigation strategies",
    "What should I do next?"
]

export function AgentModal({ isOpen, onClose, context, title = "AI Assistant" }: AgentModalProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    const { messages, sendMessage, status, setMessages } = useChat()

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    // Reset messages when modal closes
    useEffect(() => {
        if (!isOpen) {
            setMessages([])
        }
    }, [isOpen, setMessages])

    // Focus input when modal opens
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100)
        }
    }, [isOpen])

    const handleSuggestion = (question: string) => {
        sendMessage({ text: question })
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (inputRef.current?.value.trim() && status === "ready") {
            sendMessage({ text: inputRef.current.value.trim() })
            inputRef.current.value = ""
        }
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 z-40"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed inset-4 md:inset-auto md:top-[10%] md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-2xl md:max-h-[80vh] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
                            <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white">
                                    <MagicStar size={18} variant="Bold" />
                                </div>
                                <div>
                                    <h2 className="font-semibold text-zinc-900">{title}</h2>
                                    <p className="text-xs text-zinc-500">AI-powered insights</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="h-8 w-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
                            >
                                <CloseCircle size={20} />
                            </button>
                        </div>

                        {/* Context Banner */}
                        {context && (
                            <div className="px-5 py-2 bg-zinc-50 border-b border-zinc-100">
                                <p className="text-xs text-zinc-500 truncate">
                                    <span className="font-medium">Context:</span>{" "}
                                    {context.title || context.description || "Action loaded"}
                                </p>
                            </div>
                        )}

                        {/* Messages Area - Scrollable */}
                        <div className="flex-1 overflow-y-auto px-5 py-6">
                            {messages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center">
                                    <h3 className="font-semibold text-zinc-900 mb-1">How can I help?</h3>
                                    <p className="text-sm text-zinc-500 text-center max-w-xs mb-6">
                                        I can analyze risks, draft waivers, generate reports, and suggest action plans.
                                    </p>

                                    <div className="flex flex-wrap gap-2 justify-center">
                                        {AGENT_SUGGESTIONS.map((q, i) => (
                                            <button
                                                key={i}
                                                onClick={() => handleSuggestion(q)}
                                                className="px-3 py-1.5 rounded-full border border-zinc-200 bg-white text-xs text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50 transition-colors"
                                            >
                                                {q}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {messages.map((message: any) => (
                                        <div key={message.id}>
                                            {message.role === "user" ? (
                                                <p className="text-sm font-medium text-zinc-900">
                                                    {message.parts?.map((part: any, i: number) =>
                                                        part.type === "text" ? <span key={i}>{part.text}</span> : null
                                                    )}
                                                </p>
                                            ) : (
                                                <div className="prose prose-sm prose-zinc max-w-none">
                                                    {message.parts?.map((part: any, i: number) => {
                                                        if (part.type === "text") {
                                                            return <ReactMarkdown key={i}>{part.text}</ReactMarkdown>
                                                        }
                                                        return null
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    ))}

                                    {status === "submitted" && (
                                        <AILoadingState />
                                    )}

                                    <div ref={messagesEndRef} />
                                </div>
                            )}
                        </div>

                        {/* Input */}
                        <div className="border-t border-zinc-100 p-4">
                            <form onSubmit={handleSubmit} className="flex gap-2">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder="Ask anything..."
                                    disabled={status !== "ready"}
                                    className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 disabled:opacity-50"
                                />
                                <Button
                                    type="submit"
                                    disabled={status !== "ready"}
                                    className="px-5 rounded-xl"
                                >
                                    Send
                                </Button>
                            </form>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

// Also keep the old export name for backwards compatibility
export { AgentModal as AgentDrawer }
