"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"
import {
  Search, Filter, Eye, Users, GraduationCap,
  UserCheck, UserX, LayoutGrid, List, RefreshCw
} from "lucide-react"
import { syncStudentsFromApproved } from "./actions"

interface Student {
  id: string
  full_name: string
  nickname: string | null
  date_of_birth: string | null
  gender: string | null
  class_applied: string | null
  class_id: string | null
  parent_email: string | null
  parent_phone: string | null
  status: string
  registration_id: string | null
  created_at: string
  student_id: string | null
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-700',
    inactive: 'bg-rose-100 text-rose-700',
    graduated: 'bg-blue-100 text-blue-700',
    suspended: 'bg-amber-100 text-amber-700',
  }
  return (
    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  )
}

function StudentAvatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const initials = name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'
  const sz = size === 'lg' ? 'w-14 h-14 text-lg' : size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm'
  const colors = ['from-violet-500 to-purple-700', 'from-pink-500 to-rose-600', 'from-emerald-500 to-teal-600', 'from-[#0e8df1] to-blue-700', 'from-amber-500 to-orange-600']
  const colorIdx = name?.charCodeAt(0) % colors.length || 0
  return (
    <div className={`${sz} rounded-full bg-gradient-to-br ${colors[colorIdx]} flex items-center justify-center text-white font-bold shadow flex-shrink-0`}>
      {initials}
    </div>
  )
}

function SyncButton() {
  async function handleSync() {
    const res = await syncStudentsFromApproved()
    if (res.success) {
      alert(res.synced > 0
        ? `✅ ${res.synced} student(s) synced from approved admissions!`
        : res.message || 'Already up to date.')
      window.location.reload()
    } else {
      alert('❌ Sync failed: ' + res.error)
    }
  }
  return (
    <button
      onClick={handleSync}
      className="inline-flex items-center px-4 py-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 rounded-xl text-sm font-semibold transition-all shadow-sm gap-2"
    >
      <RefreshCw className="w-4 h-4" />
      Sync from Admissions
    </button>
  )
}


export default function StudentListPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [search, setSearch] = useState("")
  const [filterClass, setFilterClass] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [classes, setClasses] = useState<{ id: string; name: string }[]>([])
  const [classMap, setClassMap] = useState<Record<string, string>>({})

  useEffect(() => {
    const supabase = createClient()

    async function fetchData() {
      // Fetch classes
      const { data: classData } = await supabase
        .from('classes')
        .select('id, class_name')
        .order('class_name', { ascending: true })
      if (classData) {
        const normalized = classData.map((c: any) => ({ id: c.id, name: c.class_name }))
        setClasses(normalized)
        const map: Record<string, string> = {}
        classData.forEach((c: any) => { map[c.id] = c.class_name })
        setClassMap(map)
      }

      // Fetch students with correct column names
      const { data, error } = await supabase
        .from('students')
        .select('id, student_id, full_name, nickname, date_of_birth, gender, class_applied, class_id, parent_email, parent_phone, status, registration_id, created_at')
        .order('full_name', { ascending: true })

      if (error) {
        console.error('Student fetch error:', error.message)
        setLoading(false)
        return
      }

      setStudents((data || []) as any)
      setLoading(false)
    }

    fetchData()

    // Realtime
    const channel = supabase
      .channel('students-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'students' }, fetchData)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const getClassName = (s: Student) => classMap[s.class_id || ''] || s.class_applied || '—'

  const filtered = students.filter(s => {
    const q = search.toLowerCase()
    const matchSearch = q === "" ||
      s.full_name?.toLowerCase().includes(q) ||
      s.parent_email?.toLowerCase().includes(q) ||
      s.student_id?.toLowerCase().includes(q)
    const matchClass = filterClass === "all" || s.class_id === filterClass
    const matchStatus = filterStatus === "all" || s.status === filterStatus
    return matchSearch && matchClass && matchStatus
  })

  const stats = [
    { label: "Total Students", value: students.length, icon: Users, color: "bg-[#0e8df1]" },
    { label: "Active", value: students.filter(s => s.status === 'active').length, icon: UserCheck, color: "bg-emerald-500" },
    { label: "Classes", value: classes.length, icon: GraduationCap, color: "bg-purple-500" },
    { label: "Inactive", value: students.filter(s => s.status !== 'active').length, icon: UserX, color: "bg-rose-400" },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Students</h2>
          <p className="text-gray-500 text-sm mt-1">{students.length} students enrolled</p>
        </div>
        <SyncButton />
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-1">{s.label}</p>
              <p className="text-2xl font-bold text-gray-800">{s.value}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm w-full focus:ring-2 focus:ring-[#0e8df1]/20 focus:border-[#0e8df1] transition-all outline-none"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <Filter className="w-4 h-4 text-gray-400" />
          <select value={filterClass} onChange={e => setFilterClass(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg bg-gray-50 px-3 py-2 outline-none focus:border-[#0e8df1] font-semibold text-gray-700">
            <option value="all">All Classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg bg-gray-50 px-3 py-2 outline-none focus:border-[#0e8df1] font-semibold text-gray-700">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="graduated">Graduated</option>
        </select>
        <div className="flex items-center gap-1 ml-auto bg-gray-100 rounded-lg p-1">
          <button onClick={() => setView('list')} className={`p-2 rounded-md transition-all ${view === 'list' ? 'bg-white shadow-sm text-[#0e8df1]' : 'text-gray-500'}`}>
            <List className="w-4 h-4" />
          </button>
          <button onClick={() => setView('grid')} className={`p-2 rounded-md transition-all ${view === 'grid' ? 'bg-white shadow-sm text-[#0e8df1]' : 'text-gray-500'}`}>
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full"><tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-b border-gray-50 animate-pulse">
                {[1,2,3,4,5,6].map(j => <td key={j} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded" /></td>)}
              </tr>
            ))}
          </tbody></table>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-16 text-center">
          <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="font-bold text-gray-500">No students found</p>
          <p className="text-sm text-gray-400 mt-1">Students appear here once admissions are approved.</p>
        </div>
      ) : view === 'list' ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase font-bold tracking-wider border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Class</th>
                <th className="px-6 py-4">Parent Contact</th>
                <th className="px-6 py-4">Date of Birth</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(s => (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <Link href={`/dashboard/admin/student/${s.id}`} className="flex items-center gap-3 group/link">
                      <StudentAvatar name={s.full_name} />
                      <div>
                        <p className="font-bold text-gray-800 group-hover/link:text-[#0e8df1] transition-colors">{s.full_name}</p>
                        {s.nickname && <p className="text-xs text-gray-400 mt-0.5">"{s.nickname}"</p>}
                        {s.student_id && <p className="text-xs text-gray-400 font-mono mt-0.5">{s.student_id}</p>}
                      </div>
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-bold">
                      {getClassName(s)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-600">{s.parent_email || '—'}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{s.parent_phone || ''}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {s.date_of_birth ? new Date(s.date_of_birth).toLocaleDateString('id-ID') : '—'}
                  </td>
                  <td className="px-6 py-4"><StatusBadge status={s.status} /></td>
                  <td className="px-6 py-4 text-center">
                    <Link href={`/dashboard/admin/student/${s.id}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 text-gray-600 hover:bg-[#0e8df1] hover:text-white transition-colors">
                      <Eye className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(s => (
            <Link key={s.id} href={`/dashboard/admin/student/${s.id}`}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-lg hover:border-blue-100 transition-all group flex flex-col items-center text-center">
              <div className="relative mb-3">
                <StudentAvatar name={s.full_name} size="lg" />
                <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${s.status === 'active' ? 'bg-emerald-400' : 'bg-gray-300'}`} />
              </div>
              <p className="font-bold text-gray-800 group-hover:text-[#0e8df1] transition-colors text-sm">{s.full_name}</p>
              {s.nickname && <p className="text-xs text-gray-400 mt-0.5">"{s.nickname}"</p>}
              <span className="mt-2 inline-flex px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold">
                {getClassName(s)}
              </span>
              <p className="text-xs text-gray-400 mt-2">{s.parent_email}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
