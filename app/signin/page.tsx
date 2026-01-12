"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/app/components/ui/Button"
import { Input } from "@/app/components/ui/Input"
import { Label } from "@/app/components/ui/Label"
import Image from "next/image"
import { authClient } from "@/lib/auth-client"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useEffect } from "react"
import { CloseSquare, Danger } from "iconsax-reactjs"

export default function SignInPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const isAuthenticated = useQuery(api.auth.getCurrentUser);

    useEffect(() => {
        if (isAuthenticated) {
            router.push("/console");
        }
    }, [isAuthenticated, router]);

    async function onSubmit(event: React.SyntheticEvent) {
        event.preventDefault()
        setIsLoading(true)
        setError(null)
        const target = event.target as typeof event.target & {
            email: { value: string }
            password: { value: string }
        }
        const email = target.email.value
        const password = target.password.value

        await authClient.signIn.email({
            email,
            password,
        }, {
            onRequest: () => {
                setIsLoading(true)
            },
            onSuccess: () => {
                router.push("/console")
            },
            onError: (ctx: { error: { message: string } }) => {
                setIsLoading(false)
                setError(ctx.error.message)
            }
        })
    }

    return (
        <div className="w-full min-h-screen lg:grid lg:grid-cols-2">
            {/* Error Modal */}
            {error && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in-95 fade-in duration-200">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                                <Danger size={20} className="text-red-600" variant="Bold" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-zinc-900">Sign In Failed</h3>
                                <p className="text-sm text-zinc-600 mt-1">{error}</p>
                            </div>
                            <button
                                onClick={() => setError(null)}
                                className="text-zinc-400 hover:text-zinc-600 transition-colors"
                            >
                                <CloseSquare size={20} />
                            </button>
                        </div>
                        <div className="mt-6 flex justify-end">
                            <Button onClick={() => setError(null)} className="px-6">
                                Try Again
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Left Column - Brand/Marketing */}
            <div className="hidden bg-black lg:block relative overflow-hidden">
                <div className="absolute inset-0 bg-zinc-900" />
                <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white">
                    <div className="flex items-center gap-2 text-xl font-extrabold">
                        Sequence
                    </div>
                    <div className="space-y-4">
                        <blockquote className="space-y-2">
                            <p className="text-lg">
                                &ldquo;Sequence allows us to track thousands of obligations across our entire portfolio without adding headcount.&rdquo;
                            </p>
                            <footer className="text-sm text-zinc-400">
                                — Head of Private Credit, Tier 1 Asset Manager
                            </footer>
                        </blockquote>
                    </div>
                </div>

                {/* Abstract visual element */}
                <div className="absolute inset-0 flex items-center justify-center opacity-50">
                    <Image
                        src="/hero-3d.png"
                        alt="Sequence Abstract"
                        width={800}
                        height={800}
                        className="object-contain scale-125 opacity-40 mix-blend-overlay"
                    />
                </div>
            </div>

            {/* Right Column - Form */}
            <div className="flex items-center justify-center py-12 px-6 lg:px-8 bg-[#F4F0EC]">
                <div className="mx-auto w-full max-w-[350px] space-y-6">
                    <div className="flex flex-col space-y-2 text-center">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Sign in to your account
                        </h1>
                        <p className="text-sm text-zinc-500">
                            Enter your email below to access your workspace
                        </p>
                    </div>

                    <form onSubmit={onSubmit}>
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    placeholder="name@example.com"
                                    type="email"
                                    autoCapitalize="none"
                                    autoComplete="email"
                                    autoCorrect="off"
                                    disabled={isLoading}
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">Password</Label>
                                    <Link
                                        href="#"
                                        className="ml-auto inline-block text-sm text-zinc-500 hover:text-black underline-offset-4 hover:underline"
                                    >
                                        Forgot your password?
                                    </Link>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    disabled={isLoading}
                                    required
                                />
                            </div>
                            <Button disabled={isLoading} className="w-full">
                                {isLoading ? "Signing In..." : "Sign In"}
                            </Button>
                        </div>
                    </form>

                    <div className="text-center text-sm text-zinc-500">
                        Don&apos;t have an account?{" "}
                        <Link href="/signup" className="underline underline-offset-4 hover:text-black">
                            Sign up
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
