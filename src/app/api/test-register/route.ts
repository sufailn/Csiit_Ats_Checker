import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        console.log('Simple test register API called')

        // Test 1: Can we parse the request body?
        const body = await request.json()
        console.log('Request body parsed:', body)

        // Test 2: Are environment variables available?
        const hasDbUrl = !!process.env.DATABASE_URL
        const hasAuthSecret = !!process.env.NEXTAUTH_SECRET

        console.log('Environment variables check:', { hasDbUrl, hasAuthSecret })

        // Test 3: Return basic response
        return NextResponse.json({
            success: true,
            message: 'Simple test successful',
            environment: {
                hasDbUrl,
                hasAuthSecret,
                nodeEnv: process.env.NODE_ENV
            },
            receivedData: body,
            timestamp: new Date().toISOString()
        }, { status: 200 })

    } catch (error) {
        console.error('Simple test error:', error)

        return NextResponse.json({
            success: false,
            error: 'Simple test failed',
            details: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString()
        }, { status: 500 })
    }
}