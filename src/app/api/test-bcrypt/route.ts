import { NextResponse } from 'next/server'

export async function GET() {
    try {
        console.log('Testing bcrypt import and usage...')
        
        // Test bcrypt import
        let bcryptImported = false
        let bcrypt
        try {
            bcrypt = await import('bcryptjs')
            bcryptImported = true
            console.log('✅ bcrypt imported successfully')
        } catch (bcryptError) {
            console.error('❌ Failed to import bcrypt:', bcryptError)
            return NextResponse.json({
                success: false,
                error: 'Failed to import bcrypt',
                details: bcryptError instanceof Error ? bcryptError.message : 'Unknown bcrypt error'
            }, { status: 500 })
        }
        
        // Test bcrypt hash
        let hashWorking = false
        try {
            const testPassword = 'testpassword123'
            const hashedPassword = await bcrypt.default.hash(testPassword, 10)
            console.log('✅ bcrypt hash working, length:', hashedPassword.length)
            hashWorking = true
        } catch (hashError) {
            console.error('❌ bcrypt hash failed:', hashError)
            return NextResponse.json({
                success: false,
                error: 'bcrypt hash failed',
                details: hashError instanceof Error ? hashError.message : 'Unknown hash error'
            }, { status: 500 })
        }
        
        return NextResponse.json({
            success: true,
            message: 'bcrypt test successful',
            checks: {
                bcryptImported,
                hashWorking
            }
        })
        
    } catch (error) {
        console.error('bcrypt test error:', error)
        
        return NextResponse.json({
            success: false,
            error: 'Unexpected error in bcrypt test',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}