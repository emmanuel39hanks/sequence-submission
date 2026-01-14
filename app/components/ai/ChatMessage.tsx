"use client"

import { cn } from "@/lib/utils"
import { Profile2User, MagicStar } from "iconsax-reactjs"
import ReactMarkdown from "react-markdown"

interface ChatMessageProps {
    role: "user" | "assistant"
    children: React.ReactNode
    className?: string
    isStreaming?: boolean
}

export function ChatMessage({ role, children, className, isStreaming }: ChatMessageProps) {
    const isUser = role === "user"

    return (
        <div className={cn(
            "flex gap-3",
            isUser ? "flex-row-reverse" : "flex-row",
            className
        )}>
            {/* Avatar */}
            <div className={cn(
                "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
                isUser
                    ? "bg-zinc-900 text-white"
                    : "bg-gradient-to-br from-blue-500 to-violet-600 text-white"
            )}>
                {isUser ? (
                    <Profile2User size={16} variant="Bold" />
                ) : (
                    <MagicStar size={16} variant="Bold" />
                )}
            </div>

            {/* Message Bubble */}
            <div className={cn(
                "max-w-[80%] rounded-2xl px-4 py-3",
                isUser
                    ? "bg-zinc-900 text-white rounded-tr-sm"
                    : "bg-zinc-100 text-zinc-900 rounded-tl-sm",
                isStreaming && "animate-pulse"
            )}>
                {typeof children === "string" ? (
                    <div className="prose prose-sm prose-zinc dark:prose-invert max-w-none">
                        <ReactMarkdown>{children}</ReactMarkdown>
                    </div>
                ) : (
                    <div className="text-sm leading-relaxed">{children}</div>
                )}
            </div>
        </div>
    )
}

interface ChatContainerProps {
    children: React.ReactNode
    className?: string
}

export function ChatContainer({ children, className }: ChatContainerProps) {
    return (
        <div className={cn(
            "flex flex-col gap-4 overflow-y-auto p-4",
            className
        )}>
            {children}
        </div>
    )
}
