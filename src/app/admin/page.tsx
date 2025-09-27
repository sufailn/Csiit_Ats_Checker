'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { FileText, Download, Users, BarChart3, TrendingUp, Calendar, Search, Eye } from 'lucide-react'

interface UserData {
    id: string
    email: string
    name: string | null
    createdAt: string
    resumeCount: number
    avgScore: number
}

export default function AdminPage() {
    const { data: session, status } = useSession()
    const router = useRouter()
    const [users, setUsers] = useState<UserData[]>([])
    const [filteredUsers, setFilteredUsers] = useState<UserData[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [loading, setLoading] = useState(true)
    const [exporting, setExporting] = useState(false)
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalResumes: 0,
        avgScore: 0,
        newUsersToday: 0
    })

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/auth/login')
        } else if (session?.user?.role !== 'ADMIN') {
            router.push('/dashboard')
        } else {
            fetchUserData()
        }
    }, [status, session, router])

    const fetchUserData = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/admin/users')
            if (response.ok) {
                const data = await response.json()
                setUsers(data.users)
                setFilteredUsers(data.users)
                setStats(data.stats)
            }
        } catch (error) {
            console.error('Error fetching user data:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = (searchValue: string) => {
        setSearchTerm(searchValue)
        if (!searchValue.trim()) {
            setFilteredUsers(users)
        } else {
            const filtered = users.filter(user =>
                user.email.toLowerCase().includes(searchValue.toLowerCase()) ||
                (user.name && user.name.toLowerCase().includes(searchValue.toLowerCase()))
            )
            setFilteredUsers(filtered)
        }
    }

    const viewUserDetails = (userId: string) => {
        router.push(`/admin/users/${userId}`)
    }

    const handleExport = async () => {
        try {
            setExporting(true)
            const response = await fetch('/api/admin/export')
            if (response.ok) {
                const blob = await response.blob()
                const url = window.URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `ats-users-export-${new Date().toISOString().split('T')[0]}.xlsx`
                document.body.appendChild(a)
                a.click()
                window.URL.revokeObjectURL(url)
                document.body.removeChild(a)
            } else {
                console.error('Export failed')
            }
        } catch (error) {
            console.error('Export error:', error)
        } finally {
            setExporting(false)
        }
    }

    if (status === 'loading' || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    if (!session || session.user.role !== 'ADMIN') {
        return null
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Navigation */}
            <nav className="glass-dark border-b border-white/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-2">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                                <FileText className="h-6 w-6 text-white" />
                            </div>
                            <span className="text-xl font-display font-bold text-white">ATS Checker - Admin</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <Button
                                variant="ghost"
                                onClick={() => router.push('/dashboard')}
                                className="text-white hover:bg-white/10"
                            >
                                Back to Dashboard
                            </Button>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-4xl font-display font-bold text-white mb-2">Admin Dashboard</h1>
                            <p className="text-xl text-gray-300">Manage users and analyze client data</p>
                        </div>
                        <Button
                            onClick={handleExport}
                            disabled={exporting}
                            className="btn-modern"
                        >
                            <Download className="h-4 w-4 mr-2" />
                            {exporting ? 'Exporting...' : 'Export to Excel'}
                        </Button>
                    </div>

                    {/* Enhanced Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <Card className="card-glass border-white/10">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-400">Total Clients</p>
                                        <p className="text-3xl font-display font-bold text-white">{stats.totalUsers}</p>
                                        <p className="text-xs text-gray-500 mt-1">Registered clients</p>
                                    </div>
                                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                                        <Users className="h-6 w-6 text-white" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="card-glass border-white/10">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-400">Resume Portfolio</p>
                                        <p className="text-3xl font-display font-bold text-white">{stats.totalResumes}</p>
                                        <p className="text-xs text-gray-500 mt-1">Documents analyzed</p>
                                    </div>
                                    <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                                        <FileText className="h-6 w-6 text-white" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="card-glass border-white/10">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-400">Performance Avg</p>
                                        <p className="text-3xl font-display font-bold text-white">{stats.avgScore}%</p>
                                        <p className="text-xs text-gray-500 mt-1">ATS Score Average</p>
                                    </div>
                                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                                        <TrendingUp className="h-6 w-6 text-white" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="card-glass border-white/10">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-400">New Today</p>
                                        <p className="text-3xl font-display font-bold text-white">{stats.newUsersToday}</p>
                                        <p className="text-xs text-gray-500 mt-1">Recent signups</p>
                                    </div>
                                    <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                                        <Calendar className="h-6 w-6 text-white" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Enhanced Users Table */}
                    <Card className="card-glass border-white/10">
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="text-xl font-display text-white">Client Data Management</CardTitle>
                                    <CardDescription className="text-gray-400">
                                        Comprehensive view of client profiles, resume data, and performance analytics
                                    </CardDescription>
                                </div>
                                <div className="relative w-80">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        placeholder="Search clients by email or name..."
                                        value={searchTerm}
                                        onChange={(e) => handleSearch(e.target.value)}
                                        className="pl-10 bg-white/5 border-white/10 text-white placeholder-gray-400 focus:bg-white/10"
                                    />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="border-white/10">
                                            <TableHead className="font-semibold text-gray-300">Client Profile</TableHead>
                                            <TableHead className="font-semibold text-gray-300">Registration</TableHead>
                                            <TableHead className="font-semibold text-gray-300">Resume Data</TableHead>
                                            <TableHead className="font-semibold text-gray-300">ATS Performance</TableHead>
                                            <TableHead className="font-semibold text-gray-300">Status</TableHead>
                                            <TableHead className="font-semibold text-gray-300">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredUsers.map((user) => (
                                            <TableRow key={user.id} className="border-white/10 hover:bg-white/5">
                                                <TableCell>
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                                                            {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-white">{user.name || 'No Name Set'}</div>
                                                            <div className="text-sm text-gray-400">{user.email}</div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <div className="text-sm font-medium text-white">{new Date(user.createdAt).toLocaleDateString()}</div>
                                                        <div className="text-xs text-gray-400">{new Date(user.createdAt).toLocaleTimeString()}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        <Badge variant="outline" className="bg-blue-500/20 text-blue-300 border-blue-400/30">
                                                            <FileText className="w-3 h-3 mr-1" />
                                                            {user.resumeCount} {user.resumeCount === 1 ? 'Resume' : 'Resumes'}
                                                        </Badge>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {user.avgScore > 0 ? (
                                                        <div className="flex items-center space-x-2">
                                                            <Badge
                                                                variant="outline"
                                                                className={
                                                                    user.avgScore >= 80
                                                                        ? 'bg-green-500/20 text-green-300 border-green-400/30'
                                                                        : user.avgScore >= 60
                                                                            ? 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30'
                                                                            : 'bg-red-500/20 text-red-300 border-red-400/30'
                                                                }
                                                            >
                                                                <BarChart3 className="w-3 h-3 mr-1" />
                                                                {user.avgScore}% ATS
                                                            </Badge>
                                                            <div className="w-20 bg-white/10 rounded-full h-2">
                                                                <div
                                                                    className={`h-2 rounded-full ${user.avgScore >= 80 ? 'bg-green-500' :
                                                                        user.avgScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                                                        }`}
                                                                    style={{ width: `${Math.min(user.avgScore, 100)}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center">
                                                            <Badge variant="outline" className="text-gray-400 border-gray-600">
                                                                No Analysis
                                                            </Badge>
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant="outline"
                                                        className={user.resumeCount > 0 ? 'bg-green-500/20 text-green-300 border-green-400/30' : 'bg-gray-500/20 text-gray-400 border-gray-600/30'}
                                                    >
                                                        {user.resumeCount > 0 ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => viewUserDetails(user.id)}
                                                        className="btn-glass text-white border-white/20 hover:bg-white/10"
                                                    >
                                                        <Eye className="h-4 w-4 mr-1" />
                                                        View Profile
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {filteredUsers.length === 0 && searchTerm && (
                                <div className="text-center py-12">
                                    <Search className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                                    <p className="text-gray-300 text-lg">No clients found matching &quot;{searchTerm}&quot;</p>
                                    <p className="text-gray-500 text-sm">Try adjusting your search terms</p>
                                </div>
                            )}

                            {users.length === 0 && !searchTerm && (
                                <div className="text-center py-12">
                                    <Users className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                                    <p className="text-gray-300 text-lg">No clients registered yet</p>
                                    <p className="text-gray-500 text-sm">Clients will appear here once they sign up</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}