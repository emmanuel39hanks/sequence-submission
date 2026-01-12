"use client"

import { useParams } from "next/navigation"
import { useQuery, useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useState, useEffect } from "react"
import { Button } from "@/app/components/ui/Button"
import { Input } from "@/app/components/ui/Input"
import { SearchNormal1, Cpu, Map1, Flash, CodeCircle } from "iconsax-reactjs"
import { motion, AnimatePresence } from "framer-motion"

export default function BrainView() {
    const params = useParams()
    const documentId = params.id as any

    // State
    const [query, setQuery] = useState("")
    const [isSearching, setIsSearching] = useState(false)
    const [searchResults, setSearchResults] = useState<any[]>([])

    // Data
    const doc = useQuery(api.documents.get, { id: documentId })
    const performSearch = useAction(api.vector.search)

    // Parse Map
    const docMap = doc?.documentMap ? JSON.parse(doc.documentMap) : null

    const handleSearch = async () => {
        if (!query.trim()) return
        setIsSearching(true)
        try {
            const results = await performSearch({ documentId, query })
            setSearchResults(results)
        } catch (e) {
            console.error("Search failed", e)
        } finally {
            setIsSearching(false)
        }
    }

    if (!doc) return <div className="p-10 text-zinc-500">Connecting to Neural Core...</div>

    return (
        <div className="min-h-screen bg-black text-green-400 font-mono p-8 selection:bg-green-900">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-green-900 pb-4 mb-8">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-green-900/30 rounded-full flex items-center justify-center animate-pulse">
                        <Cpu size={24} className="text-green-400" variant="Bold" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-widest uppercase">The Cortex</h1>
                        <p className="text-xs text-green-600">Connected to {doc.name}</p>
                    </div>
                </div>
                <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${docMap ? "bg-green-500" : "bg-red-500"}`}></div>
                        Map: {docMap ? "ONLINE" : "OFFLINE"}
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        Vector Index: ACTIVE
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Col: Neural Search */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-green-950/20 border border-green-900 p-6 rounded-xl relative overflow-hidden group">
                        <div className="absolute inset-0 bg-green-400/5 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                        <h2 className="text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
                            <SearchNormal1 size={16} />
                            Neural Query
                        </h2>

                        <div className="flex gap-2 mb-6">
                            <Input
                                placeholder="Ask the brain (e.g., 'What are the cross-default thresholds?')"
                                className="bg-black border-green-800 text-green-300 placeholder:text-green-800 font-mono"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                            <Button
                                onClick={handleSearch}
                                disabled={isSearching}
                                className="bg-green-900 hover:bg-green-800 text-green-300 border border-green-700"
                            >
                                {isSearching ? <Flash className="animate-spin" size={16} /> : "SCAN"}
                            </Button>
                        </div>

                        {/* Results */}
                        <div className="space-y-4">
                            <AnimatePresence>
                                {searchResults.map((result, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="p-4 bg-black/50 border border-green-900/50 rounded-lg hover:border-green-500/50 transition-colors"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-xs text-green-600 bg-green-950 px-2 py-0.5 rounded">
                                                SCORE: {(result.score * 100).toFixed(1)}%
                                            </span>
                                            <span className="text-xs text-green-700">ID: {result._id}</span>
                                        </div>
                                        <p className="text-sm text-green-200/90 leading-relaxed whitespace-pre-wrap">
                                            {result.text}
                                        </p>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {searchResults.length === 0 && !isSearching && (
                                <div className="text-center py-10 text-green-800 italic">
                                    Systems Ready. Awaiting Input.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Col: Structural Map */}
                <div className="space-y-6">
                    <div className="bg-green-950/20 border border-green-900 p-6 rounded-xl min-h-[400px]">
                        <h2 className="text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Map1 size={16} />
                            Structural Map
                        </h2>

                        <div className="space-y-2 h-[600px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-green-900">
                            {docMap ? Object.entries(docMap).map(([key, val]: any, i) => (
                                <div key={i} className="flex flex-col gap-1 p-3 border-l border-green-900 hover:border-green-400 bg-green-900/10 cursor-pointer transition-colors group">
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold text-xs text-green-400 group-hover:text-white transition-colors">
                                            {key}
                                        </span>
                                        <span className="text-[10px] text-green-800 font-mono">
                                            {val.start}-{val.end}
                                        </span>
                                    </div>
                                    <div className="text-xs text-green-600 truncate group-hover:text-green-300 transition-colors">
                                        {val.title}
                                    </div>
                                </div>
                            )) : (
                                <div className="text-green-800 text-sm animate-pulse">Scanning Document Topology...</div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}
