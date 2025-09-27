import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        console.log('=== DEBUG REGISTER API STARTED ===')
        
        // Step 1: Check if we can parse the request body
        let body
        try {
            body = await request.json()
            console.log('✅ Request body parsed successfully')
        } catch (parseError) {
            console.error('❌ Failed to parse request body:', parseError)
            return NextResponse.json({
                success: false,
                error: 'Invalid JSON in request body',
                step: 'parse_request',
                details: parseError instanceof Error ? parseError.message : 'Unknown parse error'
            }, { status: 400 })
        }
        
        // Step 2: Check environment variables
        console.log('Checking environment variables...')
        const envCheck = {
            DATABASE_URL: !!process.env.DATABASE_URL,
            NEXTAUTH_SECRET: !!process.env.NEXTAUTH_SECRET,
            NEXTAUTH_URL: !!process.env.NEXTAUTH_URL,
            NODE_ENV: process.env.NODE_ENV
        }
        console.log('Environment variables:', envCheck)
        
        if (!process.env.DATABASE_URL) {
            return NextResponse.json({
                success: false,
                error: 'DATABASE_URL environment variable is missing',
                step: 'env_check',
                envCheck
            }, { status: 500 })
        }
        
        // Step 3: Try to import and test Prisma
        let prismaImported = false
        let prisma
        try {
            const prismaModule = await import('@/lib/prisma')
            prisma = prismaModule.prisma
            prismaImported = true
            console.log('✅ Prisma imported successfully')
        } catch (prismaError) {
            console.error('❌ Failed to import Prisma:', prismaError)
            return NextResponse.json({
                success: false,
                error: 'Failed to import Prisma client',
                step: 'prisma_import',
                details: prismaError instanceof Error ? prismaError.message : 'Unknown Prisma error',
                envCheck
            }, { status: 500 })
        }
        
        // Step 4: Try to connect to database
        try {
            console.log('Testing database connection...')
            await prisma.$connect()
            console.log('✅ Database connected successfully')
        } catch (dbError) {
            console.error('❌ Database connection failed:', dbError)
            return NextResponse.json({
                success: false,
                error: 'Database connection failed',
                step: 'db_connect',
                details: dbError instanceof Error ? dbError.message : 'Unknown database error',
                envCheck
            }, { status: 500 })
        }
        
        // Step 5: Validate input data
        const { name, email, password } = body
        if (!email || !password) {
            return NextResponse.json({
                success: false,
                error: 'Email and password are required',
                step: 'validation',
                received: { hasName: !!name, hasEmail: !!email, hasPassword: !!password }
            }, { status: 400 })
        }
        
        return NextResponse.json({
            success: true,
            message: 'Debug registration endpoint working',
            step: 'completed',
            checks: {
                requestParsed: true,
                environmentOk: true,
                prismaImported,
                databaseConnected: true,
                inputValidated: true
            },
            envCheck,
            receivedData: { hasName: !!name, hasEmail: !!email, hasPassword: !!password }
        })
        
    } catch (error) {
        console.error('=== DEBUG REGISTER API ERROR ===', error)
        
        return NextResponse.json({
            success: false,
            error: 'Unexpected error in debug register endpoint',
            details: error instanceof Error ? error.message : 'Unknown error',
            stack: error instanceof Error ? error.stack : undefined,
            timestamp: new Date().toISOString()
        }, { status: 500 })
    }
}