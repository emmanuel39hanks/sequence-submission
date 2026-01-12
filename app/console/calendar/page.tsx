"use client"

import { useState } from "react"
import { Calendar as CalendarIcon, ArrowLeft2, ArrowRight2, DocumentText } from "iconsax-reactjs"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { cn } from "@/lib/utils"
import Link from "next/link"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

type ObligationEvent = {
    id: string
    description: string
    type: string
    status: string
    documentName: string
    documentId: string
    dueDate: string
}

export default function CalendarPage() {
    const [currentDate, setCurrentDate] = useState(new Date())
    const [selectedDate, setSelectedDate] = useState<Date | null>(null)

    const rawObligations = useQuery(api.documents.listObligations) || []

    // Convert to events with dates
    const events: ObligationEvent[] = rawObligations
        .filter(o => o.nextDueDate) // Only obligations with due dates
        .map(o => ({
            id: o._id,
            description: o.actionSummary || "", // Use actionSummary from schema
            type: o.category || "Other", // Use category from schema
            status: o.status,
            documentName: o.documentName,
            documentId: o.documentId,
            dueDate: o.nextDueDate!,
        }))

    // Group events by date
    const eventsByDate: Record<string, ObligationEvent[]> = {}
    events.forEach(event => {
        const dateKey = new Date(event.dueDate).toDateString()
        if (!eventsByDate[dateKey]) eventsByDate[dateKey] = []
        eventsByDate[dateKey].push(event)
    })

    // Calendar logic
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

    const getStatusColor = (status: string) => {
        if (status === "on_track" || status === "resolved" || status === "completed") return "bg-emerald-500"
        if (status === "at_risk" || status === "under_review") return "bg-amber-500"
        if (status === "breached") return "bg-red-500"
        return "bg-zinc-400"
    }

    const selectedDateEvents = selectedDate ? eventsByDate[selectedDate.toDateString()] || [] : []

    return (
        <div className="p-8 max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-black">Reporting Calendar</h1>
                <p className="text-zinc-500 text-sm mt-1">Track upcoming deadlines and reporting requirements.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Calendar */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200 p-6">
                    {/* Month Navigation */}
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-zinc-900">
                            {MONTHS[month]} {year}
                        </h2>
                        <div className="flex gap-2">
                            <button
                                onClick={prevMonth}
                                className="p-2 rounded-lg hover:bg-zinc-100 transition-colors"
                            >
                                <ArrowLeft2 size={18} className="text-zinc-600" />
                            </button>
                            <button
                                onClick={nextMonth}
                                className="p-2 rounded-lg hover:bg-zinc-100 transition-colors"
                            >
                                <ArrowRight2 size={18} className="text-zinc-600" />
                            </button>
                        </div>
                    </div>

                    {/* Day Headers */}
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {DAYS.map(day => (
                            <div key={day} className="text-center text-xs font-medium text-zinc-400 py-2">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-1">
                        {/* Empty cells for days before the 1st */}
                        {Array.from({ length: firstDay }).map((_, i) => (
                            <div key={`empty-${i}`} className="aspect-square" />
                        ))}

                        {/* Days of the month */}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1
                            const date = new Date(year, month, day)
                            const dateKey = date.toDateString()
                            const dayEvents = eventsByDate[dateKey] || []
                            const isToday = new Date().toDateString() === dateKey
                            const isSelected = selectedDate?.toDateString() === dateKey

                            // Determine day status
                            const hasBreached = dayEvents.some(e => e.status === "breached")
                            const hasAtRisk = dayEvents.some(e => e.status === "at_risk" || e.status === "under_review")
                            const hasOnTrack = dayEvents.some(e => e.status === "on_track" || e.status === "resolved")

                            return (
                                <button
                                    key={day}
                                    onClick={() => setSelectedDate(date)}
                                    className={cn(
                                        "aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all",
                                        isSelected
                                            ? "bg-zinc-900 text-white"
                                            : isToday
                                                ? "bg-zinc-100 text-zinc-900"
                                                : "hover:bg-zinc-50 text-zinc-700"
                                    )}
                                >
                                    <span className="text-sm font-medium">{day}</span>

                                    {/* Event indicators */}
                                    {dayEvents.length > 0 && (
                                        <div className="flex gap-0.5 mt-1">
                                            {hasBreached && <div className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                                            {hasAtRisk && <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                                            {hasOnTrack && !hasBreached && !hasAtRisk && (
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            )}
                                        </div>
                                    )}
                                </button>
                            )
                        })}
                    </div>

                    {/* Legend */}
                    <div className="flex items-center gap-6 mt-6 pt-6 border-t border-zinc-100">
                        <div className="flex items-center gap-2 text-xs text-zinc-500">
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                            On Track
                        </div>
                        <div className="flex items-center gap-2 text-xs text-zinc-500">
                            <div className="w-2 h-2 rounded-full bg-amber-500" />
                            At Risk
                        </div>
                        <div className="flex items-center gap-2 text-xs text-zinc-500">
                            <div className="w-2 h-2 rounded-full bg-red-500" />
                            Breached
                        </div>
                    </div>
                </div>

                {/* Selected Day Detail */}
                <div className="bg-white rounded-2xl border border-zinc-200 p-6">
                    <h3 className="text-sm font-medium text-zinc-900 mb-4">
                        {selectedDate
                            ? selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
                            : "Select a date"
                        }
                    </h3>

                    {selectedDate && selectedDateEvents.length > 0 ? (
                        <div className="space-y-3">
                            {selectedDateEvents.map(event => (
                                <Link
                                    key={event.id}
                                    href={`/console/documents/${event.documentId}`}
                                    className="block p-4 rounded-xl bg-zinc-50 hover:bg-zinc-100 transition-colors border border-zinc-100"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", getStatusColor(event.status))} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-zinc-900 line-clamp-2">
                                                {event.description}
                                            </p>
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className="text-xs px-2 py-0.5 bg-white border border-zinc-200 rounded text-zinc-500">
                                                    {event.type}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1 mt-2 text-xs text-zinc-400">
                                                <DocumentText size={12} />
                                                {event.documentName}
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : selectedDate ? (
                        <div className="text-center py-8">
                            <CalendarIcon size={24} className="mx-auto text-zinc-300 mb-2" />
                            <p className="text-sm text-zinc-400">No obligations due on this date</p>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <CalendarIcon size={24} className="mx-auto text-zinc-300 mb-2" />
                            <p className="text-sm text-zinc-400">Click a date to see obligations</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Upcoming Summary */}
            <div className="mt-8 bg-white rounded-2xl border border-zinc-200 p-6">
                <h3 className="text-sm font-medium text-zinc-900 mb-4">Upcoming Deadlines</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {events
                        .filter(e => new Date(e.dueDate) >= new Date())
                        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
                        .slice(0, 6)
                        .map(event => (
                            <Link
                                key={event.id}
                                href={`/console/documents/${event.documentId}`}
                                className="p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 transition-colors border border-zinc-100 flex items-center gap-3"
                            >
                                <div className={cn("w-2 h-8 rounded-full shrink-0", getStatusColor(event.status))} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium text-zinc-900 truncate">{event.description}</p>
                                    <p className="text-xs text-zinc-400 mt-0.5">
                                        {new Date(event.dueDate).toLocaleDateString()}
                                    </p>
                                </div>
                            </Link>
                        ))
                    }
                    {events.filter(e => new Date(e.dueDate) >= new Date()).length === 0 && (
                        <p className="text-sm text-zinc-400 col-span-3 text-center py-4">No upcoming deadlines</p>
                    )}
                </div>
            </div>
        </div>
    )
}
