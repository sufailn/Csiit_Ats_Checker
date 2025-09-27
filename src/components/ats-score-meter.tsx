"use client"

import React, { useEffect, useRef, useState } from 'react'
import { AnimatedNumber } from './animated-number'

interface ATSSpeedometerProps {
    value: number
    size?: number
    label?: string
    className?: string
    animate?: boolean
    delay?: number
    /** custom segment thresholds in percent (default 0-60-80-100) */
    segments?: Array<{ from: number; to: number; color: string }>
    /** show threshold pill labels */
    showThresholdLabels?: boolean
}

// Utility to clamp
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

export const ATSSpeedometer: React.FC<ATSSpeedometerProps> = ({
    value,
    label = 'ATS Score',
    className,
    animate = true,
    delay = 200
}) => {
    const vFinal = clamp(Math.round(value), 0, 100)
    const [displayValue, setDisplayValue] = useState(animate ? 0 : vFinal)
    const [arcProgress, setArcProgress] = useState(animate ? 0 : vFinal)
    const mounted = useRef(false)

    useEffect(() => {
        if (!animate) {
            setDisplayValue(vFinal)
            setArcProgress(vFinal)
            return
        }

        if (!mounted.current) {
            mounted.current = true
            const timer = setTimeout(() => {
                setArcProgress(vFinal)
                setDisplayValue(vFinal)
            }, delay)
            return () => clearTimeout(timer)
        } else {
            setArcProgress(vFinal)
            setDisplayValue(vFinal)
        }
    }, [vFinal, animate, delay])

    const cx = 100, cy = 100, radius = 75

    // Determine active color based on current value
    const getActiveColor = (val: number) => {
        if (val >= 80) return '#22c55e' // green
        if (val >= 60) return '#fbbf24' // amber  
        return '#f97316' // orange
    }

    const activeColor = getActiveColor(vFinal)

    // Calculate circumference for stroke-dasharray animation
    const circumference = 2 * Math.PI * radius * (270 / 360) // 3/4 of full circle
    const strokeDasharray = `${(arcProgress / 100) * circumference} ${circumference}`

    return (
        <div className={`w-full max-w-xs sm:max-w-sm lg:max-w-md xl:max-w-lg mx-auto select-none ${className || ''}`}>
            <div className="relative bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-lg sm:rounded-xl lg:rounded-2xl xl:rounded-3xl p-2 sm:p-3 md:p-4 lg:p-5 xl:p-6 shadow-sm sm:shadow-md lg:shadow-lg" aria-label={label} role="img">
                <svg viewBox="0 0 200 200" className="w-full h-auto">
                    <defs>
                        <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={activeColor} stopOpacity="0.9" />
                            <stop offset="100%" stopColor={activeColor} />
                        </linearGradient>
                        <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
                            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#000" floodOpacity="0.12" />
                        </filter>
                        <filter id="innerShadow" x="-50%" y="-50%" width="200%" height="200%">
                            <feOffset dx="0" dy="2" />
                            <feGaussianBlur stdDeviation="2" result="offset-blur" />
                            <feFlood floodColor="#000000" floodOpacity="0.08" />
                            <feComposite in2="offset-blur" operator="in" />
                        </filter>
                    </defs>

                    {/* Background circle (track) */}
                    <circle
                        cx={cx}
                        cy={cy}
                        r={radius}
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="12"
                        strokeDasharray={`${circumference} ${circumference}`}
                        strokeDashoffset="0"
                        transform={`rotate(-135 ${cx} ${cy})`}
                        strokeLinecap="round"
                    />

                    {/* Progress arc */}
                    <circle
                        cx={cx}
                        cy={cy}
                        r={radius}
                        fill="none"
                        stroke="url(#progressGradient)"
                        strokeWidth="12"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset="0"
                        transform={`rotate(-135 ${cx} ${cy})`}
                        strokeLinecap="round"
                        filter="url(#dropShadow)"
                        style={{
                            transition: 'stroke-dasharray 1.4s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                    />

                    {/* Center circle background */}
                    <circle cx={cx} cy={cy} r="45" fill="#ffffff" filter="url(#dropShadow)" />
                    <circle cx={cx} cy={cy} r="43" fill="none" stroke="#f1f5f9" strokeWidth="1" />

                    {/* Center value */}
                    <foreignObject x="55" y="70" width="90" height="60">
                        <div className="w-full h-full flex flex-col items-center justify-center">
                            <AnimatedNumber
                                value={displayValue}
                                duration={1200}
                                delay={delay}
                                className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-none"
                            />
                        </div>
                    </foreignObject>

                    {/* Corner labels with better positioning */}
                    <text x="32" y="62" fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="600">0</text>
                    <text x="32" y="142" fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="600">100</text>
                </svg>

                <div className="mt-1 sm:mt-2 md:mt-3 lg:mt-4 text-center">
                    <div className="text-[10px] sm:text-xs md:text-sm font-medium text-gray-700 mb-1 sm:mb-1.5 md:mb-2 lg:mb-3">{label}</div>
                    <div className="flex justify-center gap-1 sm:gap-1.5 md:gap-2 lg:gap-4 text-xs flex-wrap">
                        <span className="flex items-center gap-0.5 sm:gap-1">
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 md:w-2.5 md:h-2.5 lg:w-3 lg:h-3 rounded-full bg-orange-500"></div>
                            <span className="text-gray-600 text-[8px] sm:text-[10px] md:text-xs">0–59</span>
                        </span>
                        <span className="flex items-center gap-0.5 sm:gap-1">
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 md:w-2.5 md:h-2.5 lg:w-3 lg:h-3 rounded-full bg-amber-400"></div>
                            <span className="text-gray-600 text-[8px] sm:text-[10px] md:text-xs">60–79</span>
                        </span>
                        <span className="flex items-center gap-0.5 sm:gap-1">
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 md:w-2.5 md:h-2.5 lg:w-3 lg:h-3 rounded-full bg-green-500"></div>
                            <span className="text-gray-600 text-[8px] sm:text-[10px] md:text-xs">80–99</span>
                        </span>
                    </div>
                </div>

                <div className="sr-only">Score {vFinal} out of 100</div>
            </div>
        </div>
    )
}

export default ATSSpeedometer
