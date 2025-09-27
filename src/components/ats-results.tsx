'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { CheckCircle2, XCircle, AlertCircle, TrendingUp } from 'lucide-react'
import { ATSSpeedometer } from '@/components/ats-score-meter'
import React, { useState } from 'react'
import { Reveal } from '@/components/reveal'
import { ResumeSectionsPanel } from '@/components/resume-sections-panel'

interface ScoreBreakdownUI {
    keywordMatches: number
    sectionCompleteness: number
    formatCompliance: number
    contactInfo: number
    experienceRelevance: number
    totalScore?: number
    repetitionPenalty?: number
}

interface ATSResultData {
    score: number
    breakdown: ScoreBreakdownUI
    suggestions: string[]
    missingKeywords: string[]
    foundKeywords: string[]
    sections?: Record<string, unknown>
}

interface ATSResultsProps {
    results: ATSResultData
}

export function ATSResults({ results }: ATSResultsProps) {
    const [showAllFound, setShowAllFound] = useState(false)
    const [showAllMissing, setShowAllMissing] = useState(false)
    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600'
        if (score >= 60) return 'text-yellow-600'
        return 'text-red-600'
    }

    const getScoreIcon = (score: number) => {
        if (score >= 80) return <CheckCircle2 className="h-5 w-5 text-green-600" />
        if (score >= 60) return <AlertCircle className="h-5 w-5 text-yellow-600" />
        return <XCircle className="h-5 w-5 text-red-600" />
    }

    return (
        <div className="space-y-2 sm:space-y-3 md:space-y-4 lg:space-y-6 xl:space-y-8 px-1 sm:px-2 md:px-3 lg:px-0 max-w-7xl mx-auto">
            {/* Overall Score (Speedometer) */}
            <Reveal>
                <Card>
                    <CardHeader className="text-center pb-1 sm:pb-2 px-2 sm:px-3 md:px-4 lg:px-6">
                        <div className="flex items-center justify-center mb-1 sm:mb-2">
                            {getScoreIcon(results.score)}
                        </div>
                        <CardTitle className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold tracking-tight">ATS Compatibility Score</CardTitle>
                        <CardDescription className="text-[10px] sm:text-xs md:text-sm">Visual gauge of overall optimization</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0 px-2 sm:px-3 md:px-4 lg:px-6">
                        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 sm:gap-4 md:gap-6 lg:gap-8">
                            <div className="flex-shrink-0 w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg mx-auto">
                                <ATSSpeedometer value={results.score} />
                            </div>
                            <div className="flex-1 space-y-2 sm:space-y-3 md:space-y-4">
                                <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-3 text-sm">
                                    <div className="p-1.5 sm:p-2 md:p-3 rounded-md bg-gray-50 flex flex-col">
                                        <span className="text-[10px] sm:text-xs text-gray-500">Keyword Match</span>
                                        <span className={`font-semibold text-xs sm:text-sm md:text-base ${getScoreColor(results.breakdown.keywordMatches)}`}>{results.breakdown.keywordMatches}%</span>
                                    </div>
                                    <div className="p-1.5 sm:p-2 md:p-3 rounded-md bg-gray-50 flex flex-col">
                                        <span className="text-[10px] sm:text-xs text-gray-500">Sections</span>
                                        <span className={`font-semibold text-xs sm:text-sm md:text-base ${getScoreColor(results.breakdown.sectionCompleteness)}`}>{results.breakdown.sectionCompleteness}%</span>
                                    </div>
                                    <div className="p-1.5 sm:p-2 md:p-3 rounded-md bg-gray-50 flex flex-col">
                                        <span className="text-[10px] sm:text-xs text-gray-500">Format</span>
                                        <span className={`font-semibold text-xs sm:text-sm md:text-base ${getScoreColor(results.breakdown.formatCompliance)}`}>{results.breakdown.formatCompliance}%</span>
                                    </div>
                                    <div className="p-1.5 sm:p-2 md:p-3 rounded-md bg-gray-50 flex flex-col">
                                        <span className="text-[10px] sm:text-xs text-gray-500">Experience</span>
                                        <span className={`font-semibold text-xs sm:text-sm md:text-base ${getScoreColor(results.breakdown.experienceRelevance)}`}>{results.breakdown.experienceRelevance}%</span>
                                    </div>
                                </div>
                                <div className="mt-1.5 sm:mt-2">
                                    <Progress value={results.score} className="h-1 sm:h-1.5 md:h-2 lg:h-3" />
                                </div>
                                <div className="mt-1.5 sm:mt-2">
                                    {results.score >= 80 && (
                                        <Badge variant="default" className="bg-green-100 text-green-800 w-full justify-center py-1 sm:py-1.5 md:py-2 text-[10px] sm:text-xs md:text-sm">
                                            Excellent – Highly ATS-friendly
                                        </Badge>
                                    )}
                                    {results.score >= 60 && results.score < 80 && (
                                        <Badge variant="default" className="bg-yellow-100 text-yellow-800 w-full justify-center py-1 sm:py-1.5 md:py-2 text-[10px] sm:text-xs md:text-sm">
                                            Good – Minor refinements needed
                                        </Badge>
                                    )}
                                    {results.score < 60 && (
                                        <Badge variant="default" className="bg-red-100 text-red-800 w-full justify-center py-1 sm:py-1.5 md:py-2 text-[10px] sm:text-xs md:text-sm">
                                            Needs Improvement – Optimize key sections
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </Reveal>

            {/* Score Breakdown */}
            <Reveal delay={80}>
                <Card className="mt-1 sm:mt-2">
                    <CardHeader className="px-2 sm:px-3 md:px-4 lg:px-6 py-2 sm:py-3 md:py-4">
                        <CardTitle className="flex items-center text-sm sm:text-base md:text-lg lg:text-xl">
                            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 mr-1 sm:mr-2" />
                            Score Breakdown
                        </CardTitle>
                        <CardDescription className="text-[10px] sm:text-xs md:text-sm">
                            Detailed analysis of your resume components
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-2 sm:px-3 md:px-4 lg:px-6">
                        <div className="space-y-2 sm:space-y-3 md:space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs sm:text-sm font-medium">Keyword Matching</span>
                                        <span className={`text-xs sm:text-sm font-semibold ${getScoreColor(results.breakdown.keywordMatches)}`}>
                                            {results.breakdown.keywordMatches}%
                                        </span>
                                    </div>
                                    <Progress value={results.breakdown.keywordMatches} className="h-1.5 sm:h-2" />
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs sm:text-sm font-medium">Section Completeness</span>
                                        <span className={`text-xs sm:text-sm font-semibold ${getScoreColor(results.breakdown.sectionCompleteness)}`}>
                                            {results.breakdown.sectionCompleteness}%
                                        </span>
                                    </div>
                                    <Progress value={results.breakdown.sectionCompleteness} className="h-1.5 sm:h-2" />
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs sm:text-sm font-medium">Format Compliance</span>
                                        <span className={`text-xs sm:text-sm font-semibold ${getScoreColor(results.breakdown.formatCompliance)}`}>
                                            {results.breakdown.formatCompliance}%
                                        </span>
                                    </div>
                                    <Progress value={results.breakdown.formatCompliance} className="h-1.5 sm:h-2" />
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs sm:text-sm font-medium">Contact Information</span>
                                        <span className={`text-xs sm:text-sm font-semibold ${getScoreColor(results.breakdown.contactInfo)}`}>
                                            {results.breakdown.contactInfo}%
                                        </span>
                                    </div>
                                    <Progress value={results.breakdown.contactInfo} className="h-1.5 sm:h-2" />
                                </div>

                                <div className="sm:col-span-2 lg:col-span-1">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs sm:text-sm font-medium">Experience Relevance</span>
                                        <span className={`text-xs sm:text-sm font-semibold ${getScoreColor(results.breakdown.experienceRelevance)}`}>
                                            {results.breakdown.experienceRelevance}%
                                        </span>
                                    </div>
                                    <Progress value={results.breakdown.experienceRelevance} className="h-1.5 sm:h-2" />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </Reveal>

            {/* Keywords Analysis */}
            <Reveal delay={120}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3 md:gap-4 lg:gap-6">
                    <Card>
                        <CardHeader className="px-2 sm:px-3 md:px-4 lg:px-6 py-2 sm:py-3 md:py-4">
                            <CardTitle className="text-green-700 text-sm sm:text-base md:text-lg">Found Keywords</CardTitle>
                            <CardDescription className="text-[10px] sm:text-xs md:text-sm">
                                Keywords from job description found in your resume ({results.foundKeywords.length})
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-2 sm:px-3 md:px-4 lg:px-6">
                            {results.foundKeywords.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                    {(showAllFound ? results.foundKeywords : results.foundKeywords.slice(0, 15)).map((keyword, index) => (
                                        <Badge key={index} variant="secondary" className="bg-green-100 text-green-800 text-xs sm:text-sm px-2 py-1">
                                            {keyword}
                                        </Badge>
                                    ))}
                                    {results.foundKeywords.length > 15 && (
                                        <button
                                            type="button"
                                            onClick={() => setShowAllFound(v => !v)}
                                            className="text-[10px] sm:text-xs lg:text-sm px-1.5 sm:px-2 lg:px-3 py-0.5 sm:py-1 lg:py-1.5 rounded border border-gray-300 hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            aria-expanded={showAllFound}
                                            aria-label={showAllFound ? 'Show fewer found keywords' : 'Show all found keywords'}
                                        >
                                            {showAllFound ? 'Show less' : `+${results.foundKeywords.length - 15} more`}
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-xs sm:text-sm">No matching keywords found</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="px-2 sm:px-3 md:px-4 lg:px-6 py-2 sm:py-3 md:py-4">
                            <CardTitle className="text-red-700 text-sm sm:text-base md:text-lg">Missing Keywords</CardTitle>
                            <CardDescription className="text-[10px] sm:text-xs md:text-sm">
                                Important keywords to consider adding ({results.missingKeywords.length})
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-2 sm:px-3 md:px-4 lg:px-6">
                            {results.missingKeywords.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                    {(showAllMissing ? results.missingKeywords : results.missingKeywords.slice(0, 15)).map((keyword, index) => (
                                        <Badge key={index} variant="outline" className="border-red-200 text-red-700 text-xs sm:text-sm px-2 py-1">
                                            {keyword}
                                        </Badge>
                                    ))}
                                    {results.missingKeywords.length > 15 && (
                                        <button
                                            type="button"
                                            onClick={() => setShowAllMissing(v => !v)}
                                            className="text-[10px] sm:text-xs lg:text-sm px-1.5 sm:px-2 lg:px-3 py-0.5 sm:py-1 lg:py-1.5 rounded border border-gray-300 hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            aria-expanded={showAllMissing}
                                            aria-label={showAllMissing ? 'Show fewer missing keywords' : 'Show all missing keywords'}
                                        >
                                            {showAllMissing ? 'Show less' : `+${results.missingKeywords.length - 15} more`}
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-xs sm:text-sm">All keywords found!</p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </Reveal>

            {results.sections && (
                <Reveal delay={160}>
                    <Card>
                        <CardHeader className="px-2 sm:px-3 md:px-4 lg:px-6 py-2 sm:py-3 md:py-4">
                            <CardTitle className="text-sm sm:text-base md:text-lg lg:text-xl">Parsed Resume Sections</CardTitle>
                            <CardDescription className="text-[10px] sm:text-xs md:text-sm">Auto-detected structural content</CardDescription>
                        </CardHeader>
                        <CardContent className="px-2 sm:px-3 md:px-4 lg:px-6">
                            <ResumeSectionsPanel sections={results.sections} />
                        </CardContent>
                    </Card>
                </Reveal>
            )}

            {/* Suggestions */}
            <Reveal delay={200}>
                <Card className="mt-1 sm:mt-2">
                    <CardHeader className="px-2 sm:px-3 md:px-4 lg:px-6 py-2 sm:py-3 md:py-4">
                        <CardTitle className="text-sm sm:text-base md:text-lg lg:text-xl">Improvement Suggestions</CardTitle>
                        <CardDescription className="text-[10px] sm:text-xs md:text-sm">
                            Recommendations to boost your ATS score
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-2 sm:px-3 md:px-4 lg:px-6">
                        {results.suggestions.length > 0 ? (
                            <div className="space-y-2 sm:space-y-3 md:space-y-4">
                                {results.suggestions.map((suggestion, index) => (
                                    <div key={index} className="flex items-start gap-1.5 sm:gap-2 md:gap-3">
                                        <div className="flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 bg-blue-100 rounded-full flex items-center justify-center mt-0.5">
                                            <span className="text-[8px] sm:text-[10px] md:text-xs lg:text-sm font-semibold text-blue-600">{index + 1}</span>
                                        </div>
                                        <p className="text-[10px] sm:text-xs md:text-sm lg:text-base text-gray-700 flex-1 leading-relaxed">{suggestion}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-green-600 text-[10px] sm:text-xs md:text-sm lg:text-base">Great job! Your resume looks ATS-compatible.</p>
                        )}
                    </CardContent>
                </Card>
            </Reveal>
        </div>
    )
}