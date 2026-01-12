"use client"

import { Modal } from "@/app/components/ui/Modal"
import { Button } from "@/app/components/ui/Button"
import { DocumentText } from "iconsax-reactjs"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface ExportModalProps {
    isOpen: boolean
    onClose: () => void
}

export function ExportModal({ isOpen, onClose }: ExportModalProps) {
    const [selectedFormat, setSelectedFormat] = useState<"excel" | "csv" | "pdf">("excel")

    const handleExport = () => {
        // Mock export
        onClose()
    }

    const formats = [
        { id: "excel", name: "Excel Spreadsheet", ext: ".xlsx" },
        { id: "csv", name: "CSV File", ext: ".csv" },
        { id: "pdf", name: "PDF Report", ext: ".pdf" },
    ] as const

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Export Data"
            description="Choose a format to download your data."
        >
            <div className="mt-6 space-y-6">
                <div className="grid gap-3">
                    {formats.map((format) => (
                        <div
                            key={format.id}
                            className={cn(
                                "flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all",
                                selectedFormat === format.id
                                    ? "border-black bg-zinc-50 shadow-sm"
                                    : "border-zinc-200 bg-white hover:border-zinc-300"
                            )}
                            onClick={() => setSelectedFormat(format.id)}
                        >
                            <div className="flex items-center gap-3">
                                <div className={cn(
                                    "h-10 w-10 rounded-lg flex items-center justify-center text-zinc-500",
                                    selectedFormat === format.id ? "bg-white text-black" : "bg-zinc-50"
                                )}>
                                    <DocumentText variant={selectedFormat === format.id ? "Bold" : "Outline"} size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-black">{format.name}</p>
                                    <p className="text-xs text-zinc-500">{format.ext}</p>
                                </div>
                            </div>
                            <div className={cn(
                                "h-4 w-4 rounded-full border flex items-center justify-center",
                                selectedFormat === format.id ? "border-black" : "border-zinc-300"
                            )}>
                                {selectedFormat === format.id && <div className="h-2 w-2 rounded-full bg-black" />}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                    <Button variant="outline" onClick={onClose} className="rounded-xl">Cancel</Button>
                    <Button onClick={handleExport} className="rounded-xl">
                        Export Data
                    </Button>
                </div>
            </div>
        </Modal>
    )
}
