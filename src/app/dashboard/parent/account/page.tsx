"use client"

import { useState, useEffect } from "react"
import { KeyRound, Mail, Phone, User, CheckCircle2, AlertCircle, Loader2, Save, MapPin } from "lucide-react"
import { updateParentPassword, updateParentProfile } from "./actions"
import { getParentDashboardData } from "../actions"

export default function AccountManagementPage() {
  const [loading, setLoading] = useState(true)
  
  // Profile State
  const [profileForm, setProfileForm] = useState({
    parent_name: "",
    parent_email: "",
    parent_phone: "",
    parent_address: ""
  })
  const [profileSaving, setProfileSaving] = useState(false)
  
  // Password State
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordSaving, setPasswordSaving] = useState(false)
  
  // Feedback
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string, target: 'profile' | 'password' } | null>(null)

  useEffect(() => {
    const fetchProfile = async () => {
      const result = await getParentDashboardData()
      if (result.data) {
        setProfileForm({
          parent_name: result.data.parent_name || "",
          parent_email: result.data.parent_email || "",
          parent_phone: result.data.parent_phone || "",
          parent_address: result.data.parent_address || ""
        })
      }
      setLoading(false)
    }
    fetchProfile()
  }, [])

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileSaving(true)
    setMessage(null)

    const result = await updateParentProfile(profileForm)
    
    if (result.success) {
      setMessage({ type: 'success', text: 'Profil berhasil diperbarui!', target: 'profile' })
    } else {
      setMessage({ type: 'error', text: result.error || 'Gagal memperbarui profil.', target: 'profile' })
    }
    setProfileSaving(false)
  }

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Password tidak cocok.', target: 'password' })
      return
    }
    if (password.length < 6) {
      setMessage({ type: 'error', text: 'Password minimal 6 karakter.', target: 'password' })
      return
    }

    setPasswordSaving(true)
    setMessage(null)

    const result = await updateParentPassword(password)
    
    if (result.success) {
      setMessage({ type: 'success', text: 'Password berhasil diperbarui!', target: 'password' })
      setPassword("")
      setConfirmPassword("")
    } else {
      setMessage({ type: 'error', text: result.error || 'Gagal memperbarui password.', target: 'password' })
    }
    setPasswordSaving(false)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Memuat profil akun...</p>
      </div>
    )
  }

  const inputClass = "w-full pl-11 pr-4 py-3 bg-white border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl outline-none transition-all placeholder:text-gray-300 font-medium text-gray-700"

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Account Management</h2>
        <p className="text-gray-500 mt-1">Kelola informasi pribadi dan perbarui kata sandi portal Anda.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Profile Details Form */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-gray-100 bg-gray-50 flex items-center">
            <User className="w-5 h-5 text-blue-600 mr-2" />
            <h3 className="text-lg font-bold text-gray-800">Profile Details</h3>
          </div>
          
          <form onSubmit={handleProfileUpdate} className="p-6 md:p-8 space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-2xl shadow-lg">
                {profileForm.parent_name?.[0]?.toUpperCase() || 'P'}
              </div>
              <div className="flex-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Nama Lengkap</label>
                <input 
                  type="text"
                  value={profileForm.parent_name}
                  onChange={(e) => setProfileForm({...profileForm, parent_name: e.target.value})}
                  className="w-full text-lg font-bold text-gray-900 bg-transparent border-b border-dashed border-gray-200 focus:border-blue-400 outline-none pb-1"
                  placeholder="Nama Lengkap"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5">
              <div className="relative">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Email Address</label>
                <Mail className="absolute left-4 top-[38px] w-4 h-4 text-gray-400" />
                <input 
                  type="email"
                  value={profileForm.parent_email}
                  onChange={(e) => setProfileForm({...profileForm, parent_email: e.target.value})}
                  className={inputClass}
                  placeholder="Email"
                  required
                />
              </div>

              <div className="relative">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Phone Number</label>
                <Phone className="absolute left-4 top-[38px] w-4 h-4 text-gray-400" />
                <input 
                  type="tel"
                  value={profileForm.parent_phone}
                  onChange={(e) => setProfileForm({...profileForm, parent_phone: e.target.value})}
                  className={inputClass}
                  placeholder="Nomor Telepon"
                  required
                />
              </div>

              <div className="relative">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Resident Address</label>
                <MapPin className="absolute left-4 top-[38px] w-4 h-4 text-gray-400" />
                <textarea 
                  value={profileForm.parent_address}
                  onChange={(e) => setProfileForm({...profileForm, parent_address: e.target.value})}
                  className={`${inputClass} h-24 pt-3 resize-none`}
                  placeholder="Alamat Lengkap"
                  required
                />
              </div>
            </div>

            {message?.target === 'profile' && (
              <div className={`p-4 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                <p className="text-sm font-semibold">{message.text}</p>
              </div>
            )}

            <button 
              type="submit"
              disabled={profileSaving}
              className="w-full bg-[#0c1839] text-white px-4 py-3.5 rounded-xl font-bold hover:opacity-90 transition flex items-center justify-center disabled:opacity-70 shadow-md group"
            >
              {profileSaving ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Menyimpan...</>
              ) : (
                <><Save className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" /> Simpan Perubahan Profil</>
              )}
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-gray-100 bg-gray-50 flex items-center">
            <KeyRound className="w-5 h-5 text-emerald-600 mr-2" />
            <h3 className="text-lg font-bold text-gray-800">Update Password</h3>
          </div>
          <div className="p-6 md:p-8 flex-1">
            <p className="text-sm text-gray-500 mb-8 font-medium bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50">
              Ganti password portal Anda secara berkala untuk menjaga keamanan akun. Gunakan minimal 6 karakter.
            </p>

            <form onSubmit={handlePasswordUpdate} className="space-y-6">
              <div className="relative">
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">New Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="password" 
                    required
                    placeholder="Min. 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass.replace('pl-11', 'pl-11')}
                  />
                </div>
              </div>
              
              <div className="relative">
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">Confirm New Password</label>
                <div className="relative">
                  <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="password" 
                    required
                    placeholder="Ulangi password baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              {message?.target === 'password' && (
                <div className={`p-4 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                  {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                  <p className="text-sm font-semibold">{message.text}</p>
                </div>
              )}

              <button 
                type="submit"
                disabled={passwordSaving}
                className="w-full bg-emerald-600 text-white px-4 py-3.5 rounded-xl font-bold hover:bg-emerald-700 transition flex items-center justify-center disabled:opacity-70 mt-4 shadow-sm group"
              >
                {passwordSaving ? (
                  <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Memproses...</>
                ) : (
                  <><KeyRound className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" /> Perbarui Password</>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
