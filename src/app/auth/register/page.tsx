'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { UserPlus, Eye, EyeOff, ArrowLeft, CheckCircle, XCircle } from 'lucide-react'

export default function RegisterPage() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const router = useRouter()

    // Password validation
    const getPasswordStrength = (password: string) => {
        const requirements = [
            { test: password.length >= 6, text: "At least 6 characters" },
            { test: /[A-Z]/.test(password), text: "One uppercase letter" },
            { test: /[a-z]/.test(password), text: "One lowercase letter" },
            { test: /[0-9]/.test(password), text: "One number" },
        ]
        return requirements
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        if (password !== confirmPassword) {
            setError('Passwords do not match')
            setLoading(false)
            return
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long')
            setLoading(false)
            return
        }

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            })

            const data = await response.json()

            if (!response.ok) {
                setError(data.error || 'Registration failed')
            } else {
                router.push('/auth/login?message=Registration successful. Please login.')
            }
        } catch (error) {
            console.error('Registration error:', error)
            setError('An error occurred. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden py-8">
            {/* Animated background with gradients */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
                <div className="absolute top-10 left-10 w-72 h-72 bg-green-300/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
                <div className="absolute top-40 right-20 w-72 h-72 bg-blue-300/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"></div>
                <div className="absolute -bottom-20 left-1/2 w-96 h-96 bg-purple-300/30 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-2000"></div>
            </div>

            {/* Back to home button */}
            <Link
                href="/"
                className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 text-gray-600 hover:bg-white/20 transition-all duration-300 hover:scale-105"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to Home .
            </Link>

            {/* Register card with glassmorphism */}
            <div className="relative z-10 w-full max-w-md mx-4">
                <Card className="backdrop-blur-lg bg-white/10 border-white/20 shadow-2xl">
                    <CardHeader className="text-center space-y-4 pb-6">
                        <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <UserPlus className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                                Join ATS Checker
                            </CardTitle>
                            <CardDescription className="text-gray-600 mt-2">
                                Create your account to get started
                            </CardDescription>
                            <p className="text-xs text-gray-500 mt-1">
                                Powered by <span className="font-semibold text-green-600">CSIITT Technology</span>
                            </p>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Full Name field */}
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                                    Full Name
                                </Label>
                                <Input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your full name"
                                    className="h-12 bg-white/50 backdrop-blur-sm border-white/20 focus:bg-white/70 focus:border-green-300 transition-all duration-300"
                                    required
                                />
                            </div>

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
                                    className="h-12 bg-white/50 backdrop-blur-sm border-white/20 focus:bg-white/70 focus:border-green-300 transition-all duration-300"
                                    required
                                />
                            </div>

                            {/* Password field */}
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
                                        placeholder="Create a strong password"
                                        className="h-12 bg-white/50 backdrop-blur-sm border-white/20 focus:bg-white/70 focus:border-green-300 transition-all duration-300 pr-12"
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

                                {/* Password strength indicators */}
                                {password && (
                                    <div className="space-y-2 mt-3 p-3 bg-white/30 backdrop-blur-sm rounded-lg border border-white/20">
                                        <p className="text-xs font-medium text-gray-700">Password Requirements:</p>
                                        <div className="space-y-1">
                                            {getPasswordStrength(password).map((req, index) => (
                                                <div key={index} className="flex items-center gap-2">
                                                    {req.test ? (
                                                        <CheckCircle className="w-3 h-3 text-green-500" />
                                                    ) : (
                                                        <XCircle className="w-3 h-3 text-red-400" />
                                                    )}
                                                    <span className={`text-xs ${req.test ? 'text-green-600' : 'text-red-500'}`}>
                                                        {req.text}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password field */}
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                                    Confirm Password
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm your password"
                                        className="h-12 bg-white/50 backdrop-blur-sm border-white/20 focus:bg-white/70 focus:border-green-300 transition-all duration-300 pr-12"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>

                                {/* Password match indicator */}
                                {confirmPassword && (
                                    <div className="flex items-center gap-2 mt-2">
                                        {password === confirmPassword ? (
                                            <>
                                                <CheckCircle className="w-4 h-4 text-green-500" />
                                                <span className="text-xs text-green-600">Passwords match</span>
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="w-4 h-4 text-red-400" />
                                                <span className="text-xs text-red-500">Passwords don&apos;t match</span>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Error message */}
                            {error && (
                                <div className="bg-red-50/50 backdrop-blur-sm border border-red-200/50 text-red-600 px-4 py-3 rounded-lg text-sm text-center">
                                    {error}
                                </div>
                            )}

                            {/* Register button */}
                            <Button
                                type="submit"
                                className="w-full h-12 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                disabled={loading}
                            >
                                {loading ? (
                                    <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Creating Account...
                                    </div>
                                ) : (
                                    'Create Account'
                                )}
                            </Button>
                        </form>

                        {/* Login link */}
                        <div className="text-center pt-4 border-t border-white/10">
                            <p className="text-sm text-gray-600">
                                Already have an account?{' '}
                                <Link
                                    href="/auth/login"
                                    className="font-medium text-green-600 hover:text-green-700 transition-colors hover:underline"
                                >
                                    Sign in instead
                                </Link>
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}