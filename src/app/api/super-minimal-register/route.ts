import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const { name, email, password } = await request.json()

        if (!email || !password) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
        }

        return NextResponse.json({
            success: true,
            message: 'Super minimal test endpoint',
            received: { name, email: email, hasPassword: !!password }
        })
    } catch {
        return NextResponse.json({ error: 'Failed' }, { status: 500 })
    }
}