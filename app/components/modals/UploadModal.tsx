"use client"

import { Modal } from "@/app/components/ui/Modal"
import { Button } from "@/app/components/ui/Button"
import { DocumentUpload, FolderOpen } from "iconsax-reactjs"
import { cn } from "@/lib/utils"
import { useState, useRef } from "react"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"

interface UploadModalProps {
    isOpen: boolean
    onClose: () => void
}

export function UploadModal({ isOpen, onClose }: UploadModalProps) {
    const [isDragOver, setIsDragOver] = useState(false)
    const [file, setFile] = useState<File | null>(null)
    const [isUploading, setIsUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const generateUploadUrl = useMutation(api.documents.generateUploadUrl)
    const createDocument = useMutation(api.documents.create)

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0])
        }
    }

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0])
        }
    }

    const handleUpload = async () => {
        if (!file) return

        setIsUploading(true)
        try {
            // Step 1: Get a short-lived upload URL
            const postUrl = await generateUploadUrl()

            // Step 2: POST the file to the URL
            const result = await fetch(postUrl, {
                method: "POST",
                headers: { "Content-Type": file.type },
                body: file,
            })

            if (!result.ok) {
                throw new Error(`Upload failed: ${result.statusText}`)
            }

            const { storageId } = await result.json()

            // Step 3: Save the newly allocated storage id to the database
            await createDocument({
                storageId,
                name: file.name,
            })

            setFile(null)
            onClose()
        } catch (error) {
            console.error("Upload failed:", error)
            alert("Failed to upload document. Please try again.")
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Upload Documents"
            description="Select PDF or Markdown files to analyze and extract data."
        >
            <div className="mt-4 space-y-6">
                <input
                    type="file"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept=".pdf,.md"
                />
                <div
                    className={cn(
                        "border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer h-48 flex flex-col items-center justify-center gap-4",
                        isDragOver
                            ? "border-black bg-zinc-50"
                            : "border-zinc-200 hover:bg-zinc-50/50 hover:border-zinc-300",
                        file && "bg-zinc-50 border-black/20"
                    )}
                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => !file && fileInputRef.current?.click()}
                >
                    {file ? (
                        <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
                            <div className="h-12 w-12 bg-black text-white rounded-xl flex items-center justify-center mb-2 shadow-lg">
                                <FolderOpen variant="Bulk" size={24} />
                            </div>
                            <p className="text-sm font-semibold text-black">{file.name}</p>
                            <p className="text-xs text-zinc-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="mt-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                                onClick={(e) => { e.stopPropagation(); setFile(null) }}
                            >
                                Remove
                            </Button>
                        </div>
                    ) : (
                        <>
                            <div className="h-12 w-12 bg-zinc-100 rounded-xl flex items-center justify-center text-zinc-500">
                                <DocumentUpload size={24} variant="Bulk" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-black">Click or drag file to this area to upload</p>
                                <p className="text-xs text-zinc-500 mt-1">PDF or Markdown files</p>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose} className="rounded-xl" disabled={isUploading}>
                        Cancel
                    </Button>
                    <Button onClick={handleUpload} disabled={!file || isUploading} className="rounded-xl min-w-[100px]">
                        {isUploading ? "Uploading..." : "Upload Document"}
                    </Button>
                </div>
            </div>
        </Modal>
    )
}
