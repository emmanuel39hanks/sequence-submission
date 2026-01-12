"use client"

import { Button } from "@/app/components/ui/Button"
import { MagicStar } from "iconsax-reactjs"
import { cn } from "@/lib/utils"

interface SuggestedActionProps {
    title: string
    description: string
    actionLabel?: string
    onAction?: () => void
    onDismiss?: () => void
    className?: string
}

export function SuggestedAction({
    title,
    description,
    actionLabel = "Review",
    onAction,
    onDismiss,
    className
}: SuggestedActionProps) {
    return (
        <div className={cn(
            "group flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50/50 p-4 transition-all hover:bg-white hover:shadow-sm hover:border-zinc-300",
            className
        )}>
            <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 ring-1 ring-zinc-200/50">
                    <MagicStar variant="Bulk" size={16} />
                </div>
                <div>
                    <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
                    <p className="text-xs text-zinc-500 max-w-xl leading-relaxed mt-0.5">{description}</p>
                </div>
            </div>

            <div className="flex items-center gap-2">
                {onDismiss && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onDismiss}
                        className="h-8 px-3 text-xs text-zinc-400 hover:text-zinc-600"
                    >
                        Dismiss
                    </Button>
                )}
                <Button
                    size="sm"
                    variant="outline"
                    onClick={onAction}
                    className="h-8 px-3 shadow-sm bg-white hover:bg-zinc-50 text-xs font-medium text-black border-zinc-200"
                >
                    {actionLabel}
                </Button>
            </div>
        </div>
    )
}
