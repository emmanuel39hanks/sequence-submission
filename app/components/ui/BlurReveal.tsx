'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface BlurRevealProps {
    text: string;
    className?: string;
    delay?: number;
    duration?: number;
    as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
}

export const BlurReveal = ({
    text,
    className,
    delay = 0,
    duration = 1,
    as: Component = 'h1',
}: BlurRevealProps) => {
    const words = text.split(' ');

    const container = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05, delayChildren: delay },
        },
    };

    const child = {
        hidden: {
            filter: 'blur(10px)',
            opacity: 0,
            y: 20,
        },
        visible: {
            filter: 'blur(0px)',
            opacity: 1,
            y: 0,
            transition: {
                duration: duration,
                ease: [0.2, 0.65, 0.3, 0.9],
            },
        },
    };

    return (
        <Component className={cn('inline-block', className)}>
            <motion.span
                variants={container}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
                className="inline-block"
            >
                {words.map((word, index) => (
                    <motion.span
                        key={index}
                        variants={child}
                        className="inline-block mr-[0.2em]"
                    >
                        {word}
                    </motion.span>
                ))}
            </motion.span>
        </Component>
    );
};
