'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  const executeLogin = async (loginEmail: string, loginPass: string) => {
    setLoading(true)
    setError(null)
    setEmail(loginEmail)
    setPassword(loginPass)

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPass,
    })

    let userRecord = authData?.user

    // Fallback: Jika Auth gagal, cek apakah ini parent yang baru mendaftar
    if (authError || !userRecord) {
      // Cari di tabel registrations
      const { data: regCheck } = await supabase
        .from('registrations')
        .select('id, temp_password')
        .eq('parent_email', loginEmail)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (regCheck && regCheck.temp_password === loginPass) {
        // Coba buat akun
        const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
          email: loginEmail,
          password: loginPass,
        })

        if (signUpErr) {
          setError(signUpErr.message)
          setLoading(false)
          return
        }

        userRecord = signUpData.user

        // Buat profile sebagai parent jika berhasil
        if (userRecord) {
          await supabase.from('profiles').upsert({
            id: userRecord.id,
            email: loginEmail,
            role: 'parent',
            full_name: 'Parent'
          })
        }
      } else {
        // Jika tidak ada di registrasi atau password salah
        setError(authError?.message || 'Invalid login credentials')
        setLoading(false)
        return
      }
    }

    if (!userRecord) {
      setError('Gagal mendapatkan data user.')
      setLoading(false)
      return
    }

    // Ambil Role dari tabel profiles
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userRecord.id)
      .single()

    if (profileError || !profile) {
      setError('Gagal mengambil profil/role pengguna.')
      setLoading(false)
      return
    }

    // Redirect sesuai role
    const validRoles = ['admin', 'teacher', 'student', 'parent']
    if (validRoles.includes(profile.role)) {
      window.location.href = `/dashboard/${profile.role}`
    } else {
      setError('Role pengguna tidak valid.')
      setLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    await executeLogin(email, password)
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center p-4"
      style={{
        backgroundImage: "url('/loginbg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Dark overlay for better readability if needed */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-white/10 p-10 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] backdrop-blur-xl border border-white/20">

        {/* <div className="mb-8 flex justify-center">
          <img src="/logo.png" alt="JACOS Logo" className="h-16 object-contain drop-shadow-md" />
        </div> */}

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">JACOS Login</h1>
          <p className="text-gray-200 text-sm">Please sign in to your account</p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-500/20 backdrop-blur-md border border-red-500/50 p-4 text-sm text-white shadow-inner">
            <div className="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-100">Email Address</label>
            <input
              type="email"
              required
              placeholder="Enter your email"
              className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:bg-white/20 transition-all duration-300"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-100">Password</label>
            <input
              type="password"
              required
              placeholder="Enter your password"
              className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:bg-white/20 transition-all duration-300"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600/90 hover:bg-blue-600 px-4 py-3.5 font-semibold text-white shadow-lg backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-400/50 disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Signing In...</span>
              </div>
            ) : 'Sign In'}
          </button>
        </form>

        <div className="mt-10">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/20"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-wider">
              <span className="bg-transparent px-3 text-white/60 font-medium">Auto Login (Test Only)</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => executeLogin('admin@jacos.id', 'jacosadmin123')}
              disabled={loading}
              className="rounded-lg bg-white/10 border border-white/10 px-4 py-2.5 text-sm font-medium text-white shadow-sm backdrop-blur-sm hover:bg-white/20 transition-all duration-300 disabled:opacity-50"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => executeLogin('parent@jacos.id', 'jacosadmin123')}
              disabled={loading}
              className="rounded-lg bg-white/10 border border-white/10 px-4 py-2.5 text-sm font-medium text-white shadow-sm backdrop-blur-sm hover:bg-white/20 transition-all duration-300 disabled:opacity-50"
            >
              Parent
            </button>
            <button
              type="button"
              onClick={() => executeLogin('student@jacos.id', 'jacosadmin123')}
              disabled={loading}
              className="rounded-lg bg-white/10 border border-white/10 px-4 py-2.5 text-sm font-medium text-white shadow-sm backdrop-blur-sm hover:bg-white/20 transition-all duration-300 disabled:opacity-50"
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => executeLogin('teachers@jacos.id', 'jacosadmin123')}
              disabled={loading}
              className="rounded-lg bg-white/10 border border-white/10 px-4 py-2.5 text-sm font-medium text-white shadow-sm backdrop-blur-sm hover:bg-white/20 transition-all duration-300 disabled:opacity-50"
            >
              Teacher
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
