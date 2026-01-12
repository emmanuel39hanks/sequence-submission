"use client"

import { Modal } from "@/app/components/ui/Modal"
import { Button } from "@/app/components/ui/Button"
import { Input } from "@/app/components/ui/Input"
import { Label } from "@/app/components/ui/Label"
import { ArrowDown2, Sms, User } from "iconsax-reactjs"
import { useState } from "react"

interface InviteModalProps {
    isOpen: boolean
    onClose: () => void
}

export function InviteModal({ isOpen, onClose }: InviteModalProps) {
    const [email, setEmail] = useState("")

    const handleInvite = () => {
        // Mock invite
        onClose()
        setEmail("")
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Invite Team Member"
            description="Send an invitation to join your workspace."
        >
            <div className="mt-6 space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                        <Sms size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <Input
                            id="email"
                            placeholder="colleague@company.com"
                            className="pl-10"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Role</Label>
                    <div className="relative">
                        <select className="w-full h-10 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black appearance-none">
                            <option>Editor - Can edit documents and obligations</option>
                            <option>Viewer - Read-only access</option>
                            <option>Owner - Full workspace access</option>
                        </select>
                        <ArrowDown2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                    <Button variant="outline" onClick={onClose} className="rounded-xl">Cancel</Button>
                    <Button onClick={handleInvite} className="rounded-xl">
                        Send Invitation
                    </Button>
                </div>
            </div>
        </Modal>
    )
}
