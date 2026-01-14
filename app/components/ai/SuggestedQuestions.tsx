"use client"

import { cn } from "@/lib/utils"
import { MagicStar, Flash, TickCircle, Clock } from "iconsax-reactjs"

interface SuggestedQuestionProps {
    children: string
    onClick: () => void
    className?: string
}

export function SuggestedQuestion({ children, onClick, className }: SuggestedQuestionProps) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "px-4 py-2.5 rounded-xl border border-zinc-200 bg-white",
                "text-sm text-zinc-600 text-left",
                "hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900",
                "transition-all duration-200",
                "flex items-center gap-2",
                className
            )}
        >
            <MagicStar size={14} className="text-zinc-400 shrink-0" />
            <span className="line-clamp-1">{children}</span>
        </button>
    )
}

interface ReasoningStepProps {
    label: string
    status: "pending" | "active" | "complete"
    className?: string
}

export function ReasoningStep({ label, status, className }: ReasoningStepProps) {
    return (
        <div className={cn(
            "flex items-center gap-2 text-xs",
            status === "pending" && "text-zinc-400",
            status === "active" && "text-blue-600",
            status === "complete" && "text-emerald-600",
            className
        )}>
            {status === "pending" && <Clock size={12} />}
            {status === "active" && <Flash size={12} className="animate-pulse" />}
            {status === "complete" && <TickCircle size={12} variant="Bold" />}
            <span>{label}</span>
        </div>
    )
}

interface ReasoningContainerProps {
    children: React.ReactNode
    title?: string
    isExpanded?: boolean
    onToggle?: () => void
    className?: string
}

export function ReasoningContainer({
    children,
    title = "Thinking...",
    isExpanded = true,
    onToggle,
    className
}: ReasoningContainerProps) {
    return (
        <div className={cn(
            "border border-zinc-200 rounded-xl bg-zinc-50/50 overflow-hidden",
            className
        )}>
            <button
                onClick={onToggle}
                className="w-full px-4 py-2.5 flex items-center justify-between text-xs text-zinc-500 hover:text-zinc-700 transition-colors"
            >
                <span className="flex items-center gap-2">
                    <Flash size={12} className="text-blue-500" />
                    {title}
                </span>
                <span className="text-[10px] uppercase tracking-wider">
                    {isExpanded ? "Hide" : "Show"}
                </span>
            </button>
            {isExpanded && (
                <div className="px-4 pb-3 space-y-1.5">
                    {children}
                </div>
            )}
        </div>
    )
}
