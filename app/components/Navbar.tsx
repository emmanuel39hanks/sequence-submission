'use client';

import Link from 'next/link';
import { Button } from './ui/Button';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils'; // Assuming you might have a utility, but I'll stick to standard classes for safety if not sure

export const Navbar = () => {
    const [isInverted, setIsInverted] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const featuresSection = document.getElementById('features');
            if (!featuresSection) return;

            const rect = featuresSection.getBoundingClientRect();
            // Check if the features section is roughly in the viewport (near the top)
            // We toggle when the top of the section is near the navbar
            const isOverFeatures = rect.top <= 100 && rect.bottom >= 100;

            setIsInverted(isOverFeatures);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-6">
            <nav
                className={`flex h-14 w-full max-w-3xl items-center justify-between rounded-full border px-6 shadow-lg transition-all duration-300 ${isInverted
                        ? 'bg-[#F4F0EC]/80 border-black/5 backdrop-blur-xl'
                        : 'bg-black/80 border-white/10 hover:border-white/20 backdrop-blur-md'
                    }`}
            >
                <Link
                    href="/"
                    className={`text-xl font-extrabold tracking-tight transition-colors duration-300 ${isInverted ? 'text-black' : 'text-white'
                        }`}
                >
                    Sequence
                </Link>

                <div className="hidden items-center gap-8 md:flex">
                    {['Features', 'Solutions', 'Impact'].map((item) => (
                        <Link
                            key={item}
                            href={`#${item.toLowerCase()}`}
                            className={`text-sm font-medium transition-colors duration-300 ${isInverted
                                ? 'text-zinc-600 hover:text-black'
                                : 'text-zinc-200 hover:text-white'
                                }`}
                        >
                            {item}
                        </Link>
                    ))}
                </div>

                <div className="flex items-center gap-4">
                    <Link
                        href="/login"
                        className={`hidden text-sm font-medium sm:block transition-colors duration-300 ${isInverted
                            ? 'text-zinc-900 hover:text-black'
                            : 'text-zinc-300 hover:text-white'
                            }`}
                    >
                        Log in
                    </Link>
                    <Button
                        variant={isInverted ? 'primary' : 'secondary'}
                        className="h-9 px-4 text-xs font-semibold transition-colors duration-300"
                    >
                        Get Started
                    </Button>
                </div>
            </nav>
        </div>
    );
};
