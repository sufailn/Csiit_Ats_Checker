import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    // Create admin user
    const adminEmail = 'admin@ats-checker.com'
    const adminPassword = 'admin123'

    const existingAdmin = await prisma.user.findUnique({
        where: { email: adminEmail }
    })

    if (existingAdmin) {
        console.log('Admin user already exists')
    } else {
        const hashedPassword = await bcrypt.hash(adminPassword, 10)

        const admin = await prisma.user.create({
            data: {
                email: adminEmail,
                name: 'Admin User',
                password: hashedPassword,
                role: 'ADMIN'
            }
        })

        console.log('Admin user created:', admin.email)
        console.log('Password:', adminPassword)
    }

    // Create a test user
    const testEmail = 'test@example.com'
    const testPassword = 'test123'

    const existingTest = await prisma.user.findUnique({
        where: { email: testEmail }
    })

    if (!existingTest) {
        const hashedTestPassword = await bcrypt.hash(testPassword, 10)

        const testUser = await prisma.user.create({
            data: {
                email: testEmail,
                name: 'Test User',
                password: hashedTestPassword,
                role: 'USER'
            }
        })

        console.log('Test user created:', testUser.email)
        console.log('Password:', testPassword)
    } else {
        console.log('Test user already exists')
    }
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })