import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface SearchResumeData {
    atsScore: number | null
    createdAt: Date
}

interface SearchUserData {
    id: string
    email: string
    name: string | null
    createdAt: Date
    resumes: SearchResumeData[]
    _count: {
        resumes: number
    }
}

export async function GET(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const query = searchParams.get('q')
        const limit = parseInt(searchParams.get('limit') || '50')

        let whereClause = {}

        if (query) {
            whereClause = {
                OR: [
                    { email: { contains: query, mode: 'insensitive' } },
                    { name: { contains: query, mode: 'insensitive' } }
                ]
            }
        }

        const users = await prisma.user.findMany({
            where: whereClause,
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
                        atsScore: true,
                        createdAt: true
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: limit
        })

        const usersWithStats = users.map((user: SearchUserData) => {
            const scores = user.resumes
                .map((r: SearchResumeData) => r.atsScore)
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
                avgScore,
                lastActivity: user.resumes.length > 0 ? user.resumes[0].createdAt : user.createdAt
            }
        })

        return NextResponse.json({ users: usersWithStats, total: users.length })
    } catch (error) {
        console.error('Error searching users:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}