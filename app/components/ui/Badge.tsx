import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
    return (
        <div
            className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 whitespace-nowrap",
                {
                    "border-transparent bg-black text-white hover:bg-black/80": variant === "default",
                    "border-transparent bg-zinc-100 text-zinc-900 hover:bg-zinc-200": variant === "secondary",
                    "border-transparent bg-red-500 text-white hover:bg-red-600": variant === "destructive",
                    "border-zinc-200 text-zinc-900": variant === "outline",
                    "border-transparent bg-green-500/15 text-green-700 hover:bg-green-500/25": variant === "success",
                    "border-transparent bg-yellow-500/15 text-yellow-700 hover:bg-yellow-500/25": variant === "warning",
                },
                className
            )}
            {...props}
        />
    )
}

export { Badge }
