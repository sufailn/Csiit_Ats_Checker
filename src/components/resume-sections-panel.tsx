"use client"
import React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Reveal } from './reveal'
import type { SegmentedResume } from '@/lib/resume-segmentation'

interface ResumeSectionsPanelProps {
    sections: Partial<SegmentedResume>
}

const ORDER: Array<{ key: string; label: string; color: string }> = [
    { key: 'summary', label: 'Summary', color: 'bg-blue-600' },
    { key: 'experience', label: 'Experience', color: 'bg-emerald-600' },
    { key: 'projects', label: 'Projects', color: 'bg-purple-600' },
    { key: 'skills', label: 'Skills', color: 'bg-amber-600' },
    { key: 'education', label: 'Education', color: 'bg-indigo-600' },
    { key: 'certifications', label: 'Certifications', color: 'bg-pink-600' }
]

export const ResumeSectionsPanel: React.FC<ResumeSectionsPanelProps> = ({ sections }) => {
    if (!sections) return null

    // Provide a typed accessor map to avoid string indexing issues
    const map: Record<string, string | string[] | undefined> = {
        summary: sections.summary,
        experience: sections.experience,
        education: sections.education,
        skills: sections.skills,
        projects: sections.projects,
        certifications: sections.certifications
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
            {ORDER.map((sect, idx) => {
                const data = map[sect.key]
                if (!data || (Array.isArray(data) && data.length === 0)) return null
                const content = Array.isArray(data) ? data.slice(0, 6) : [data]
                return (
                    <Reveal key={sect.key} delay={100 + idx * 80} mode="slide-up">
                        <Card className="h-full flex flex-col border border-gray-200/70 shadow-sm hover:shadow-md transition-shadow">
                            <CardHeader className="pb-2 px-3 sm:px-4">
                                <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${sect.color} shadow`} />
                                    <CardTitle className="text-sm sm:text-base font-semibold tracking-tight">{sect.label}</CardTitle>
                                    {Array.isArray(data) && <Badge variant="outline" className="ml-auto text-[9px] sm:text-[10px]">{data.length}</Badge>}
                                </div>
                                <CardDescription className="text-[10px] sm:text-xs mt-1">
                                    {sect.key === 'skills' ? 'Detected skill tokens' : sect.label === 'Summary' ? 'Profile introduction' : 'Extracted content'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="pt-1 px-3 sm:px-4 flex-1">
                                <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed max-h-48 overflow-auto pr-1">
                                    {content.map((line: string, i: number) => (
                                        <li key={i} className="relative pl-3">
                                            <span className="absolute left-0 top-1.5 w-1 h-1 rounded-full bg-gray-400/70" />
                                            {line}
                                        </li>
                                    ))}
                                    {Array.isArray(data) && data.length > content.length && (
                                        <li className="text-[10px] sm:text-xs italic text-gray-500">…{data.length - content.length} more</li>
                                    )}
                                </ul>
                            </CardContent>
                        </Card>
                    </Reveal>
                )
            })}
        </div>
    )
}

export default ResumeSectionsPanel
