"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Search, LayoutGrid, List, Plus, Mail, Phone,
  BookOpen, UserCheck, UserX
} from "lucide-react"

interface Teacher {
  id: string
  full_name: string
  teacher_id: string
  email: string
  phone_number: string
  status: string
  photo_url: string | null
  joined_date: string
  subject?: string
}

function StatusBadge({ status }: { status: string }) {
  const active = status === 'active'
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
      {active ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

function TeacherAvatar({ name, photoUrl, size = 'md' }: { name: string; photoUrl?: string | null; size?: 'md' | 'lg' }) {
  const initials = name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'
  const sizeClass = size === 'lg' ? 'w-16 h-16 text-xl' : 'w-10 h-10 text-sm'
  return photoUrl ? (
    <img src={photoUrl} alt={name} className={`${sizeClass} rounded-full object-cover border-2 border-white shadow`} />
  ) : (
    <div className={`${sizeClass} rounded-full bg-gradient-to-br from-[#0e8df1] to-blue-700 flex items-center justify-center text-white font-bold shadow`}>
      {initials}
    </div>
  )
}

export default function TeacherListPage() {
  const router = useRouter()
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  useEffect(() => {
    const supabase = createClient()
    async function fetchTeachers() {
      const { data, error } = await supabase
        .from('teachers')
        .select(`id, teacher_id, full_name, email, phone_number, status, photo_url, joined_date`)
        .order('full_name', { ascending: true })

      if (error) {
        console.error('Teacher fetch error:', error.message)
        setLoading(false)
        return
      }

      // Separately fetch subject assignments for each teacher
      if (data && data.length > 0) {
        const { data: assignments } = await supabase
          .from('teacher_assignments')
          .select('teacher_id, subjects ( name )')
          .in('teacher_id', data.map(t => t.id))

        const subjectMap: Record<string, string> = {}
        if (assignments) {
          assignments.forEach((a: any) => {
            if (a.teacher_id && a.subjects?.name && !subjectMap[a.teacher_id]) {
              subjectMap[a.teacher_id] = a.subjects.name
            }
          })
        }

        const enriched = data.map(t => ({ ...t, subject: subjectMap[t.id] || null }))
        setTeachers(enriched as any)
      } else {
        setTeachers([])
      }
      setLoading(false)
    }
    fetchTeachers()
  }, [])


  const filtered = teachers.filter(t => {
    const q = search.toLowerCase()
    const matchSearch = q === "" ||
      t.full_name?.toLowerCase().includes(q) ||
      t.subject?.toLowerCase().includes(q) ||
      t.teacher_id?.toLowerCase().includes(q)
    const matchStatus = filterStatus === "all" || t.status === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Teachers</h2>
          <p className="text-gray-500 text-sm mt-1">{teachers.length} teachers registered</p>
        </div>
        <Link
          href="/dashboard/admin/teacher/add"
          className="inline-flex items-center px-5 py-2.5 bg-[#0e8df1] hover:bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200 transition-all"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add New Teacher
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, subject, NIP..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm w-full focus:ring-2 focus:ring-[#0e8df1]/20 focus:border-[#0e8df1] transition-all outline-none"
          />
        </div>

        {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg bg-gray-50 px-3 py-2 outline-none focus:border-[#0e8df1] font-semibold text-gray-700"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on_leave">On Leave</option>
          </select>

        {/* View Toggle */}
        <div className="flex items-center gap-1 ml-auto bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setView('grid')}
            className={`p-2 rounded-md transition-all ${view === 'grid' ? 'bg-white shadow-sm text-[#0e8df1]' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('list')}
            className={`p-2 rounded-md transition-all ${view === 'list' ? 'bg-white shadow-sm text-[#0e8df1]' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse">
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-gray-200" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-16 text-center">
          <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="font-bold text-gray-500">No teachers found</p>
          <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filters.</p>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(teacher => (
            <div
              key={teacher.id}
              onClick={() => router.push(`/dashboard/admin/teacher/${teacher.id}`)}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-lg hover:border-blue-100 transition-all group flex flex-col items-center text-center cursor-pointer"
            >
              <div className="relative mb-4">
                <TeacherAvatar name={teacher.full_name} photoUrl={teacher.photo_url} size="lg" />
                <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${teacher.status === 'active' ? 'bg-emerald-400' : 'bg-gray-300'}`} />
              </div>
              <p className="font-bold text-gray-800 group-hover:text-[#0e8df1] transition-colors text-sm">{teacher.full_name}</p>
              <p className="text-xs text-gray-500 mt-0.5 font-medium">{teacher.teacher_id || '—'}</p>
              {teacher.subject && (
                <span className="mt-3 inline-flex items-center px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold">
                  <BookOpen className="w-3 h-3 mr-1" /> {teacher.subject}
                </span>
              )}
              <div className="mt-4 pt-4 border-t border-slate-100 w-full flex justify-center gap-3">
                <a 
                  href={`mailto:${teacher.email}`} 
                  onClick={e => {
                    e.stopPropagation();
                  }} 
                  className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-blue-50 hover:text-[#0e8df1] flex items-center justify-center text-gray-400 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                </a>
                <a 
                  href={`https://wa.me/${teacher.phone_number?.replace(/[^0-9]/g, '')}`} 
                  target="_blank" 
                  onClick={e => {
                    e.stopPropagation();
                  }} 
                  className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-emerald-50 hover:text-emerald-600 flex items-center justify-center text-gray-400 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // List View
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase font-bold tracking-wider border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Teacher</th>
                <th className="px-6 py-4">NIP</th>
                <th className="px-6 py-4">Position</th>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(teacher => (
                <tr key={teacher.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <Link href={`/dashboard/admin/teacher/${teacher.id}`} className="flex items-center gap-3 group/link">
                      <TeacherAvatar name={teacher.full_name} photoUrl={teacher.photo_url} />
                      <div>
                        <p className="font-bold text-gray-800 group-hover/link:text-[#0e8df1] transition-colors">{teacher.full_name}</p>
                        <p className="text-xs text-gray-500">{teacher.email}</p>
                      </div>
                    </Link>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-gray-500">{teacher.teacher_id || '—'}</td>
                  <td className="px-6 py-4 text-gray-700 font-medium">Teacher</td>
                  <td className="px-6 py-4">
                    {teacher.subject ? (
                      <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-bold">{teacher.subject}</span>
                    ) : <span className="text-gray-400">—</span>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <a href={`mailto:${teacher.email}`} className="text-gray-400 hover:text-[#0e8df1] transition-colors"><Mail className="w-4 h-4" /></a>
                      <a href={`https://wa.me/${teacher.phone_number?.replace(/[^0-9]/g, '')}`} target="_blank" className="text-gray-400 hover:text-emerald-600 transition-colors"><Phone className="w-4 h-4" /></a>
                    </div>
                  </td>
                  <td className="px-6 py-4"><StatusBadge status={teacher.status} /></td>
                  <td className="px-6 py-4 text-xs text-gray-500 font-medium">
                    {teacher.joined_date ? new Date(teacher.joined_date).toLocaleDateString('id-ID') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
