import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface UserDetailResume {
    id: string
    fileName: string
    originalText: string
    jobDescription: string | null
    atsScore: number | null
    suggestions: string | null
    breakdown: string | null
    createdAt: Date
    updatedAt: Date
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
    try {
        const session = await auth()
        if (!session?.user?.id || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { userId } = await params

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                resumes: {
                    orderBy: { createdAt: 'desc' },
                    select: {
                        id: true,
                        fileName: true,
                        originalText: true,
                        jobDescription: true,
                        atsScore: true,
                        suggestions: true,
                        breakdown: true,
                        createdAt: true,
                        updatedAt: true
                    }
                }
            }
        })

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        // Parse JSON strings for SQLite compatibility
        const processedUser = {
            ...user,
            resumes: user.resumes.map((resume: UserDetailResume) => ({
                ...resume,
                suggestions: resume.suggestions ? JSON.parse(resume.suggestions) : null,
                breakdown: resume.breakdown ? JSON.parse(resume.breakdown) : null
            }))
        }

        return NextResponse.json({ user: processedUser })
    } catch (error) {
        console.error('Error fetching user details:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}