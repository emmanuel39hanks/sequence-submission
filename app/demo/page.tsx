"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Navbar } from "../components/Navbar"
import { Button } from "../components/ui/Button"
import {
    DocumentUpload,
    Scan,
    MagicStar,
    ArrowRight,
    TickCircle,
    DocumentText,
    Warning2,
    Code,
    ArrowLeft2
} from "iconsax-reactjs"
import Link from "next/link"
import { cn } from "@/lib/utils"

export default function DemoPage() {
    const [step, setStep] = useState(0)
    const [showDraft, setShowDraft] = useState(false)
    const [isGenerating, setIsGenerating] = useState(false)

    const steps = [
        {
            id: "upload",
            title: "Ingest",
            description: "Upload any credit agreement. Sequence instantly OCRs and structures the PDF.",
            icon: <DocumentUpload variant="Bulk" size={24} />,
        },
        {
            id: "analyze",
            title: "Analyze",
            description: "Our engine extracts parties, definitions, and covenant logic into code.",
            icon: <Scan variant="Bulk" size={24} />,
        },
        {
            id: "act",
            title: "Act",
            description: "Monitor real-time compliance and draft waivers with one click.",
            icon: <MagicStar variant="Bulk" size={24} />,
        }
    ]

    const handleNext = () => {
        if (step < steps.length - 1) {
            setStep(step + 1)
            setShowDraft(false)
            setIsGenerating(false)
        }
    }

    const handleStepClick = (i: number) => {
        setStep(i)
        setShowDraft(false)
        setIsGenerating(false)
    }

    const handleDraftWaiver = () => {
        setIsGenerating(true)
        setTimeout(() => {
            setIsGenerating(false)
            setShowDraft(true)
        }, 2000)
    }

    const handleBack = () => {
        if (showDraft) {
            setShowDraft(false)
            return
        }
        if (step > 0) {
            setStep(step - 1)
        }
    }

    return (
        <div className="min-h-screen bg-[#F4F0EC] font-sans selection:bg-black/10">
            <Navbar />

            <div className="pt-24 pb-12 px-4 md:px-6 max-w-7xl mx-auto min-h-[calc(100vh-80px)] flex flex-col">
                {/* Header */}
                <div className="text-center mb-16 space-y-4">
                    <h1 className="text-4xl md:text-6xl font-semibold tracking-tight text-black">
                        See Sequence in Action
                    </h1>
                    <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
                        Experience how reliable data infrastructure transforms loan administration.
                    </p>
                </div>

                {/* Main Demo Stage */}
                <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

                    {/* Controls / Steps */}
                    <div className="lg:col-span-4 space-y-6">
                        {steps.map((s, i) => (
                            <button
                                key={s.id}
                                onClick={() => handleStepClick(i)}
                                className={cn(
                                    "w-full text-left p-6 rounded-3xl transition-all duration-300 group relative",
                                    step === i
                                        ? "opacity-100 bg-white shadow-sm"
                                        : "opacity-40 hover:opacity-100 hover:bg-white/50"
                                )}
                            >
                                <div className="flex items-start gap-4 z-10 relative">
                                    <div className={cn(
                                        "h-10 w-10 rounded-xl flex items-center justify-center transition-colors duration-300",
                                        step === i ? "bg-transparent text-black" : "bg-transparent text-black"
                                    )}>
                                        {s.icon}
                                    </div>
                                    <div>
                                        <h3 className={cn(
                                            "font-semibold text-lg mb-1",
                                            "text-black"
                                        )}>
                                            {s.title}
                                        </h3>
                                        <p className="text-sm text-zinc-500 leading-relaxed">
                                            {s.description}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        ))}

                        <div className="pt-8">
                            <Link href="/signin">
                                <Button className="w-full h-14 text-base rounded-2xl shadow-sm bg-black text-white hover:bg-zinc-800" size="lg">
                                    Start Free Trial <ArrowRight size={18} className="ml-2" />
                                </Button>
                            </Link>
                            <p className="text-center text-xs text-zinc-400 mt-4">No credit card required for sandbox.</p>
                        </div>
                    </div>

                    {/* Interactive Display */}
                    <div className="lg:col-span-8 bg-white rounded-[2rem] md:rounded-[3rem] shadow-2xl shadow-zinc-200/50 border border-zinc-100 overflow-hidden relative min-h-[500px] lg:min-h-[600px] flex flex-col text-left">

                        {/* Content Area */}
                        <div className="relative flex-1 flex flex-col">

                            {/* Back Button */}
                            {(step > 0 || showDraft) && (
                                <button
                                    onClick={handleBack}
                                    className="absolute top-6 left-6 z-20 p-2 rounded-xl hover:bg-zinc-100 text-zinc-400 hover:text-black transition-colors"
                                >
                                    <ArrowLeft2 size={24} />
                                </button>
                            )}

                            <AnimatePresence mode="wait">
                                {step === 0 && (
                                    <motion.div
                                        key="step-upload"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="absolute inset-0 flex items-center justify-center bg-[#F4F0EC]/30"
                                    >
                                        <div className="w-full max-w-sm border border-dashed border-zinc-300 rounded-3xl p-6 md:p-10 flex flex-col items-center justify-center text-center bg-white space-y-6 shadow-sm mx-4">
                                            <div className="h-16 w-16 bg-zinc-50 text-black rounded-2xl flex items-center justify-center mb-2">
                                                <DocumentUpload size={32} variant="Bulk" />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-black text-lg">Upload Credit Agreement</h4>
                                                <p className="text-sm text-zinc-500 mt-2">Drag PDF or select file from computer</p>
                                            </div>
                                            <Button variant="outline" className="w-full text-zinc-600 border-zinc-200" onClick={handleNext}>
                                                Select File
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}

                                {step === 1 && (
                                    <motion.div
                                        key="step-analyze"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 bg-white p-6 md:p-8 flex flex-col text-left"
                                    >
                                        <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-100">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 bg-zinc-50 rounded-lg flex items-center justify-center">
                                                    <DocumentText size={16} color="black" />
                                                </div>
                                                <span className="font-medium text-sm text-zinc-900">Credit_Agreement_vFinal.pdf</span>
                                            </div>
                                            <span className="text-xs font-mono text-zinc-500 bg-zinc-100 px-2 py-1 rounded">PROCESSING</span>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex gap-4 p-4 border border-zinc-100 rounded-2xl bg-zinc-50/50 items-center">
                                                <div className="h-8 w-8 rounded-lg bg-zinc-200 flex items-center justify-center shrink-0">
                                                    <Code size={14} />
                                                </div>
                                                <div className="space-y-1 w-full">
                                                    <div className="h-2 w-32 bg-zinc-200 rounded-full" />
                                                    <div className="h-2 w-48 bg-zinc-100 rounded-full" />
                                                </div>
                                            </div>

                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.4 }}
                                                className="mt-6 p-6 bg-zinc-900 text-zinc-100 rounded-2xl font-mono text-xs leading-relaxed shadow-lg"
                                            >
                                                <div className="flex gap-2 mb-4 opacity-50">
                                                    <div className="w-2 h-2 rounded-full bg-white" />
                                                    <div className="w-2 h-2 rounded-full bg-white" />
                                                    <div className="w-2 h-2 rounded-full bg-white" />
                                                </div>
                                                <p className="text-zinc-500 mb-2">// Leverage Ratio Extraction</p>
                                                <p><span className="text-purple-400">const</span> leverageRatio = <span className="text-amber-400">4.50</span>;</p>
                                                <p><span className="text-purple-400">const</span> currentEBITDA = <span className="text-amber-400">12500000</span>;</p>
                                                <p className="mt-2 text-zinc-500">// Check Compliance</p>
                                                <p><span className="text-purple-400">if</span> (calculatedRatio {'>'} leverageRatio) {'{'}</p>
                                                <p className="pl-4 text-red-400">return "BREACH_DETECTED";</p>
                                                <p>{'}'}</p>
                                            </motion.div>
                                        </div>

                                        <div className="mt-auto pt-4">
                                            <Button className="w-full bg-black text-white hover:bg-zinc-800" onClick={handleNext}>Run Compliance Check</Button>
                                        </div>
                                    </motion.div>
                                )}

                                {step === 2 && !showDraft && (
                                    <motion.div
                                        key="step-act"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="absolute inset-0 bg-[#F4F0EC]/30 p-4 md:p-8 flex flex-col justify-center items-center"
                                    >
                                        <div className="w-full max-w-sm bg-white rounded-3xl shadow-lg border border-zinc-100 overflow-hidden">
                                            <div className="p-6 border-b border-zinc-50 flex items-start gap-4">
                                                <div className="h-10 w-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                                                    <Warning2 className="text-red-600" variant="Bulk" size={20} />
                                                </div>
                                                <div>
                                                    <h4 className="text-black font-medium">Compliance Alert</h4>
                                                    <p className="text-zinc-500 text-sm mt-1">Leverage Ratio Breach (5.1x {'>'} 4.5x)</p>
                                                </div>
                                            </div>
                                            <div className="p-6 space-y-3">
                                                <Button className="w-full justify-between group h-12 bg-black hover:bg-zinc-800 rounded-xl" onClick={handleDraftWaiver}>
                                                    Draft Waiver Letter
                                                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                                </Button>
                                                <Button variant="ghost" className="w-full text-zinc-500 hover:text-black rounded-xl h-12">
                                                    Ignore
                                                </Button>
                                            </div>
                                        </div>

                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.5 }}
                                            className="mt-8 flex items-center gap-2 text-zinc-400 text-sm"
                                        >
                                            <TickCircle size={16} variant="Bold" className="text-black" />
                                            Action logged to audit trail
                                        </motion.div>
                                    </motion.div>
                                )}

                                {step === 2 && isGenerating && (
                                    <motion.div
                                        key="step-generating"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 bg-white p-8 flex flex-col justify-center items-center text-center"
                                    >
                                        <div className="flex gap-2 mb-6">
                                            <div className="w-3 h-3 bg-black rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                            <div className="w-3 h-3 bg-black rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                            <div className="w-3 h-3 bg-black rounded-full animate-bounce"></div>
                                        </div>
                                        <h4 className="text-xl font-medium text-black mb-2">Generating Waiver Letter</h4>
                                        <p className="text-zinc-500 text-sm">Populating breach details from Section 7.1(a)...</p>
                                    </motion.div>
                                )}

                                {step === 2 && showDraft && (
                                    <motion.div
                                        key="step-draft"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="absolute inset-0 bg-white p-6 md:p-8 flex flex-col"
                                    >
                                        <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-100">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 bg-zinc-50 rounded-lg flex items-center justify-center">
                                                    <DocumentText size={16} color="black" />
                                                </div>
                                                <span className="font-medium text-sm text-zinc-900">Waiver_Request_Letter.pdf</span>
                                            </div>
                                            <span className="text-xs font-mono text-emerald-600 bg-emerald-50 px-2 py-1 rounded">READY_TO_SEND</span>
                                        </div>

                                        <div className="flex-1 bg-zinc-50 rounded-xl p-8 shadow-inner overflow-y-auto mb-6">
                                            <div className="max-w-xl mx-auto bg-white shadow-sm p-8 min-h-full text-[10px] leading-relaxed text-zinc-600 font-serif">
                                                <p className="text-right mb-8">October 12, 2025</p>
                                                <p className="mb-4">To: The Administrative Agent</p>
                                                <p className="mb-4">Re: Compliance Certificate and Request for Waiver</p>
                                                <p className="mb-4">Ladies and Gentlemen:</p>
                                                <p className="mb-4">
                                                    Reference is made to that certain Credit Agreement dated as of June 1, 2024 (as amended, restated, supplemented or otherwise modified from time to time, the "Credit Agreement").
                                                </p>
                                                <p className="mb-4">
                                                    The Borrower hereby notifies the Administrative Agent that it has failed to comply with the Financial Covenant set forth in Section 7.1(a) (Leverage Ratio) for the fiscal quarter ending September 30, 2025.
                                                </p>
                                                <p>
                                                    We respectfully request a waiver of such Event of Default...
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <Button className="flex-1 bg-black text-white hover:bg-zinc-800 h-12 rounded-xl">
                                                Send for Review
                                            </Button>
                                            <Button variant="outline" className="flex-1 border-zinc-200 h-12 rounded-xl" onClick={() => setStep(0)}>
                                                Done
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
