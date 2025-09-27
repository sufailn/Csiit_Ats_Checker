"use client"
import React, { useEffect, useRef, useState } from 'react'

interface AnimatedNumberProps {
    value: number
    duration?: number // ms
    easing?: (t: number) => number
    className?: string
    format?: (n: number) => string
    delay?: number
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ value, duration = 900, easing = easeOutCubic, className, format = (n) => n.toString(), delay = 0 }) => {
    const [display, setDisplay] = useState(0)
    const start = useRef<number | null>(null)
    const from = useRef(0)
    const target = useRef(value)
    const raf = useRef<number | undefined>(undefined)

    useEffect(() => {
        target.current = value; from.current = display; start.current = null; if (raf.current) cancelAnimationFrame(raf.current);
        const step = (ts: number) => {
            if (start.current === null) start.current = ts; const elapsed = ts - start.current - delay; if (elapsed < 0) { raf.current = requestAnimationFrame(step); return }
            const p = Math.min(1, elapsed / duration); const eased = easing(p); const next = from.current + (target.current - from.current) * eased; setDisplay(next); if (p < 1) raf.current = requestAnimationFrame(step)
        }
        raf.current = requestAnimationFrame(step)
        return () => { if (raf.current) cancelAnimationFrame(raf.current) }
        // Including 'display' directly in deps would restart animation every frame; we intentionally exclude it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, duration, easing, delay])

    return <span className={className}>{format(Math.round(display))}</span>
}

export default AnimatedNumber
