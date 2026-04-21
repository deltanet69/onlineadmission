"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Save, Loader2, User } from "lucide-react"

function FormField({ label, name, type = "text", value, onChange, required = false, options, placeholder }: {
  label: string; name: string; type?: string; value: string; onChange: (v: string) => void; required?: boolean; options?: string[]; placeholder?: string
}) {
  if (options) {
    return (
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
          {label}{required && <span className="text-red-400 ml-1">*</span>}
        </label>
        <select value={value} onChange={e => onChange(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-[#0e8df1]/20 focus:border-[#0e8df1] outline-none transition-all font-medium text-gray-700">
          <option value="">— Pilih {label} —</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    )
  }
  return (
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
        {label}{required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-[#0e8df1]/20 focus:border-[#0e8df1] outline-none transition-all"
      />
    </div>
  )
}

export default function AddTeacherPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    teacher_id: "",
    full_name: "",
    nickname: "",
    email: "",
    phone_number: "",
    gender: "",
    date_of_birth: "",
    place_of_birth: "",
    joined_date: "",
    address: "",
    status: "active",
    marital_status: "",
    qualification: "",
    education: "",
    experience: "",
    blood_group: "",
    height: "",
    weight: "",
  })

  const set = (field: string) => (val: string) => setForm(p => ({ ...p, [field]: val }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    const supabase = createClient()

    const payload: Record<string, any> = {
      full_name: form.full_name,
      email: form.email,
      phone_number: form.phone_number || null,
      address: form.address || null,
      status: form.status || 'active',
      qualification: form.qualification || null,
      education: form.education || null,
      experience: form.experience || null,
      // optional fields - send null if empty to avoid constraint errors
      teacher_id: form.teacher_id || null,
      nickname: form.nickname || null,
      gender: form.gender || null,
      date_of_birth: form.date_of_birth || null,
      place_of_birth: form.place_of_birth || null,
      joined_date: form.joined_date || null,
      marital_status: form.marital_status || null,
      blood_group: form.blood_group || null,
      height: form.height ? parseInt(form.height) : null,
      weight: form.weight ? parseInt(form.weight) : null,
    }

    const { data, error: err } = await supabase
      .from('teachers')
      .insert([payload])
      .select()
      .single()

    setSaving(false)
    if (err) { setError(err.message); return }
    router.push(`/dashboard/admin/teacher/${data.id}`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/teacher" className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-extrabold text-gray-800">Add New Teacher</h2>
          <p className="text-sm text-gray-500 mt-0.5">Fill in the teacher's complete profile below</p>
        </div>
        <button type="submit" disabled={saving} className="ml-auto flex items-center px-5 py-2.5 bg-[#0e8df1] hover:bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200 transition-all disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Teacher
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Teacher Information */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
            <User className="w-4 h-4 text-[#0e8df1]" />
          </div>
          <h3 className="font-extrabold text-gray-800">Teacher Information</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Full Name" name="full_name" value={form.full_name} onChange={set("full_name")} required />
          <FormField label="Nickname" name="nickname" value={form.nickname} onChange={set("nickname")} placeholder="Optional" />
          <FormField label="Teacher ID" name="teacher_id" value={form.teacher_id} onChange={set("teacher_id")} placeholder="e.g. TCH-001" />
          <FormField label="Email" name="email" type="email" value={form.email} onChange={set("email")} required />
          <FormField label="Phone / WhatsApp" name="phone_number" value={form.phone_number} onChange={set("phone_number")} placeholder="08xxxxxxxxxx" />
          <FormField label="Gender" name="gender" value={form.gender} onChange={set("gender")} options={["Laki-laki", "Perempuan"]} />
          <FormField label="Date of Birth" name="date_of_birth" type="date" value={form.date_of_birth} onChange={set("date_of_birth")} />
          <FormField label="Place of Birth" name="place_of_birth" value={form.place_of_birth} onChange={set("place_of_birth")} placeholder="e.g. Jakarta" />
          <FormField label="Joined Date" name="joined_date" type="date" value={form.joined_date} onChange={set("joined_date")} />
          <FormField label="Status" name="status" value={form.status} onChange={set("status")} options={["active", "inactive", "on_leave"]} />
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Address</label>
            <textarea value={form.address} onChange={e => set("address")(e.target.value)} rows={2}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-[#0e8df1]/20 focus:border-[#0e8df1] outline-none transition-all resize-none" />
          </div>
        </div>
      </div>

      {/* Profile Information */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h3 className="font-extrabold text-gray-800 mb-5 pb-4 border-b border-slate-100">Profile Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Marital Status" name="marital_status" value={form.marital_status} onChange={set("marital_status")} options={["Single", "Married", "Other"]} />
          <FormField label="Qualification" name="qualification" value={form.qualification} onChange={set("qualification")} placeholder="e.g. S1, S2" />
          <FormField label="Education" name="education" value={form.education} onChange={set("education")} placeholder="e.g. UIN Jakarta" />
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Experience</label>
            <textarea value={form.experience} onChange={e => set("experience")(e.target.value)} rows={2}
              placeholder="Brief description of teaching experience..."
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-[#0e8df1]/20 focus:border-[#0e8df1] outline-none transition-all resize-none" />
          </div>
        </div>
      </div>

      {/* Medical Details */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h3 className="font-extrabold text-gray-800 mb-5 pb-4 border-b border-slate-100">Medical Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField label="Blood Group" name="blood_group" value={form.blood_group} onChange={set("blood_group")} options={["A", "B", "AB", "O", "Unknown"]} />
          <FormField label="Height (cm)" name="height" type="number" value={form.height} onChange={set("height")} placeholder="e.g. 170" />
          <FormField label="Weight (kg)" name="weight" type="number" value={form.weight} onChange={set("weight")} placeholder="e.g. 65" />
        </div>
      </div>
    </form>
  )
}
