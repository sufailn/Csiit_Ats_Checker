import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import ExcelJS from 'exceljs'

interface ResumeData {
    atsScore: number | null
    createdAt: Date
}

interface UserExportData {
    id: string
    email: string
    name: string | null
    createdAt: Date
    _count: {
        resumes: number
    }
    resumes: ResumeData[]
}

export async function GET() {
    try {
        const session = await auth()
        if (!session?.user?.id || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get all users with their resumes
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
                        atsScore: true,
                        createdAt: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        // Create Excel workbook
        const workbook = new ExcelJS.Workbook()
        workbook.creator = 'ATS Resume Checker'
        workbook.created = new Date()

        // Users overview sheet
        const usersSheet = workbook.addWorksheet('Users Overview')

        // Set up columns
        usersSheet.columns = [
            { header: 'User ID', key: 'id', width: 30 },
            { header: 'Email', key: 'email', width: 25 },
            { header: 'Name', key: 'name', width: 20 },
            { header: 'Registration Date', key: 'createdAt', width: 15 },
            { header: 'Total Resumes', key: 'resumeCount', width: 12 },
            { header: 'Average Score', key: 'avgScore', width: 12 },
            { header: 'Last Activity', key: 'lastActivity', width: 15 }
        ]

        // Add data to users sheet
        users.forEach((user: UserExportData) => {
            const scores = user.resumes
                .map((r: ResumeData) => r.atsScore)
                .filter((score: number | null): score is number => score !== null)

            const avgScore = scores.length > 0
                ? Math.round(scores.reduce((sum: number, score: number) => sum + score, 0) / scores.length)
                : 0

            const lastActivity = user.resumes.length > 0
                ? new Date(Math.max(...user.resumes.map((r: ResumeData) => new Date(r.createdAt).getTime())))
                : null

            usersSheet.addRow({
                id: user.id,
                email: user.email,
                name: user.name || 'N/A',
                createdAt: new Date(user.createdAt).toISOString().split('T')[0],
                resumeCount: user._count.resumes,
                avgScore: avgScore || 'N/A',
                lastActivity: lastActivity ? lastActivity.toISOString().split('T')[0] : 'N/A'
            })
        })

        // Style the headers
        const headerRow = usersSheet.getRow(1)
        headerRow.font = { bold: true }
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE6E6FA' }
        }

        // Auto-fit columns
        usersSheet.columns.forEach(column => {
            column.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            }
        })

        // Email list sheet for marketing
        const emailSheet = workbook.addWorksheet('Email List')
        emailSheet.columns = [
            { header: 'Email', key: 'email', width: 30 },
            { header: 'Name', key: 'name', width: 25 },
            { header: 'Registration Date', key: 'date', width: 15 }
        ]

        users.forEach((user: UserExportData) => {
            emailSheet.addRow({
                email: user.email,
                name: user.name || '',
                date: new Date(user.createdAt).toISOString().split('T')[0]
            })
        })

        // Style email sheet header
        const emailHeaderRow = emailSheet.getRow(1)
        emailHeaderRow.font = { bold: true }
        emailHeaderRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFCCFFCC' }
        }

        // Generate buffer
        const buffer = await workbook.xlsx.writeBuffer()

        // Return file
        const filename = `ats-users-export-${new Date().toISOString().split('T')[0]}.xlsx`

        return new NextResponse(buffer, {
            status: 200,
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': `attachment; filename="${filename}"`
            }
        })

    } catch (error) {
        console.error('Export error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}