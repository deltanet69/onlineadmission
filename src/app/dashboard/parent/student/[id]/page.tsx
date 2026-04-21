"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { User, Copy, Mail, Phone, MapPin, Building2, Calendar, CreditCard, ShieldCheck, ChevronLeft, Loader2 } from "lucide-react"

export default function StudentDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStudentData = async () => {
      const supabase = createClient()
      const { data: reg, error } = await supabase
        .from("registrations")
        .select("*")
        .eq("id", id)
        .single()

      if (reg) {
        setData(reg)
      }
      setLoading(false)
    }

    if (id) {
      fetchStudentData()
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Memuat data student...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <User className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-700">Student tidak ditemukan</h2>
        <button onClick={() => router.back()} className="mt-6 px-6 py-2 bg-blue-600 justify-center text-white rounded-lg hover:bg-blue-700">
          Kembali
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.back()}
            className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-blue-600 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Student Detail</h1>
            <p className="text-gray-500 text-sm">Informasi pendaftaran dan profil siswa</p>
          </div>
        </div>
        
        <span className="px-4 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-lg border border-blue-100 text-sm">
          {data.class_applied}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Card */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm relative overflow-hidden">
            <div className="absolute inset-0 h-32 bg-gradient-to-br from-[#0c1839] to-blue-800"></div>
            <div className="relative z-10 flex flex-col items-center mt-8">
              <div className="w-24 h-24 bg-white rounded-full p-1.5 shadow-lg mb-4">
                <div className="w-full h-full bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-3xl font-bold text-blue-600">{data.student_name[0]}</span>
                </div>
              </div>
              <h2 className="text-xl font-bold text-gray-900 text-center">{data.student_name}</h2>
              <p className="text-sm text-gray-500 mt-1 uppercase tracking-wider font-semibold">{data.class_applied}</p>

              <div className="w-full mt-6 space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Tanggal Lahir</p>
                    <p className="text-sm font-medium text-gray-900">{data.date_of_birth ? new Date(data.date_of_birth).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Belum diisi'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Status Admisi</p>
                    <p className="text-sm font-bold text-emerald-600">{data.status === 'approved' ? 'Terdaftar' : data.status.replace('_', ' ')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {/* Parent Info */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex items-center">
              <User className="w-5 h-5 text-indigo-600 mr-2" />
              <h3 className="text-base font-bold text-gray-900">Data Orang Tua / Wali</h3>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
              <div>
                <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">Nama Lengkap</p>
                <p className="text-base font-medium text-gray-900">{data.parent_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">Email Utama</p>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <p className="text-base font-medium text-gray-900">{data.parent_email}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">Nomor WhatsApp</p>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <p className="text-base font-medium text-gray-900">{data.parent_phone}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">Alamat Lengkap</p>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
                  <p className="text-base font-medium text-gray-900">{data.parent_address || 'Belum diisi'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Registration Info */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
              <div className="flex items-center">
                <Building2 className="w-5 h-5 text-blue-600 mr-2" />
                <h3 className="text-base font-bold text-gray-900">Informasi Pendaftaran</h3>
              </div>
              <p className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-1 rounded-md">{data.id}</p>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
              <div>
                <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">Tanggal Daftar</p>
                <p className="text-base font-medium text-gray-900">{new Date(data.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">Total Biaya</p>
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-500" />
                  <p className="text-base font-bold text-emerald-600">Rp {Number(data.total_payment).toLocaleString('id-ID')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
