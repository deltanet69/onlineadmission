import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft, User, Mail, Phone, MapPin, Calendar,
  GraduationCap, FileText, ExternalLink, Edit, BookOpen
} from "lucide-react"

export const dynamic = 'force-dynamic'

function Section({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100">
        <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
          <Icon className="w-4 h-4 text-[#0e8df1]" />
        </div>
        <h3 className="font-extrabold text-gray-800">{title}</h3>
      </div>
      {children}
    </div>
  )
}

function Field({ label, value, mono = false }: { label: string; value?: string | null; mono?: boolean }) {
  return (
    <div className="py-2.5 border-b border-slate-50 last:border-b-0 flex justify-between items-start gap-4">
      <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider whitespace-nowrap">{label}</span>
      <span className={`text-sm font-bold text-gray-800 text-right ${mono ? 'font-mono' : ''}`}>{value || '—'}</span>
    </div>
  )
}

function StudentAvatar({ name }: { name: string }) {
  const initials = name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'
  const colors = ['from-violet-500 to-purple-700', 'from-pink-500 to-rose-600', 'from-emerald-500 to-teal-600', 'from-[#0e8df1] to-blue-700', 'from-amber-500 to-orange-600']
  const colorIdx = name?.charCodeAt(0) % colors.length || 0
  return (
    <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${colors[colorIdx]} flex items-center justify-center text-white font-bold text-3xl shadow-lg border-4 border-white`}>
      {initials}
    </div>
  )
}

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch student with class join
  const { data: student, error } = await supabase
    .from('students')
    .select(`id, student_id, full_name, nickname, date_of_birth, place_of_birth, gender, religion, class_applied, class_id, parent_email, parent_phone, status, registration_id, created_at, classes ( id, class_name )`)
    .eq('id', id)
    .single()

  if (error || !student) {
    console.error('Student fetch error:', error)
    notFound()
  }

  // Fetch original registration data
  const { data: reg } = student.registration_id
    ? await supabase.from('registrations').select('*').eq('id', student.registration_id).single()
    : { data: null }

  const statusStyle: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    inactive: 'bg-rose-100 text-rose-700 border-rose-200',
    graduated: 'bg-blue-100 text-blue-700 border-blue-200',
    suspended: 'bg-amber-100 text-amber-700 border-amber-200',
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/student"
          className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-extrabold text-gray-800">{student.full_name}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{(student.classes as any)?.class_name || student.class_applied || 'No Class Assigned'}</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className={`px-3 py-1 text-xs font-bold rounded-full border capitalize ${statusStyle[student.status] || 'bg-gray-100 text-gray-700'}`}>
            {student.status}
          </span>
          <Link href={`/dashboard/admin/student/${id}/edit`}
            className="flex items-center px-4 py-2 bg-[#0e8df1] text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-colors shadow-sm shadow-blue-200">
            <Edit className="w-4 h-4 mr-2" /> Edit
          </Link>
        </div>
      </div>

      {/* Hero Card */}
      <div className="bg-gradient-to-r from-[#0c1839] to-blue-900 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 blur-3xl -mr-20 -mt-20" />
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center relative z-10">
          <StudentAvatar name={student.full_name} />
          <div className="flex-1">
            <h3 className="text-2xl font-extrabold">{student.full_name}</h3>
            {student.nickname && <p className="text-blue-200 mt-0.5 text-sm">"{student.nickname}"</p>}
            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-sm">
              <span className="flex items-center gap-1.5 text-blue-200">
                <GraduationCap className="w-4 h-4" />
                {(student.classes as any)?.class_name || student.class_applied || 'No Class'}
              </span>
              {student.date_of_birth && (
                <span className="flex items-center gap-1.5 text-blue-200">
                  <Calendar className="w-4 h-4" />
                  {new Date(student.date_of_birth).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              )}
            </div>
            {student.registration_id && (
              <div className="mt-4">
                <Link href={`/dashboard/admin/admission/${student.registration_id}`}
                  className="inline-flex items-center gap-2 text-xs font-bold bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors">
                  <FileText className="w-3.5 h-3.5" />
                  View Original Admission
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>

          {/* Class Assignment Info */}
          <div className="bg-white/10 rounded-xl p-4 min-w-[160px]">
            <p className="text-blue-200/70 text-xs font-bold uppercase tracking-wider mb-2">Class</p>
            <p className="font-extrabold text-lg">{(student.classes as any)?.class_name || '—'}</p>
            {!student.class_id && student.class_applied && (
              <p className="text-xs text-amber-300 mt-1.5">⚠ Using applied class</p>
            )}
          </div>
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Student Info */}
        <Section title="Student Information" icon={User}>
          <Field label="Student ID" value={student.student_id} mono />
          <Field label="Full Name" value={student.full_name} />
          <Field label="Nickname" value={student.nickname} />
          <Field label="Date of Birth" value={student.date_of_birth
            ? new Date(student.date_of_birth).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })
            : null} />
          <Field label="Place of Birth" value={student.place_of_birth} />
          <Field label="Gender" value={student.gender} />
          <Field label="Religion" value={student.religion} />
          <Field label="Class Applied" value={student.class_applied} />
          <Field label="Assigned Class" value={(student.classes as any)?.class_name} />
          <Field label="Status" value={student.status} />
          <Field label="Enrolled Since" value={student.created_at
            ? new Date(student.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })
            : null} />
          <Field label="Registration ID" value={student.registration_id} mono />
        </Section>

        {/* Parent / Guardian Info */}
        <Section title="Parent / Guardian" icon={User}>
          <Field label="Email" value={student.parent_email} />
          <Field label="Phone / WA" value={student.parent_phone} />
        </Section>
      </div>

      {/* Registration Data Section — only if admission record exists */}
      {reg && (
        <Section title="Admission Data" icon={FileText}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
            <Field label="Payment Bank" value={reg.payment_bank} />
            <Field label="Unique Code" value={reg.unique_code ? `#${reg.unique_code}` : null} />
            <Field label="Total Payment" value={reg.total_payment ? `Rp ${Number(reg.total_payment).toLocaleString('id-ID')}` : null} />
            <Field label="Payment Status" value={reg.status} />
            <Field label="Registration Date" value={new Date(reg.created_at).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} />
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100">
            <Link href={`/dashboard/admin/admission/${student.registration_id}`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0e8df1]/10 hover:bg-[#0e8df1]/20 text-[#0e8df1] rounded-xl text-sm font-bold transition-colors">
              <ExternalLink className="w-4 h-4" />
              Open Full Admission Detail
            </Link>
          </div>
        </Section>
      )}
    </div>
  )
}
