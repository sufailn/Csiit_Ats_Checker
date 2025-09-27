import { NextResponse } from 'next/server'

export async function GET() {
    try {
        console.log('Basic health check called')
        
        return NextResponse.json({
            success: true,
            message: 'API is working',
            environment: process.env.NODE_ENV,
            timestamp: new Date().toISOString(),
            environmentVars: {
                hasDatabaseUrl: !!process.env.DATABASE_URL,
                hasNextAuthSecret: !!process.env.NEXTAUTH_SECRET,
                hasNextAuthUrl: !!process.env.NEXTAUTH_URL,
                databaseUrlPrefix: process.env.DATABASE_URL?.substring(0, 20) + '...' || 'not found'
            }
        })
    } catch (error) {
        console.error('Health check error:', error)
        
        return NextResponse.json({
            success: false,
            error: 'Health check failed',
            details: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString()
        }, { status: 500 })
    }
}