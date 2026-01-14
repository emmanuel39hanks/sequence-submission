"use client"

import { useState, useRef, KeyboardEvent } from "react"
import { Button } from "@/app/components/ui/Button"
import { Send, Paperclip } from "iconsax-reactjs"
import { cn } from "@/lib/utils"

interface ChatInputProps {
    onSend: (message: string) => void
    disabled?: boolean
    placeholder?: string
    className?: string
    showAttachment?: boolean
}

export function ChatInput({
    onSend,
    disabled,
    placeholder = "Ask anything about this document...",
    className,
    showAttachment = false
}: ChatInputProps) {
    const [value, setValue] = useState("")
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const handleSend = () => {
        if (!value.trim() || disabled) return
        onSend(value.trim())
        setValue("")
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto"
        }
    }

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    const handleInput = () => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto"
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`
        }
    }

    return (
        <div className={cn(
            "flex items-end gap-2 p-4 border-t border-zinc-200 bg-white",
            className
        )}>
            {showAttachment && (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 shrink-0 text-zinc-400 hover:text-zinc-600"
                >
                    <Paperclip size={20} />
                </Button>
            )}

            <div className="flex-1 relative">
                <textarea
                    ref={textareaRef}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onInput={handleInput}
                    placeholder={placeholder}
                    disabled={disabled}
                    rows={1}
                    className={cn(
                        "w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 pr-12",
                        "text-sm text-zinc-900 placeholder:text-zinc-400",
                        "focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300",
                        "disabled:opacity-50 disabled:cursor-not-allowed",
                        "transition-all duration-200"
                    )}
                />
            </div>

            <Button
                onClick={handleSend}
                disabled={!value.trim() || disabled}
                size="icon"
                className={cn(
                    "h-10 w-10 shrink-0 rounded-xl",
                    "bg-zinc-900 hover:bg-zinc-800 text-white",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
            >
                <Send size={18} variant="Bold" />
            </Button>
        </div>
    )
}
