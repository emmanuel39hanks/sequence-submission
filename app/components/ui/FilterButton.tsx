import * as React from "react"
import { cn } from "@/lib/utils"

export interface FilterButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    isActive?: boolean
}

const FilterButton = React.forwardRef<HTMLButtonElement, FilterButtonProps>(
    ({ className, isActive = false, children, ...props }, ref) => {
        return (
            <button
                className={cn(
                    "px-4 py-2 text-sm font-medium rounded-3xl border transition-colors",
                    isActive
                        ? "bg-zinc-100 border-zinc-300 text-zinc-900"
                        : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900",
                    className
                )}
                ref={ref}
                {...props}
            >
                {children}
            </button>
        )
    }
)
FilterButton.displayName = "FilterButton"

export { FilterButton }
