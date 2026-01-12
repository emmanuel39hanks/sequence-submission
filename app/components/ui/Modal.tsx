"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion } from "framer-motion"
import { CloseSquare } from "iconsax-reactjs"
import { cn } from "@/lib/utils"

interface ModalProps {
    isOpen: boolean
    onClose: () => void
    children: React.ReactNode
    title?: string
    description?: string
    className?: string
}

export function Modal({ isOpen, onClose, children, title, description, className }: ModalProps) {
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        setMounted(true)
    }, [])

    React.useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden"
        } else {
            document.body.style.overflow = "unset"
        }
        return () => {
            document.body.style.overflow = "unset"
        }
    }, [isOpen])

    if (!mounted) return null

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm transition-all"
                    />

                    {/* Modal Content */}
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className={cn(
                                "w-full max-w-lg overflow-hidden rounded-3xl bg-white p-6 shadow-2xl pointer-events-auto ring-1 ring-black/5",
                                className
                            )}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    {title && <h2 className="text-xl font-semibold text-black">{title}</h2>}
                                    {description && <p className="text-sm text-zinc-500 mt-1">{description}</p>}
                                </div>
                                <button
                                    onClick={onClose}
                                    className="text-zinc-400 hover:text-black transition-colors"
                                >
                                    <CloseSquare size={24} variant="Bulk" />
                                </button>
                            </div>
                            {children}
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>,
        document.body
    )
}
