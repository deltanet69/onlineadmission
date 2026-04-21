import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft, User, Mail, Phone, MapPin, Calendar, Briefcase, Heart,
  GraduationCap, FileText, Camera, Link2, Share2,
  Download, ExternalLink, Scale, BookOpen, Globe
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

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="py-2.5 border-b border-slate-50 last:border-b-0 flex justify-between items-start gap-4">
      <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider whitespace-nowrap">{label}</span>
      <span className="text-sm font-bold text-gray-800 text-right">{value || '—'}</span>
    </div>
  )
}

function TeacherAvatar({ name, photoUrl }: { name: string; photoUrl?: string | null }) {
  const initials = name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'
  return photoUrl ? (
    <img src={photoUrl} alt={name} className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg" />
  ) : (
    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#0e8df1] to-blue-700 flex items-center justify-center text-white font-bold text-3xl shadow-lg border-4 border-white">
      {initials}
    </div>
  )
}

export default async function TeacherDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch teacher base data first (separate from joins for safety)
  const { data: teacher, error } = await supabase
    .from('teachers')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !teacher) {
    console.error('Teacher fetch error:', error)
    notFound()
  }

  // Fetch related data separately — safe even if tables are empty
  const { data: assignments } = await supabase
    .from('teacher_assignments')
    .select('classes ( class_name ), subjects ( name )')
    .eq('teacher_id', id)

  const { data: documents } = await supabase
    .from('teacher_documents')
    .select('id, document_name, document_url, file_type, uploaded_at')
    .eq('teacher_id', id)

  const { data: socialMedia } = await supabase
    .from('teacher_social_media')
    .select('platform, url, username')
    .eq('teacher_id', id)

  const socialMap = (socialMedia || []).reduce((acc: any, s: any) => {
    if (s.platform) acc[s.platform.toLowerCase()] = s.url
    return acc
  }, {})

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Back */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/admin/teacher"
          className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-extrabold text-gray-800">{teacher.full_name}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{teacher.teacher_id || 'Teacher'}</p>
        </div>
        <Link
          href={`/dashboard/admin/teacher/${id}/edit`}
          className="ml-auto flex items-center px-4 py-2 bg-[#0e8df1] text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-colors shadow-sm shadow-blue-200"
        >
          Edit Profile
        </Link>
      </div>

      {/* Profile Hero Card */}
      <div className="bg-gradient-to-r from-[#0c1839] to-blue-900 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 blur-3xl -mr-20 -mt-20" />
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center relative z-10">
          <TeacherAvatar name={teacher.full_name} photoUrl={teacher.photo_url} />
          <div className="flex-1">
            <h3 className="text-2xl font-extrabold">{teacher.full_name}</h3>
            {teacher.nickname && <p className="text-blue-200 mt-0.5 text-sm">"{teacher.nickname}"</p>}
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm">
              {teacher.email && (
                <a href={`mailto:${teacher.email}`} className="flex items-center gap-1.5 text-blue-200 hover:text-white transition-colors">
                  <Mail className="w-4 h-4" /> {teacher.email}
                </a>
              )}
              {teacher.phone_number && (
                <a href={`https://wa.me/${teacher.phone_number?.replace(/[^0-9]/g, '')}`} target="_blank" className="flex items-center gap-1.5 text-blue-200 hover:text-white transition-colors">
                  <Phone className="w-4 h-4" /> {teacher.phone_number}
                </a>
              )}
            </div>
          </div>

          {/* Class Assignments */}
          {(assignments || []).length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-blue-200/70 text-xs font-bold uppercase tracking-wider mb-1">Assigned Classes</p>
              {(assignments as any[]).map((a: any, i: number) => (
                <div key={i} className="bg-white/10 rounded-lg px-3 py-1.5 text-sm">
                  <span className="font-bold">{a.classes?.class_name || '—'}</span>
                  {a.subjects?.name && <span className="text-blue-200 ml-2">· {a.subjects.name}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Teacher Information */}
        <Section title="Teacher Information" icon={User}>
          <Field label="Teacher ID" value={teacher.teacher_id} />
          <Field label="Email" value={teacher.email} />
          <Field label="Phone / WA" value={teacher.phone_number} />
          <Field label="Date of Birth" value={teacher.date_of_birth ? new Date(teacher.date_of_birth).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) : null} />
          <Field label="Place of Birth" value={teacher.place_of_birth} />
          <Field label="Gender" value={teacher.gender} />
          <Field label="Joined Date" value={teacher.joined_date ? new Date(teacher.joined_date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) : null} />
          <Field label="Status" value={teacher.status} />
          <Field label="Address" value={teacher.address} />
        </Section>

        {/* Profile Information */}
        <Section title="Profile Information" icon={Briefcase}>
          <Field label="Marital Status" value={teacher.marital_status} />
          <Field label="Qualification" value={teacher.qualification} />
          <Field label="Education" value={teacher.education} />
          <Field label="Experience" value={teacher.experience} />
        </Section>

        {/* Medical Details */}
        <Section title="Medical Details" icon={Heart}>
          <Field label="Blood Group" value={teacher.blood_group} />
          <Field label="Height" value={teacher.height ? `${teacher.height} cm` : null} />
          <Field label="Weight" value={teacher.weight ? `${teacher.weight} kg` : null} />
        </Section>

        {/* Social Media */}
        <Section title="Social Media" icon={Globe}>
          {socialMap.instagram && (
            <a href={socialMap.instagram} target="_blank" className="flex items-center gap-3 py-2.5 border-b border-slate-50 hover:text-[#0e8df1] transition-colors">
              <Camera className="w-5 h-5 text-pink-500" />
              <span className="text-sm font-semibold text-gray-700">Instagram</span>
              <ExternalLink className="w-3 h-3 text-gray-400 ml-auto" />
            </a>
          )}
          {socialMap.linkedin && (
            <a href={socialMap.linkedin} target="_blank" className="flex items-center gap-3 py-2.5 border-b border-slate-50 hover:text-[#0e8df1] transition-colors">
              <Link2 className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-semibold text-gray-700">LinkedIn</span>
              <ExternalLink className="w-3 h-3 text-gray-400 ml-auto" />
            </a>
          )}
          {socialMap.facebook && (
            <a href={socialMap.facebook} target="_blank" className="flex items-center gap-3 py-2.5 hover:text-[#0e8df1] transition-colors">
              <Share2 className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-semibold text-gray-700">Facebook</span>
              <ExternalLink className="w-3 h-3 text-gray-400 ml-auto" />
            </a>
          )}
          {!socialMap.instagram && !socialMap.linkedin && !socialMap.facebook && (
            <p className="text-sm text-gray-400 py-2">No social media linked.</p>
          )}
        </Section>
      </div>

      {/* Documents */}
      <Section title="Documents" icon={FileText}>
        {(documents || []).length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(documents as any[]).map((doc: any) => (
              <div key={doc.id} className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl hover:border-blue-100 hover:bg-blue-50/30 transition-all group">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-[#0e8df1]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-800 truncate">{doc.document_name}</p>
                  <p className="text-xs text-gray-500">{doc.file_type || ''} · {new Date(doc.uploaded_at).toLocaleDateString('id-ID')}</p>
                </div>
                <a href={doc.document_url} download
                  className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-[#0e8df1] hover:text-white hover:border-[#0e8df1] transition-all opacity-0 group-hover:opacity-100 shadow-sm">
                  <Download className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">No documents uploaded.</p>
        )}
      </Section>
    </div>
  )
}
