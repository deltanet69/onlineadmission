"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"
import { Search, Filter, Eye, CheckCircle, Clock, XCircle, ClipboardCheck, RefreshCw } from "lucide-react"

interface Registration {
  id: string
  student_name: string
  parent_name: string
  class_applied: string
  created_at: string
  status: string
}

function StatusBadge({ status }: { status: string }) {
  const cls =
    status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
    status === 'rejected' ? 'bg-rose-100 text-rose-700' :
    'bg-amber-100 text-amber-700'
  return (
    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${cls}`}>
      {status.replace(/_/g, ' ')}
    </span>
  )
}

export default function AdmissionListPage() {
  const [admissions, setAdmissions] = useState<Registration[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    const supabase = createClient()

    // Initial fetch
    async function fetchAdmissions() {
      const { data } = await supabase
        .from('registrations')
        .select('id, student_name, parent_name, class_applied, created_at, status')
        .order('created_at', { ascending: false })

      if (data) setAdmissions(data)
      setLoading(false)
    }

    fetchAdmissions()

    // Realtime subscription
    const channel = supabase
      .channel('admission-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'registrations' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setAdmissions(prev => [payload.new as Registration, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setAdmissions(prev => prev.map(a => a.id === payload.new.id ? { ...a, ...payload.new } : a))
          } else if (payload.eventType === 'DELETE') {
            setAdmissions(prev => prev.filter(a => a.id !== payload.old.id))
          }
        }
      )
      .subscribe((status) => {
        setIsLive(status === 'SUBSCRIBED')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  // Filter
  const filtered = admissions.filter(adm => {
    const matchSearch = search === "" ||
      adm.student_name.toLowerCase().includes(search.toLowerCase()) ||
      adm.parent_name.toLowerCase().includes(search.toLowerCase()) ||
      adm.id.toLowerCase().includes(search.toLowerCase())

    const matchStatus = statusFilter === "all" || adm.status === statusFilter

    return matchSearch && matchStatus
  })

  // Metrics
  const total = admissions.length
  const approved = admissions.filter(a => a.status === 'approved').length
  const rejected = admissions.filter(a => a.status === 'rejected').length
  const pending = total - approved - rejected

  const stats = [
    { label: "Total Admissions", value: total, icon: ClipboardCheck, color: "bg-[#0e8df1]" },
    { label: "Approved", value: approved, icon: CheckCircle, color: "bg-emerald-500" },
    { label: "Pending", value: pending, icon: Clock, color: "bg-amber-400" },
    { label: "Rejected", value: rejected, icon: XCircle, color: "bg-rose-500" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Admission Data</h2>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-gray-500 text-sm">Manage and verify new student applications</p>
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${isLive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
              {isLive ? 'LIVE' : 'Connecting...'}
            </span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-sm font-semibold text-gray-500 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm w-full sm:w-72 focus:ring-2 focus:ring-[#0e8df1]/20 focus:border-[#0e8df1] transition-all outline-none"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="text-sm border border-gray-200 rounded-lg bg-gray-50 px-3 py-2 outline-none focus:border-[#0e8df1] font-semibold text-gray-700"
              >
                <option value="all">All Status</option>
                <option value="waiting_payment">Waiting Payment</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Reg ID</th>
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Class Applied</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-gray-100 rounded w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length > 0 ? (
                filtered.map((adm) => (
                  <tr key={adm.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <Link href={`/dashboard/admin/admission/${adm.id}`} className="font-mono text-xs text-[#0e8df1] hover:underline uppercase">
                        {adm.id.split('-')[0]}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/dashboard/admin/admission/${adm.id}`} className="group/link">
                        <p className="font-bold text-gray-800 group-hover/link:text-[#0e8df1] transition-colors">{adm.student_name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{adm.parent_name}</p>
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-bold">
                        {adm.class_applied}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-gray-600">
                      {new Date(adm.created_at).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={adm.status} />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Link href={`/dashboard/admin/admission/${adm.id}`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 text-gray-600 hover:bg-[#0e8df1] hover:text-white transition-colors">
                        <Eye className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-medium">
                    No admission data found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
