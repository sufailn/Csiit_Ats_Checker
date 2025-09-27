"use client"
import React, { useEffect, useRef, useState } from 'react'

interface RevealProps {
    children: React.ReactNode
    className?: string
    mode?: 'fade' | 'slide-up' | 'slide-right'
    delay?: number
    threshold?: number
    once?: boolean
}

const modeStyles: Record<string, string> = {
    fade: 'opacity-0 translate-y-0',
    'slide-up': 'opacity-0 translate-y-2 sm:translate-y-3 lg:translate-y-4',
    'slide-right': 'opacity-0 -translate-x-2 sm:-translate-x-3 lg:-translate-x-4'
}

export const Reveal: React.FC<RevealProps> = ({ children, className = '', mode = 'fade', delay = 0, threshold = 0.15, once = true }) => {
    const ref = useRef<HTMLDivElement | null>(null)
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        const el = ref.current
        if (!el) return
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(() => setVisible(true), delay)
                    if (once) observer.disconnect()
                } else if (!once) setVisible(false)
            })
        }, { threshold })
        observer.observe(el)
        return () => observer.disconnect()
    }, [delay, threshold, once])

    const baseHidden = modeStyles[mode] || modeStyles.fade
    return (
        <div ref={ref} className={`${className} transition-all duration-500 sm:duration-600 lg:duration-700 ease-out ${visible ? 'opacity-100 translate-y-0 translate-x-0' : baseHidden}`}>
            {children}
        </div>
    )
}

export default Reveal
