'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Eye, EyeOff, Sparkles, ArrowLeft } from 'lucide-react'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const router = useRouter()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const result = await signIn('credentials', {
                email,
                password,
                redirect: false,
            })

            if (result?.error) {
                setError('Invalid credentials')
            } else {
                router.push('/dashboard')
            }
        } catch (error) {
            console.error('Login error:', error)
            setError('An error occurred. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden">
            {/* Animated background with gradients */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
                <div className="absolute top-10 left-10 w-72 h-72 bg-purple-300/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
                <div className="absolute top-40 right-20 w-72 h-72 bg-blue-300/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"></div>
                <div className="absolute -bottom-20 left-1/2 w-96 h-96 bg-pink-300/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-2000"></div>
            </div>

            {/* Back to home button */}
            <Link
                href="/"
                className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 text-gray-600 hover:bg-white/20 transition-all duration-300 hover:scale-105"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to Home
            </Link>

            {/* Login card with glassmorphism */}
            <div className="relative z-10 w-full max-w-md mx-4">
                <Card className="backdrop-blur-lg bg-white/10 border-white/20 shadow-2xl">
                    <CardHeader className="text-center space-y-4 pb-8">
                        <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <Sparkles className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                                Welcome Back
                            </CardTitle>
                            <CardDescription className="text-gray-600 mt-2">
                                Sign in to continue your ATS journey
                            </CardDescription>
                            <p className="text-xs text-gray-500 mt-1">
                                Powered by <span className="font-semibold text-purple-600">CSIITT Technology</span>
                            </p>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Email field */}
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                                    Email Address
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    className="h-12 bg-white/50 backdrop-blur-sm border-white/20 focus:bg-white/70 focus:border-purple-300 transition-all duration-300"
                                    required
                                />
                            </div>

                            {/* Password field with visibility toggle */}
                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                                    Password
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        className="h-12 bg-white/50 backdrop-blur-sm border-white/20 focus:bg-white/70 focus:border-purple-300 transition-all duration-300 pr-12"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            {/* Error message */}
                            {error && (
                                <div className="bg-red-50/50 backdrop-blur-sm border border-red-200/50 text-red-600 px-4 py-3 rounded-lg text-sm text-center">
                                    {error}
                                </div>
                            )}

                            {/* Login button */}
                            <Button
                                type="submit"
                                className="w-full h-12 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                disabled={loading}
                            >
                                {loading ? (
                                    <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Signing in...
                                    </div>
                                ) : (
                                    'Sign In'
                                )}
                            </Button>
                        </form>

                        {/* Register link */}
                        <div className="text-center pt-4 border-t border-white/10">
                            <p className="text-sm text-gray-600">
                                Don&apos;t have an account?{' '}
                                <Link
                                    href="/auth/register"
                                    className="font-medium text-purple-600 hover:text-purple-700 transition-colors hover:underline"
                                >
                                    Create one now
                                </Link>
                            </p>
                        </div>

                        {/* Demo credentials info */}
                        <div className="bg-blue-50/50 backdrop-blur-sm border border-blue-200/50 rounded-lg p-4 text-center">
                            <p className="text-sm text-blue-800 font-medium">Demo Credentials</p>
                            <p className="text-xs text-blue-600 mt-1">
                                Email: demo@example.com | Password: demo123
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}