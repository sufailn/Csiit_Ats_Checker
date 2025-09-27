import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
    try {
        // Parse request body
        const { name, email, password } = await request.json()

        // Validate input
        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email and password are required' },
                { status: 400 }
            )
        }

        // Dynamic import of Prisma (same as working debug endpoint)
        const { prisma } = await import('@/lib/prisma')

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        })

        if (existingUser) {
            return NextResponse.json(
                { error: 'User already exists' },
                { status: 400 }
            )
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Create user
        const user = await prisma.user.create({
            data: {
                name: name || null,
                email,
                password: hashedPassword
            }
        })

        // Return success response
        return NextResponse.json({
            success: true,
            message: 'User created successfully',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }
        }, { status: 201 })

    } catch {
        return NextResponse.json({
            success: false,
            error: 'Registration failed',
            message: 'An error occurred during registration'
        }, { status: 500 })
    }
}