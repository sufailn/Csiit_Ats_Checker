import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface UserResumeData {
    atsScore: number | null
}

interface UserWithResumes {
    id: string
    email: string
    name: string | null
    createdAt: Date
    resumes: UserResumeData[]
    _count: {
        resumes: number
    }
}

export async function GET() {
    try {
        const session = await auth()
        if (!session?.user?.id || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const users = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
                _count: {
                    select: {
                        resumes: true
                    }
                },
                resumes: {
                    select: {
                        atsScore: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        // Calculate average score for each user
        const usersWithStats = users.map((user: UserWithResumes) => {
            const scores = user.resumes
                .map((r: UserResumeData) => r.atsScore)
                .filter((score: number | null): score is number => score !== null)

            const avgScore = scores.length > 0
                ? Math.round(scores.reduce((sum: number, score: number) => sum + score, 0) / scores.length)
                : 0

            return {
                id: user.id,
                email: user.email,
                name: user.name,
                createdAt: user.createdAt,
                resumeCount: user._count.resumes,
                avgScore
            }
        })

        return NextResponse.json({ users: usersWithStats })
    } catch (error) {
        console.error('Error fetching users:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}