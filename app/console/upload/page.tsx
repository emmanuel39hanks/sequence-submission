"use client"

import { Button } from "@/app/components/ui/Button"
import { DocumentUpload, TickCircle } from "iconsax-reactjs"
import { useState } from "react"
import { cn } from "@/lib/utils"

export default function UploadPage() {
    const [isDragOver, setIsDragOver] = useState(false)
    const [files, setFiles] = useState<{ name: string; size: string; status: 'uploading' | 'processing' | 'completed' }[]>([
        { name: "term_sheet_v1.pdf", size: "2.4 MB", status: "completed" },
        { name: "credit_agreement_final.pdf", size: "14.2 MB", status: "processing" },
    ])

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-semibold text-black">Upload Documents</h1>
                <p className="text-zinc-500 text-sm mt-1">Upload loan agreements to start extracting data.</p>
            </div>

            {/* Drag & Drop Zone */}
            <div
                className={cn(
                    "border-2 border-dashed rounded-3xl p-12 text-center transition-colors cursor-pointer",
                    isDragOver
                        ? "border-black bg-zinc-50"
                        : "border-zinc-200 hover:bg-zinc-50/50"
                )}
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragOver(false) }}
            >
                <div className="h-16 w-16 bg-zinc-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-zinc-500">
                    <DocumentUpload size={32} variant="Bulk" />
                </div>
                <h3 className="text-lg font-medium text-black mb-2">Click to upload or drag and drop</h3>
                <p className="text-zinc-500 mb-6">PDF files only, up to 50MB</p>
                <Button variant="secondary">Select Files</Button>
            </div>

            {/* Upload List */}
            <div className="space-y-4">
                <h3 className="text-lg font-medium">Processing Queue</h3>
                <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100">
                    {files.map((file, i) => (
                        <div key={i} className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 bg-zinc-50 rounded-lg flex items-center justify-center text-zinc-500">
                                    <DocumentUpload size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-black">{file.name}</p>
                                    <p className="text-xs text-zinc-500">{file.size}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                {file.status === 'completed' && (
                                    <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs font-medium">
                                        <TickCircle size={16} variant="Bold" />
                                        Extracted
                                    </div>
                                )}
                                {file.status === 'processing' && (
                                    <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-xs font-medium">
                                        <div className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                                        Processing...
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
