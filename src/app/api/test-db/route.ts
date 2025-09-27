import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        console.log('Testing database connection...')
        console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL)
        console.log('DATABASE_URL starts with:', process.env.DATABASE_URL?.substring(0, 20) + '...')

        // Test database connection
        await prisma.$connect()
        console.log('Database connected successfully')

        // Try to count users (simple query)
        const userCount = await prisma.user.count()
        console.log('User count:', userCount)

        await prisma.$disconnect()

        return NextResponse.json({
            success: true,
            message: 'Database connection successful',
            userCount,
            timestamp: new Date().toISOString()
        })
    } catch (error) {
        console.error('Database test error:', error)

        if (error instanceof Error) {
            console.error('Error message:', error.message)
            console.error('Error name:', error.name)
        }

        return NextResponse.json({
            success: false,
            error: 'Database connection failed',
            details: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString()
        }, { status: 500 })
    }
}