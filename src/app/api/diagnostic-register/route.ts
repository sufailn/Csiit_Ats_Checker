import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    let step = 'start'
    let error: Error | null = null

    try {
        step = 'parsing-body'
        const body = await request.json()
        const { name, email, password } = body

        step = 'validation'
        if (!email || !password) {
            return NextResponse.json({ error: 'Missing email or password', step }, { status: 400 })
        }

        step = 'importing-bcrypt'
        const bcrypt = await import('bcryptjs')

        step = 'importing-prisma'
        const { prisma } = await import('@/lib/prisma')

        step = 'checking-existing-user'
        const existingUser = await prisma.user.findUnique({
            where: { email: email.toLowerCase() }
        })

        if (existingUser) {
            return NextResponse.json({ error: 'User already exists', step }, { status: 400 })
        }

        step = 'hashing-password'
        const hashedPassword = await bcrypt.default.hash(password, 12)

        step = 'creating-user'
        const newUser = await prisma.user.create({
            data: {
                name: name || null,
                email: email.toLowerCase(),
                password: hashedPassword,
                role: 'USER'
            }
        })

        step = 'success'
        return NextResponse.json({
            success: true,
            message: 'User created successfully',
            step,
            user: {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name
            }
        }, { status: 201 })

    } catch (err) {
        error = err instanceof Error ? err : new Error(String(err))
        return NextResponse.json({
            success: false,
            error: 'Registration failed',
            step,
            details: error.message,
            stack: error.stack?.split('\n').slice(0, 3) || null
        }, { status: 500 })
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'Diagnostic register endpoint',
        timestamp: new Date().toISOString(),
        env: process.env.NODE_ENV
    })
}