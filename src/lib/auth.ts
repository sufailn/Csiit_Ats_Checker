import NextAuth, { AuthOptions } from 'next-auth'
import { getServerSession } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'

export const authOptions: AuthOptions = {
    session: { strategy: 'jwt' as const },
    providers: [
        CredentialsProvider({
            name: 'credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' }
            },
            async authorize(credentials) {
                // Basic validation
                if (!credentials?.email || !credentials?.password) {
                    console.log('authorize: missing credentials')
                    return null
                }

                // Normalize email to avoid case-sensitivity issues
                const email = String(credentials.email).toLowerCase()

                try {
                    // Dynamic imports for serverless compatibility
                    const { prisma } = await import('@/lib/prisma')
                    const bcrypt = await import('bcryptjs')

                    // Lightweight logging (do NOT log passwords)
                    console.log('authorize: attempt for', email)

                    const user = await prisma.user.findUnique({
                        where: { email }
                    })

                    if (!user || !user.password) {
                        console.log('authorize: user not found or no password for', email)
                        return null
                    }

                    const passwordMatch = await bcrypt.default.compare(
                        credentials.password,
                        user.password
                    )

                    if (!passwordMatch) {
                        console.log('authorize: invalid password for', email)
                        return null
                    }

                    console.log('authorize: success for', email)
                    return {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        role: user.role
                    }
                } catch (error) {
                    console.error('authorize: unexpected error for', email, error)
                    return null
                }
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user && 'role' in user) {
                token.role = user.role
            }
            return token
        },
        async session({ session, token }) {
            if (session.user && token.sub) {
                session.user.id = token.sub
            }
            if (session.user && token.role) {
                session.user.role = token.role as string
            }
            return session
        }
    },
    pages: {
        signIn: '/auth/login'
    }
}

export default NextAuth(authOptions)

export const auth = () => getServerSession(authOptions)