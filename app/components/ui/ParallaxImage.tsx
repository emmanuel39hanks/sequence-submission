'use client';

import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import { useRef } from 'react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface ParallaxImageProps {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    className?: string;
    depth?: number; // 0 to 1, where 1 is fastest movement
}

export const ParallaxImage = ({
    src,
    alt,
    width,
    height,
    className,
    depth = 0.2,
}: ParallaxImageProps) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start end', 'end start'],
    });

    const y = useTransform(scrollYProgress, [0, 1], [0, 100 * depth]);
    const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 0.95]);

    return (
        <motion.div ref={ref} style={{ y, scale }} className={cn("relative", className)}>
            <Image
                src={src}
                alt={alt}
                width={width}
                height={height}
                className="object-contain" // Presume standard image behavior
            />
        </motion.div>
    );
};
