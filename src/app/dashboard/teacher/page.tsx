'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { logoutAction } from '@/app/(services)/auth/actions'
import { LayoutDashboard, Users, CalendarCheck, BookOpen, ClipboardList, LogOut } from 'lucide-react'
import Link from 'next/link'

export default function TeacherDashboard() {
  const [teacherName, setTeacherName] = useState('Teacher')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single()
      if (profile?.full_name) setTeacherName(profile.full_name)
    }
    fetchProfile()
  }, [])

  const handleLogout = async () => {
    await logoutAction()
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col min-h-screen fixed">
        <div className="h-20 flex items-center px-6 border-b border-gray-100">
          <img src="/logo2.png" alt="Jacos Logo" className="h-10 w-auto object-contain" />
        </div>
        <nav className="flex-1 px-3 py-6 space-y-1">
          <Link href="/dashboard/teacher" className="flex items-center px-4 py-3 rounded-xl bg-blue-600 text-white font-medium">
            <LayoutDashboard className="w-5 h-5 mr-3" />
            Dashboard
          </Link>
          <Link href="/dashboard/teacher/students" className="flex items-center px-4 py-3 rounded-xl text-gray-500 hover:bg-blue-50 hover:text-blue-600 font-medium transition-colors">
            <Users className="w-5 h-5 mr-3" />
            My Students
          </Link>
          <Link href="/dashboard/teacher/attendance" className="flex items-center px-4 py-3 rounded-xl text-gray-500 hover:bg-blue-50 hover:text-blue-600 font-medium transition-colors">
            <CalendarCheck className="w-5 h-5 mr-3" />
            Attendance
          </Link>
          <Link href="/dashboard/teacher/subjects" className="flex items-center px-4 py-3 rounded-xl text-gray-500 hover:bg-blue-50 hover:text-blue-600 font-medium transition-colors">
            <BookOpen className="w-5 h-5 mr-3" />
            Subjects
          </Link>
          <Link href="/dashboard/teacher/timetable" className="flex items-center px-4 py-3 rounded-xl text-gray-500 hover:bg-blue-50 hover:text-blue-600 font-medium transition-colors">
            <ClipboardList className="w-5 h-5 mr-3" />
            Timetable
          </Link>
        </nav>
        <div className="p-4 border-t border-gray-100">
          <button onClick={handleLogout} className="flex items-center w-full px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 font-medium transition-colors">
            <LogOut className="w-5 h-5 mr-3" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 ml-64 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {teacherName}!</h1>
          <p className="text-gray-500 mt-1">Teacher Dashboard</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <p className="text-sm text-gray-500 font-medium">Total Students</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">—</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mb-4">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-sm text-gray-500 font-medium">Subjects Taught</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">—</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center mb-4">
              <ClipboardList className="w-6 h-6 text-orange-600" />
            </div>
            <p className="text-sm text-gray-500 font-medium">Classes Today</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">—</p>
          </div>
        </div>
      </div>
    </div>
  )
}
