import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const resumes = await prisma.resume.findMany({
            where: {
                userId: session.user.id
            },
            select: {
                id: true,
                fileName: true,
                atsScore: true,
                createdAt: true,
                updatedAt: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        return NextResponse.json({ resumes })
    } catch (error) {
        console.error('Error fetching resumes:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const resumeId = searchParams.get('id')

        if (!resumeId) {
            return NextResponse.json(
                { error: 'Resume ID is required' },
                { status: 400 }
            )
        }

        // Verify the resume belongs to the user
        const resume = await prisma.resume.findFirst({
            where: {
                id: resumeId,
                userId: session.user.id
            }
        })

        if (!resume) {
            return NextResponse.json(
                { error: 'Resume not found' },
                { status: 404 }
            )
        }

        await prisma.resume.delete({
            where: {
                id: resumeId
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting resume:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}