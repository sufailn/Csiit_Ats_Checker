'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Target,
  Zap,
  Shield,
  BarChart3,
  Globe,
  Clock,
  Play,
  FileText,
  Sparkles,
  Star,
  ArrowRight
} from 'lucide-react'

export default function HomePage() {
  const { data: session } = useSession()
  const router = useRouter()

  const handleGetStarted = () => {
    if (session) {
      router.push('/dashboard')
    } else {
      router.push('/auth/login')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16 w-full">
            <div className="flex items-center space-x-2 flex-1 min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-white" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-base sm:text-lg md:text-xl font-bold text-white truncate">ATS Checker</span>
                <span className="text-[10px] sm:text-xs text-gray-300 truncate">by CSIITT Technology</span>
              </div>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4 flex-shrink-0 ml-2">
              {session ? (
                <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4">
                  <Button
                    variant="ghost"
                    onClick={() => router.push('/dashboard')}
                    className="text-white hover:bg-white/10 text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-2 h-auto"
                  >
                    Dashboard
                  </Button>
                  {session.user?.role === 'ADMIN' && (
                    <Button
                      variant="ghost"
                      onClick={() => router.push('/admin')}
                      className="text-white hover:bg-white/10 text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-2 h-auto"
                    >
                      Admin
                    </Button>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3">
                  <Button
                    variant="ghost"
                    onClick={() => router.push('/auth/login')}
                    className="text-white hover:bg-white/10 text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-2 h-auto"
                  >
                    Sign In
                  </Button>
                  <Button
                    onClick={() => router.push('/auth/login')}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-2 h-auto whitespace-nowrap"
                  >
                    Get Started
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="px-4 py-2 bg-white/10 rounded-full backdrop-blur-sm border border-white/20">
                <div className="flex items-center space-x-2 text-white">
                  <Sparkles className="h-4 w-4 text-yellow-400" />
                  <span className="text-sm font-medium">AI-Powered Resume Analysis</span>
                </div>
              </div>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Optimize Your
              <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Resume Success
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-300 mb-4 max-w-3xl mx-auto leading-relaxed">
              Get instant ATS compatibility scores, detailed feedback, and AI-powered suggestions
              to land your dream job faster.
            </p>

            <p className="text-sm md:text-base text-gray-400 mb-8">
              Powered by <span className="text-blue-400 font-semibold">CSIITT Technology</span> - Advanced AI Solutions
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 mb-12">
              <Button
                onClick={handleGetStarted}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg px-8 py-4 h-auto shadow-xl hover:shadow-2xl transition-all duration-300"
              >
                <Play className="mr-2 h-5 w-5" />
                Start Free Analysis
              </Button>
              <Button
                variant="ghost"
                size="lg"
                className="bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-white text-lg px-8 py-4 h-auto"
              >
                <FileText className="mr-2 h-5 w-5" />
                View Demo
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">95%</div>
                <div className="text-gray-400">ATS Compatibility</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">2.5x</div>
                <div className="text-gray-400">Higher Response Rate</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">10K+</div>
                <div className="text-gray-400">Resumes Optimized</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Why Choose <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">ATS Checker</span>
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Our advanced AI technology ensures your resume gets past ATS systems and into the hands of hiring managers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Target,
                title: "ATS Optimization",
                description: "Advanced algorithms scan your resume for ATS compatibility and provide detailed scoring.",
                gradient: "from-blue-500 to-cyan-500"
              },
              {
                icon: Zap,
                title: "Instant Analysis",
                description: "Get comprehensive feedback in seconds with real-time processing and suggestions.",
                gradient: "from-purple-500 to-pink-500"
              },
              {
                icon: Shield,
                title: "Secure & Private",
                description: "Your resume data is encrypted and stored securely with enterprise-grade security.",
                gradient: "from-green-500 to-emerald-500"
              },
              {
                icon: BarChart3,
                title: "Detailed Analytics",
                description: "Track your resume performance with comprehensive analytics and improvement metrics.",
                gradient: "from-yellow-500 to-orange-500"
              },
              {
                icon: Globe,
                title: "Industry Standards",
                description: "Stay updated with the latest ATS requirements across different industries.",
                gradient: "from-indigo-500 to-purple-500"
              },
              {
                icon: Clock,
                title: "Save Time",
                description: "Stop guessing what recruiters want. Get data-driven insights in minutes.",
                gradient: "from-red-500 to-pink-500"
              }
            ].map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card key={index} className="bg-white/10 backdrop-blur-sm border-white/20 hover:scale-105 transition-all duration-300 shadow-xl">
                  <CardContent className="p-6">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.gradient} flex items-center justify-center mb-4 text-white`}>
                      <Icon className="h-8 w-8" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-300 leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-12 border border-white/20 shadow-2xl">
            <div className="flex items-center justify-center mb-6">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-8 w-8 text-yellow-400 mr-2 last:mr-0" />
              ))}
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Land Your <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Dream Job</span>?
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              Join thousands of professionals who have improved their resume success rate with our AI-powered analysis.
            </p>
            <Button
              onClick={handleGetStarted}
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg px-12 py-4 h-auto shadow-xl hover:shadow-2xl transition-all duration-300"
            >
              Start Free Analysis
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <p className="text-sm text-gray-400 mt-4">
              No credit card required • Free forever • Instant results
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex flex-col items-center md:items-start mb-4 md:mb-0">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <span className="text-white font-semibold">ATS Checker</span>
              </div>
              <span className="text-gray-400 text-xs">by CSIITT Technology</span>
            </div>
            <div className="text-gray-400 text-sm text-center md:text-right">
              <div>© 2025 CSIITT Technology. All rights reserved.</div>
              <div className="text-xs mt-1">Professional AI-Powered Resume Analysis</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}