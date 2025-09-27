'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ResumeUpload } from '@/components/resume-upload'
import { ATSResults } from '@/components/ats-results'
import {
    Upload,
    FileText,
    History,
    LogOut,
    Sparkles,
    Briefcase,
    Info,
    BarChart3,
    TrendingUp,
    Target,
    Clock,
    Lightbulb,
    Layout,
    Download
} from 'lucide-react'

interface AnalysisResult {
    score: number
    breakdown: {
        keywordMatches: number
        sectionCompleteness: number
        formatCompliance: number
        contactInfo: number
        experienceRelevance: number
        totalScore: number
    }
    suggestions: string[]
    missingKeywords: string[]
    foundKeywords: string[]
}

interface ResumeData {
    id: string
    fileName: string
    atsScore: number | null
    createdAt: string
    updatedAt: string
}

export default function Dashboard() {
    const { data: session, status } = useSession()
    const router = useRouter()
    const [jobDescription, setJobDescription] = useState('')
    const [analysisResults, setAnalysisResults] = useState<AnalysisResult | null>(null)
    const [recentResumes, setRecentResumes] = useState<ResumeData[]>([])

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login')
        } else if (session?.user) {
            fetchRecentResumes()
        }
    }, [status, session, router])

    const fetchRecentResumes = async () => {
        try {
            const response = await fetch('/api/resume')
            if (response.ok) {
                const data = await response.json()
                setRecentResumes(data.resumes)
            }
        } catch (error) {
            console.error('Error fetching resumes:', error)
        }
    }

    const handleAnalysisComplete = (results: AnalysisResult) => {
        setAnalysisResults(results)
        fetchRecentResumes() // Refresh the history
    }

    const clearResults = () => {
        setAnalysisResults(null)
        setJobDescription('')
    }

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    if (!session) {
        return null
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 overflow-x-hidden">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-white/20 sticky top-0 z-40 w-full overflow-hidden">
                <div className="container mx-auto px-2 sm:px-3 md:px-4 lg:px-6 py-2 sm:py-3 md:py-4 max-w-full">
                    <div className="flex justify-between items-center w-full">
                        <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h1 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent truncate">
                                    ATS Checker
                                </h1>
                                <p className="text-[10px] sm:text-xs md:text-sm text-gray-600 truncate">CSIITT Technology • Welcome back, {session?.user?.name}</p>
                            </div>
                        </div>
                        <div className="flex items-center ml-2 sm:ml-4 flex-shrink-0">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => signOut()}
                                className="flex items-center gap-1 sm:gap-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-[10px] sm:text-xs md:text-sm px-2 sm:px-3 py-1 sm:py-2 h-auto min-w-0 whitespace-nowrap"
                            >
                                <LogOut className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                <span className="hidden sm:inline">Sign Out</span>
                                <span className="sm:hidden">Out</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-2 sm:px-3 md:px-4 lg:px-6 py-3 sm:py-4 md:py-6 lg:py-8 overflow-hidden">
                {/* Welcome Section */}
                <div className="text-center mb-4 sm:mb-6 md:mb-8 lg:mb-10">
                    <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2 sm:mb-3 md:mb-4">
                        Welcome back, {session.user.name || 'User'}!
                    </h2>
                    <p className="text-xs sm:text-sm md:text-base lg:text-lg text-gray-600 max-w-2xl mx-auto px-2">
                        Upload your resume and get instant ATS compatibility analysis with personalized recommendations
                    </p>
                    <p className="text-xs sm:text-sm text-gray-500 mt-2">
                        Powered by <span className="font-semibold text-blue-600">CSIITT Technology</span>
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8 md:mb-10">
                    <Card className="bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80 transition-all duration-300">
                        <CardContent className="p-3 sm:p-4 md:p-6 text-center">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3">
                                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            </div>
                            <div className="text-xl sm:text-2xl font-bold text-gray-800">{recentResumes.length}</div>
                            <div className="text-xs sm:text-sm text-gray-600">Resumes Analyzed</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80 transition-all duration-300">
                        <CardContent className="p-3 sm:p-4 md:p-6 text-center">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3">
                                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            </div>
                            <div className="text-xl sm:text-2xl font-bold text-gray-800">
                                {recentResumes.length > 0
                                    ? Math.round(recentResumes.reduce((acc, resume) => acc + (resume.atsScore || 0), 0) / recentResumes.length)
                                    : 0}%
                            </div>
                            <div className="text-xs sm:text-sm text-gray-600">Average Score</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80 transition-all duration-300">
                        <CardContent className="p-3 sm:p-4 md:p-6 text-center">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3">
                                <Target className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            </div>
                            <div className="text-xl sm:text-2xl font-bold text-gray-800">
                                {recentResumes.filter(resume => (resume.atsScore || 0) >= 80).length}
                            </div>
                            <div className="text-xs sm:text-sm text-gray-600">High Scores</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80 transition-all duration-300">
                        <CardContent className="p-3 sm:p-4 md:p-6 text-center">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3">
                                <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            </div>
                            <div className="text-xl sm:text-2xl font-bold text-gray-800">
                                {recentResumes.filter(resume => {
                                    const resumeDate = new Date(resume.createdAt)
                                    const weekAgo = new Date()
                                    weekAgo.setDate(weekAgo.getDate() - 7)
                                    return resumeDate >= weekAgo
                                }).length}
                            </div>
                            <div className="text-xs sm:text-sm text-gray-600">This Week</div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 lg:gap-8">
                    <div className="lg:col-span-2 space-y-3 sm:space-y-4 md:space-y-6 lg:space-y-8 min-w-0">
                        {!analysisResults ? (
                            <>
                                {/* Job Description Input */}
                                <Card className="bg-white/60 backdrop-blur-sm border-white/20 shadow-xl">
                                    <CardHeader className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6">
                                        <div className="flex items-center gap-2 sm:gap-3">
                                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                                <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <CardTitle className="text-base sm:text-lg lg:text-xl truncate">Job Description</CardTitle>
                                                <CardDescription className="text-xs sm:text-sm truncate">
                                                    Paste the job description for personalized analysis
                                                </CardDescription>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="px-3 sm:px-4 lg:px-6">
                                        <div className="space-y-2 sm:space-y-3">
                                            <Label htmlFor="jobDescription" className="text-xs sm:text-sm font-medium">
                                                Job Description *
                                            </Label>
                                            <Textarea
                                                id="jobDescription"
                                                placeholder="Paste the complete job description here including requirements, responsibilities, and qualifications..."
                                                value={jobDescription}
                                                onChange={(e) => setJobDescription(e.target.value)}
                                                rows={4}
                                                className="bg-white/70 backdrop-blur-sm border-white/30 focus:bg-white focus:border-blue-300 transition-all duration-300 resize-none text-sm"
                                                required
                                            />
                                            <p className="text-[10px] sm:text-xs text-gray-500 flex items-center gap-1">
                                                <Info className="w-3 h-3 flex-shrink-0" />
                                                Include all relevant keywords and requirements for best results
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Resume Upload */}
                                <Card className="bg-white/60 backdrop-blur-sm border-white/20 shadow-xl">
                                    <CardHeader className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6">
                                        <div className="flex items-center gap-2 sm:gap-3">
                                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                                <Upload className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <CardTitle className="text-base sm:text-lg lg:text-xl truncate">Upload Your Resume</CardTitle>
                                                <CardDescription className="text-xs sm:text-sm truncate">
                                                    Support for PDF, DOC, and DOCX formats
                                                </CardDescription>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="px-2 sm:px-3 md:px-4 lg:px-6">
                                        <div className="bg-gradient-to-r from-blue-50/50 to-purple-50/50 rounded-lg p-1 w-full max-w-full overflow-hidden">
                                            <ResumeUpload
                                                onUploadComplete={handleAnalysisComplete}
                                                jobDescription={jobDescription}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </>
                        ) : (
                            <>
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-3">
                                    <div className="flex items-center gap-2 sm:gap-3">
                                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                                            <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                                        </div>
                                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Analysis Results</h2>
                                    </div>
                                    <Button
                                        onClick={clearResults}
                                        variant="outline"
                                        size="sm"
                                        className="bg-white/50 backdrop-blur-sm border-white/30 hover:bg-white/70 text-sm"
                                    >
                                        Analyze Another Resume
                                    </Button>
                                </div>
                                <div className="bg-white/40 backdrop-blur-sm rounded-xl p-3 sm:p-4 lg:p-6 border border-white/20">
                                    <ATSResults results={analysisResults} />
                                </div>
                            </>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-4 sm:space-y-6 min-w-0">
                        {/* Recent Analyses */}
                        <Card className="bg-white/60 backdrop-blur-sm border-white/20 shadow-xl">
                            <CardHeader className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                                        <History className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                                    </div>
                                    <div className="min-w-0">
                                        <CardTitle className="text-sm sm:text-base lg:text-lg truncate">Recent Analyses</CardTitle>
                                        <CardDescription className="text-xs sm:text-sm truncate">Your recent resume scans</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="px-3 sm:px-4 lg:px-6">
                                {recentResumes.length > 0 ? (
                                    <div className="space-y-2 sm:space-y-3">
                                        {recentResumes.slice(0, 5).map((resume: ResumeData) => (
                                            <div
                                                key={resume.id}
                                                className="flex items-center justify-between p-2 sm:p-3 lg:p-4 bg-white/50 backdrop-blur-sm rounded-lg lg:rounded-xl border border-white/20 hover:bg-white/70 transition-all duration-300"
                                            >
                                                <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                                                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-lg flex items-center justify-center flex-shrink-0">
                                                        <FileText className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                                                            {resume.fileName}
                                                        </p>
                                                        <p className="text-[10px] sm:text-xs text-gray-500 truncate">
                                                            {new Date(resume.createdAt).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                {resume.atsScore && (
                                                    <div className="ml-1 sm:ml-2 flex-shrink-0">
                                                        <div className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-[10px] sm:text-xs font-semibold ${resume.atsScore >= 80
                                                            ? 'bg-green-100 text-green-700 border border-green-200' :
                                                            resume.atsScore >= 60
                                                                ? 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                                                                : 'bg-red-100 text-red-700 border border-red-200'
                                                            }`}>
                                                            {resume.atsScore}%
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-4 sm:py-6 lg:py-8">
                                        <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-gray-100 rounded-lg lg:rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3">
                                            <FileText className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-gray-400" />
                                        </div>
                                        <p className="text-gray-500 text-xs sm:text-sm px-2">
                                            No analyses yet. Upload your first resume to get started!
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Tips Card */}
                        <Card className="bg-white/60 backdrop-blur-sm border-white/20 shadow-xl">
                            <CardHeader className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
                                        <Lightbulb className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                                    </div>
                                    <CardTitle className="text-sm sm:text-base lg:text-lg">Pro Tips</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="px-3 sm:px-4 lg:px-6">
                                <div className="space-y-2 sm:space-y-3 lg:space-y-4">
                                    {[
                                        { icon: Target, text: "Use keywords from job description naturally" },
                                        { icon: Layout, text: "Keep formatting simple and ATS-friendly" },
                                        { icon: TrendingUp, text: "Include quantifiable achievements" },
                                        { icon: FileText, text: 'Use standard headers like "Experience"' },
                                        { icon: Download, text: "Save resume as PDF for compatibility" },
                                    ].map((tip, index) => (
                                        <div key={index} className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 bg-white/30 backdrop-blur-sm rounded-lg border border-white/20">
                                            <div className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 bg-gradient-to-r from-blue-400 to-purple-400 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                                                <tip.icon className="w-2 h-2 sm:w-2.5 sm:h-2.5 lg:w-3 lg:h-3 text-white" />
                                            </div>
                                            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">{tip.text}</p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Stats Card */}
                        <Card className="bg-white/60 backdrop-blur-sm border-white/20 shadow-xl">
                            <CardHeader className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                                        <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                                    </div>
                                    <CardTitle className="text-sm sm:text-base lg:text-lg">Your Stats</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="px-3 sm:px-4 lg:px-6">
                                <div className="space-y-2 sm:space-y-3 lg:space-y-4">
                                    <div className="flex justify-between items-center p-2 sm:p-3 bg-white/30 backdrop-blur-sm rounded-lg border border-white/20">
                                        <span className="text-xs sm:text-sm text-gray-600 flex items-center gap-1 sm:gap-2">
                                            <FileText className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                            <span className="truncate">Total Analyses</span>
                                        </span>
                                        <span className="font-bold text-base sm:text-lg text-gray-800 flex-shrink-0">{recentResumes.length}</span>
                                    </div>
                                    {recentResumes.length > 0 && (
                                        <>
                                            <div className="flex justify-between items-center p-2 sm:p-3 bg-white/30 backdrop-blur-sm rounded-lg border border-white/20">
                                                <span className="text-xs sm:text-sm text-gray-600 flex items-center gap-1 sm:gap-2">
                                                    <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                                    <span className="truncate">Best Score</span>
                                                </span>
                                                <span className="font-bold text-base sm:text-lg bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent flex-shrink-0">
                                                    {Math.max(...recentResumes.map((r: ResumeData) => r.atsScore || 0))}%
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center p-2 sm:p-3 bg-white/30 backdrop-blur-sm rounded-lg border border-white/20">
                                                <span className="text-xs sm:text-sm text-gray-600 flex items-center gap-1 sm:gap-2">
                                                    <Target className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                                    <span className="truncate">Average Score</span>
                                                </span>
                                                <span className="font-bold text-base sm:text-lg text-gray-800 flex-shrink-0">
                                                    {Math.round(recentResumes.reduce((acc, resume) => acc + (resume.atsScore || 0), 0) / recentResumes.length)}%
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}