'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    FileText,
    ArrowLeft,
    Calendar,
    User,
    Mail,
    BarChart3,
    Eye,
    Download,
    Clock
} from 'lucide-react'

interface Resume {
    id: string
    fileName: string
    originalText: string
    jobDescription: string | null
    atsScore: number | null
    suggestions: string[]
    breakdown: {
        keywordMatches: number
        sectionCompleteness: number
        formatCompliance: number
        contactInfo: number
        experienceRelevance: number
        totalScore: number
    }
    createdAt: string
    updatedAt: string
}

interface UserDetails {
    id: string
    email: string
    name: string | null
    createdAt: string
    resumes: Resume[]
}

export default function UserDetailPage({ params }: { params: Promise<{ userId: string }> }) {
    const { data: session, status } = useSession()
    const router = useRouter()
    const [user, setUser] = useState<UserDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [selectedResume, setSelectedResume] = useState<Resume | null>(null)
    const [showModal, setShowModal] = useState(false)
    const [userId, setUserId] = useState<string | null>(null)

    // Resolve the params Promise
    useEffect(() => {
        params.then((resolvedParams) => {
            setUserId(resolvedParams.userId)
        })
    }, [params])

    const fetchUserDetails = useCallback(async (userIdParam: string) => {
        try {
            setLoading(true)
            const response = await fetch(`/api/admin/users/${userIdParam}`)
            if (response.ok) {
                const data = await response.json()
                setUser(data.user)
            } else {
                console.error('Failed to fetch user details')
                router.push('/admin')
            }
        } catch (error) {
            console.error('Error fetching user details:', error)
            router.push('/admin')
        } finally {
            setLoading(false)
        }
    }, [router])

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login')
        } else if (session?.user?.role !== 'ADMIN') {
            router.push('/dashboard')
        } else if (userId) {
            fetchUserDetails(userId)
        }
    }, [status, session, router, userId, fetchUserDetails])

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const getScoreBadge = (score: number | null) => {
        if (!score) return <Badge variant="secondary">No Score</Badge>

        if (score >= 80) return <Badge className="bg-green-600">Excellent ({score}%)</Badge>
        if (score >= 60) return <Badge className="bg-yellow-600">Good ({score}%)</Badge>
        return <Badge className="bg-red-600">Needs Work ({score}%)</Badge>
    }

    const downloadResume = (resume: Resume) => {
        const blob = new Blob([resume.originalText], { type: 'text/plain' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${resume.fileName}-${resume.id}.txt`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
    }

    if (status === 'loading' || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    if (!session || session.user.role !== 'ADMIN' || !user) {
        return null
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navigation */}
            <nav className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <FileText className="h-8 w-8 text-blue-600 mr-2" />
                            <span className="text-xl font-bold text-gray-900">ATS Checker - Admin</span>
                        </div>
                        <Button variant="ghost" onClick={() => router.push('/admin')} className="flex items-center">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Admin
                        </Button>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* User Information Header */}
                <div className="mb-8">
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex items-center space-x-4">
                                <div className="bg-blue-100 p-3 rounded-full">
                                    <User className="h-8 w-8 text-blue-600" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900">
                                        {user.name || 'Unnamed User'}
                                    </h1>
                                    <div className="flex items-center text-gray-600 mt-1">
                                        <Mail className="h-4 w-4 mr-2" />
                                        {user.email}
                                    </div>
                                    <div className="flex items-center text-gray-500 mt-1">
                                        <Calendar className="h-4 w-4 mr-2" />
                                        Joined {formatDate(user.createdAt)}
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-sm text-gray-500">Total Resumes</div>
                                <div className="text-2xl font-bold text-gray-900">{user.resumes.length}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Resumes Section */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold text-gray-900">Uploaded Resumes</h2>
                        <Badge variant="outline" className="text-lg px-3 py-1">
                            {user.resumes.length} Resume{user.resumes.length !== 1 ? 's' : ''}
                        </Badge>
                    </div>

                    {user.resumes.length === 0 ? (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                <p className="text-gray-500">This user hasn&apos;t uploaded any resumes yet.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-6">
                            {user.resumes.map((resume) => (
                                <Card key={resume.id} className="hover:shadow-lg transition-all duration-200 border-0 shadow-md">
                                    <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 pb-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                                    <FileText className="h-6 w-6 text-blue-600" />
                                                </div>
                                                <div>
                                                    <CardTitle className="text-lg font-semibold text-gray-900">{resume.fileName}</CardTitle>
                                                    <CardDescription className="flex items-center mt-1 text-gray-600">
                                                        <Clock className="h-4 w-4 mr-2" />
                                                        Uploaded {formatDate(resume.createdAt)}
                                                    </CardDescription>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end space-y-2">
                                                {getScoreBadge(resume.atsScore)}
                                                <div className="text-xs text-gray-500">
                                                    {resume.suggestions && Array.isArray(resume.suggestions) ?
                                                        `${resume.suggestions.length} suggestions` : 'Not analyzed'}
                                                </div>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-4">
                                        <div className="space-y-6">
                                            {/* Enhanced ATS Score Visualization */}
                                            {resume.atsScore !== null && (
                                                <div className="bg-gray-50 p-4 rounded-lg">
                                                    <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                                                        <BarChart3 className="h-4 w-4 mr-2 text-blue-600" />
                                                        ATS Performance Analysis
                                                    </h4>
                                                    <div className="flex items-center space-x-4">
                                                        <div className="flex-1">
                                                            <div className="flex justify-between text-sm text-gray-600 mb-2">
                                                                <span>Score</span>
                                                                <span>{resume.atsScore}%</span>
                                                            </div>
                                                            <div className="w-full bg-gray-200 rounded-full h-3">
                                                                <div
                                                                    className={`h-3 rounded-full transition-all duration-500 ${resume.atsScore >= 80 ? 'bg-gradient-to-r from-green-400 to-green-600' :
                                                                        resume.atsScore >= 60 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                                                                            'bg-gradient-to-r from-red-400 to-red-600'
                                                                        }`}
                                                                    style={{ width: `${Math.min(resume.atsScore, 100)}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                        <div className="text-center">
                                                            <div className={`text-2xl font-bold ${resume.atsScore >= 80 ? 'text-green-600' :
                                                                resume.atsScore >= 60 ? 'text-yellow-600' : 'text-red-600'
                                                                }`}>
                                                                {resume.atsScore}%
                                                            </div>
                                                            <div className="text-xs text-gray-500">ATS Match</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Job Description Section */}
                                            {resume.jobDescription && (
                                                <div>
                                                    <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                                                        <FileText className="h-4 w-4 mr-2 text-purple-600" />
                                                        Target Job Description
                                                    </h4>
                                                    <div className="text-sm text-gray-700 bg-purple-50 border border-purple-200 p-4 rounded-lg">
                                                        <p className="line-clamp-3">
                                                            {resume.jobDescription.substring(0, 200)}
                                                            {resume.jobDescription.length > 200 && '...'}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Enhanced Score Breakdown */}
                                            {resume.breakdown && (
                                                <div>
                                                    <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                                                        <BarChart3 className="h-4 w-4 mr-2 text-green-600" />
                                                        Detailed Score Breakdown
                                                    </h4>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                        {Object.entries(resume.breakdown).map(([key, value]: [string, number]) => (
                                                            <div key={key} className="bg-white border border-gray-200 p-3 rounded-lg text-center hover:shadow-md transition-shadow">
                                                                <div className="text-xs text-gray-500 capitalize mb-1">
                                                                    {key.replace(/([A-Z])/g, ' $1').trim()}
                                                                </div>
                                                                <div className={`text-lg font-bold ${value >= 80 ? 'text-green-600' :
                                                                    value >= 60 ? 'text-yellow-600' : 'text-red-600'
                                                                    }`}>
                                                                    {value}%
                                                                </div>
                                                                <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
                                                                    <div
                                                                        className={`h-1 rounded-full ${value >= 80 ? 'bg-green-500' :
                                                                            value >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                                                            }`}
                                                                        style={{ width: `${Math.min(value, 100)}%` }}
                                                                    ></div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Action Buttons */}
                                            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                                                <div className="flex items-center space-x-3">
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSelectedResume(resume)
                                                            setShowModal(true)
                                                        }}
                                                        className="bg-blue-600 hover:bg-blue-700"
                                                    >
                                                        <Eye className="h-4 w-4 mr-2" />
                                                        View Full Resume
                                                    </Button>

                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => downloadResume(resume)}
                                                        className="hover:bg-gray-50"
                                                    >
                                                        <Download className="h-4 w-4 mr-2" />
                                                        Download
                                                    </Button>
                                                </div>

                                                {resume.suggestions && Array.isArray(resume.suggestions) && resume.suggestions.length > 0 && (
                                                    <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
                                                        {resume.suggestions.length} Improvement Tips
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Simple Modal for Resume Viewing */}
            {showModal && selectedResume && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-semibold">{selectedResume.fileName} - Full Content</h2>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowModal(false)}
                                >
                                    ×
                                </Button>
                            </div>
                        </div>
                        <div className="p-6 space-y-6">
                            <div>
                                <h4 className="font-medium mb-3 text-gray-900">Resume Text:</h4>
                                <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-4 rounded-md border max-h-96 overflow-y-auto font-mono">
                                    {selectedResume.originalText}
                                </pre>
                            </div>
                            {selectedResume.suggestions && selectedResume.suggestions.length > 0 && (
                                <div>
                                    <h4 className="font-medium mb-3 text-gray-900">ATS Suggestions:</h4>
                                    <ul className="list-disc list-inside space-y-2 text-sm bg-blue-50 p-4 rounded-md">
                                        {selectedResume.suggestions.map((suggestion: string, index: number) => (
                                            <li key={index} className="text-gray-700">{suggestion}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}