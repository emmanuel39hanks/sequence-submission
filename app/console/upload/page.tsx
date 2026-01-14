"use client"

import { Button } from "@/app/components/ui/Button"
import { DocumentUpload, TickCircle, CloseCircle, Refresh } from "iconsax-reactjs"
import { useState, useRef } from "react"
import { cn } from "@/lib/utils"
import { useMutation, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useRouter } from "next/navigation"

type UploadFile = {
    file: File
    name: string
    size: string
    status: 'pending' | 'uploading' | 'processing' | 'completed' | 'error'
    error?: string
    documentId?: string
}

export default function UploadPage() {
    const router = useRouter()
    const [isDragOver, setIsDragOver] = useState(false)
    const [files, setFiles] = useState<UploadFile[]>([])
    const fileInputRef = useRef<HTMLInputElement>(null)

    const generateUploadUrl = useMutation(api.documents.generateUploadUrl)
    const createDocument = useMutation(api.documents.create)

    // Get recent documents to show in the queue
    const recentDocs = useQuery(api.documents.list) || []

    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    }

    const handleFiles = (fileList: FileList | null) => {
        if (!fileList) return

        const newFiles: UploadFile[] = Array.from(fileList)
            .filter(f => f.name.endsWith('.pdf') || f.name.endsWith('.md'))
            .map(file => ({
                file,
                name: file.name,
                size: formatFileSize(file.size),
                status: 'pending' as const
            }))

        if (newFiles.length === 0) {
            alert("Please select PDF or Markdown files only")
            return
        }

        setFiles(prev => [...prev, ...newFiles])

        // Start uploading each file
        newFiles.forEach(uploadFile)
    }

    const uploadFile = async (uploadItem: UploadFile) => {
        // Update status to uploading
        setFiles(prev => prev.map(f =>
            f.name === uploadItem.name ? { ...f, status: 'uploading' as const } : f
        ))

        try {
            // Step 1: Get upload URL
            const postUrl = await generateUploadUrl()

            // Step 2: Upload file to Convex storage
            const result = await fetch(postUrl, {
                method: "POST",
                headers: { "Content-Type": uploadItem.file.type || "application/octet-stream" },
                body: uploadItem.file,
            })

            if (!result.ok) {
                throw new Error(`Upload failed: ${result.statusText}`)
            }

            const { storageId } = await result.json()

            // Step 3: Create document record
            setFiles(prev => prev.map(f =>
                f.name === uploadItem.name ? { ...f, status: 'processing' as const } : f
            ))

            const docId = await createDocument({
                storageId,
                name: uploadItem.file.name,
            })

            // Step 4: Mark as completed
            setFiles(prev => prev.map(f =>
                f.name === uploadItem.name ? { ...f, status: 'completed' as const, documentId: docId } : f
            ))

        } catch (error: any) {
            console.error("Upload failed:", error)
            setFiles(prev => prev.map(f =>
                f.name === uploadItem.name ? { ...f, status: 'error' as const, error: error.message } : f
            ))
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)
        handleFiles(e.dataTransfer.files)
    }

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleFiles(e.target.files)
        // Reset input so same file can be selected again
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const removeFile = (name: string) => {
        setFiles(prev => prev.filter(f => f.name !== name))
    }

    const retryFile = (uploadItem: UploadFile) => {
        uploadFile(uploadItem)
    }

    const navigateToDocument = (docId: string) => {
        router.push(`/console/documents/${docId}`)
    }

    // Combine pending uploads with recent documents
    const processingDocs = recentDocs.filter(d => d.status === 'processing' || d.status === 'pending')

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-semibold text-black">Upload Documents</h1>
                <p className="text-zinc-500 text-sm mt-1">Upload loan agreements to start extracting data.</p>
            </div>

            {/* Hidden file input */}
            <input
                type="file"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".pdf,.md"
                multiple
            />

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
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <div className="h-16 w-16 bg-zinc-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-zinc-500">
                    <DocumentUpload size={32} variant="Bulk" />
                </div>
                <h3 className="text-lg font-medium text-black mb-2">Click to upload or drag and drop</h3>
                <p className="text-zinc-500 mb-6">PDF or Markdown files, up to 50MB</p>
                <Button variant="secondary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click() }}>
                    Select Files
                </Button>
            </div>

            {/* Upload Queue */}
            {files.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-medium">Upload Queue</h3>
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

                                <div className="flex items-center gap-3">
                                    {file.status === 'pending' && (
                                        <div className="flex items-center gap-2 text-zinc-500 bg-zinc-50 px-3 py-1 rounded-full text-xs font-medium">
                                            Pending...
                                        </div>
                                    )}
                                    {file.status === 'uploading' && (
                                        <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-xs font-medium">
                                            <div className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                                            Uploading...
                                        </div>
                                    )}
                                    {file.status === 'processing' && (
                                        <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-1 rounded-full text-xs font-medium">
                                            <div className="h-2 w-2 rounded-full bg-amber-600 animate-pulse" />
                                            Processing...
                                        </div>
                                    )}
                                    {file.status === 'completed' && (
                                        <>
                                            <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs font-medium">
                                                <TickCircle size={16} variant="Bold" />
                                                Queued
                                            </div>
                                            {file.documentId && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => navigateToDocument(file.documentId!)}
                                                >
                                                    View
                                                </Button>
                                            )}
                                        </>
                                    )}
                                    {file.status === 'error' && (
                                        <>
                                            <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-1 rounded-full text-xs font-medium">
                                                <CloseCircle size={16} variant="Bold" />
                                                Failed
                                            </div>
                                            <button
                                                onClick={() => retryFile(file)}
                                                className="p-1 hover:bg-zinc-100 rounded"
                                            >
                                                <Refresh size={16} className="text-zinc-500" />
                                            </button>
                                        </>
                                    )}
                                    <button
                                        onClick={() => removeFile(file.name)}
                                        className="p-1 hover:bg-zinc-100 rounded"
                                    >
                                        <CloseCircle size={16} className="text-zinc-400" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Processing Documents from Database */}
            {processingDocs.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-medium">Currently Processing</h3>
                    <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100">
                        {processingDocs.map((doc) => (
                            <div key={doc._id} className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-zinc-50 rounded-lg flex items-center justify-center text-zinc-500">
                                        <DocumentUpload size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-black">{doc.name}</p>
                                        <p className="text-xs text-zinc-500">
                                            {doc.obligationCount || 0} obligations extracted
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-1 rounded-full text-xs font-medium">
                                        <div className="h-2 w-2 rounded-full bg-amber-600 animate-pulse" />
                                        {doc.status === 'pending' ? 'Queued' : 'Extracting...'}
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => router.push(`/console/documents/${doc._id}`)}
                                    >
                                        View
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recent Completed Documents */}
            {recentDocs.filter(d => d.status === 'completed').length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-medium">Recently Processed</h3>
                    <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100">
                        {recentDocs.filter(d => d.status === 'completed').slice(0, 5).map((doc) => (
                            <div key={doc._id} className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-green-50 rounded-lg flex items-center justify-center text-green-600">
                                        <TickCircle size={20} variant="Bold" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-black">{doc.name}</p>
                                        <p className="text-xs text-zinc-500">
                                            {doc.obligationCount || 0} obligations • {doc.clauseCount || 0} clauses
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs font-medium">
                                        <TickCircle size={16} variant="Bold" />
                                        Extracted
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => router.push(`/console/documents/${doc._id}`)}
                                    >
                                        View
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
