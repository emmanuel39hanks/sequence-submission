"use client";

import { useEffect, useState, useRef } from "react";

const TASK_SEQUENCES = [
    {
        status: "Analyzing document",
        lines: [
            "Scanning document structure...",
            "Identifying key clauses...",
            "Extracting obligations...",
            "Parsing financial terms...",
            "Mapping relationships...",
        ],
    },
    {
        status: "Processing query",
        lines: [
            "Understanding your question...",
            "Searching relevant sections...",
            "Cross-referencing data...",
            "Validating findings...",
            "Preparing response...",
        ],
    },
    {
        status: "Generating insights",
        lines: [
            "Analyzing patterns...",
            "Evaluating context...",
            "Synthesizing information...",
            "Formatting output...",
            "Finalizing response...",
        ],
    },
];

export default function AILoadingState() {
    const [sequenceIndex, setSequenceIndex] = useState(0);
    const [lineIndex, setLineIndex] = useState(0);

    const currentSequence = TASK_SEQUENCES[sequenceIndex];

    useEffect(() => {
        const timer = setInterval(() => {
            setLineIndex((prev) => {
                if (prev >= currentSequence.lines.length - 1) {
                    setSequenceIndex((s) => (s + 1) % TASK_SEQUENCES.length);
                    return 0;
                }
                return prev + 1;
            });
        }, 1500);

        return () => clearInterval(timer);
    }, [currentSequence.lines.length]);

    return (
        <div className="py-4">
            <div className="flex items-center gap-3 mb-3">
                {/* Simple spinner */}
                <div className="w-5 h-5 border-2 border-zinc-200 border-t-zinc-600 rounded-full animate-spin" />
                <span className="text-sm font-medium text-zinc-600">
                    {currentSequence.status}...
                </span>
            </div>

            {/* Current task line */}
            <div className="pl-8 space-y-1">
                {currentSequence.lines.slice(0, lineIndex + 1).map((line, i) => (
                    <div
                        key={`${sequenceIndex}-${i}`}
                        className={`text-xs ${i === lineIndex
                            ? "text-zinc-600 animate-pulse"
                            : "text-zinc-400"
                            }`}
                    >
                        {i === lineIndex ? "→ " : "✓ "}
                        {line}
                    </div>
                ))}
            </div>
        </div>
    );
}
