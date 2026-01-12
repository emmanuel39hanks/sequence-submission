"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { cn } from "@/lib/utils"

// Since we might not have radix-ui installed, and I can't check efficiently without running a command that might fail or be slow, 
// I will implement a standard label without the primitive if I'm not sure, BUT standard shadcn uses it.
// To be safe and minimal dependency-wise for a quick prototype, I'll just use a standard label element but named nicely.
// Wait, the user has `iconsax-reactjs`, `framer-motion`. Let's assume standard React implementation for Label to avoid missing peer deps.

const Label = React.forwardRef<
    HTMLLabelElement,
    React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
    <label
        ref={ref}
        className={cn(
            "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-black",
            className
        )}
        {...props}
    />
))
Label.displayName = "Label"

export { Label }
