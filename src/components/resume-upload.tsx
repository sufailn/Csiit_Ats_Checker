'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Upload, File, X, CheckCircle } from 'lucide-react'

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

interface ResumeUploadProps {
    onUploadComplete: (result: AnalysisResult) => void
    jobDescription: string
}

export function ResumeUpload({ onUploadComplete, jobDescription }: ResumeUploadProps) {
    const [uploading, setUploading] = useState(false)
    const [uploadedFile, setUploadedFile] = useState<File | null>(null)
    const [error, setError] = useState<string>('')

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            setUploadedFile(acceptedFiles[0])
            setError('')
        }
    }, [])

    const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'application/msword': ['.doc'],
            'text/plain': ['.txt']
        },
        maxFiles: 1,
        maxSize: 5 * 1024 * 1024, // 5MB
    })

    const handleUpload = async () => {
        if (!uploadedFile) return
        if (!jobDescription.trim()) {
            setError('Please enter a job description before uploading your resume.')
            return
        }

        setUploading(true)
        setError('')

        try {
            const formData = new FormData()
            formData.append('resume', uploadedFile)
            formData.append('jobDescription', jobDescription)

            const response = await fetch('/api/resume/analyze', {
                method: 'POST',
                body: formData,
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.error || 'Upload failed')
            }

            onUploadComplete(result)
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'An error occurred during upload'
            setError(errorMessage)
        } finally {
            setUploading(false)
        }
    }

    const removeFile = () => {
        setUploadedFile(null)
        setError('')
    }

    return (
        <Card className="w-full max-w-full overflow-hidden">
            <CardContent className="p-3 sm:p-4 lg:p-6">
                <div className="space-y-4">
                    {!uploadedFile ? (
                        <div
                            {...getRootProps()}
                            className={`border-2 border-dashed rounded-lg p-4 sm:p-6 lg:p-8 text-center cursor-pointer transition-colors overflow-hidden ${isDragActive
                                ? 'border-blue-400 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                                }`}
                        >
                            <input {...getInputProps()} />
                            <Upload className="mx-auto h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 text-gray-400" />
                            <div className="mt-2 sm:mt-3 lg:mt-4">
                                <p className="text-sm sm:text-base lg:text-lg font-medium text-gray-900 truncate">
                                    {isDragActive
                                        ? 'Drop your resume here...'
                                        : 'Drag & drop your resume here'}
                                </p>
                                <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
                                    or click to select a file
                                </p>
                                <p className="text-[10px] sm:text-xs text-gray-400 mt-1 sm:mt-2">
                                    Supports PDF, DOC, DOCX, TXT (max 5MB)
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="border rounded-lg p-3 sm:p-4 bg-green-50 border-green-200">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center min-w-0 flex-1">
                                    <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 mr-2 flex-shrink-0" />
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-green-800 text-sm sm:text-base truncate">{uploadedFile.name}</p>
                                        <p className="text-xs sm:text-sm text-green-600">
                                            {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={removeFile}
                                    className="text-red-500 hover:text-red-700 flex-shrink-0 p-1 sm:p-2"
                                >
                                    <X className="h-3 w-3 sm:h-4 sm:w-4" />
                                </Button>
                            </div>
                        </div>
                    )}

                    {fileRejections.length > 0 && (
                        <div className="text-red-500 text-xs sm:text-sm p-2 sm:p-3 bg-red-50 rounded-lg border border-red-200">
                            <p>File rejected: {fileRejections[0].errors[0].message}</p>
                        </div>
                    )}

                    {error && (
                        <div className="text-red-500 text-xs sm:text-sm bg-red-50 border border-red-200 rounded-lg p-2 sm:p-3">
                            {error}
                        </div>
                    )}

                    {uploadedFile && (
                        <Button
                            onClick={handleUpload}
                            disabled={uploading}
                            className="w-full text-sm sm:text-base py-2 sm:py-3"
                        >
                            {uploading ? (
                                <>
                                    <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-white mr-2"></div>
                                    Analyzing Resume...
                                </>
                            ) : (
                                <>
                                    <File className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                                    Analyze Resume
                                </>
                            )}
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}