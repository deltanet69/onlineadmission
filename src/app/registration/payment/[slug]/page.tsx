"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { CheckCircle2, UploadCloud, AlertTriangle, Clock, Building2, ChevronRight } from "lucide-react"
import Link from "next/link"

export default function PaymentUploadPage() {
  const { slug } = useParams()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [timeLeft, setTimeLeft] = useState<string>("")

  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    async function fetchData() {
      if (!slug) return

      const supabase = createClient()
      const { data: reg, error: err } = await supabase
        .from('registrations')
        .select('*')
        .eq('payment_slug', slug)
        .single()

      if (err || !reg) {
        setError("Invalid payment link.")
        setLoading(false)
        return
      }

      const deadline = new Date(reg.payment_deadline)
      if (new Date() > deadline) {
        setError("This payment link has expired. The 24-hour window has passed. Please contact the administrator.")
        setLoading(false)
        return
      }

      if (reg.payment_proof_url) {
        setSuccess(true)
      }

      setData(reg)
      setLoading(false)

      // Start countdown
      const timer = setInterval(() => {
        const now = new Date().getTime()
        const distance = deadline.getTime() - now

        if (distance < 0) {
          clearInterval(timer)
          setError("This payment link has expired. The 24-hour window has passed. Please contact the administrator.")
        } else {
          const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
          const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))
          const seconds = Math.floor((distance % (1000 * 60)) / 1000)
          setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`)
        }
      }, 1000)

      return () => clearInterval(timer)
    }
    fetchData()
  }, [slug])

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    const supabase = createClient()

    // Upload file
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('payment_proofs')
      .upload(`public/${fileName}`, file, { upsert: true })

    if (uploadError) {
      alert("Failed to upload: " + uploadError.message)
      setUploading(false)
      return
    }

    // Update DB
    const { error: updateError } = await supabase
      .from('registrations')
      .update({ payment_proof_url: uploadData.path })
      .eq('id', data.id)

    setUploading(false)
    if (updateError) {
      alert("Failed to update status: " + updateError.message)
    } else {
      setSuccess(true)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-200 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-3">Access Denied</h2>
          <p className="text-slate-600 mb-8">{error}</p>
          <a href="/" className="inline-flex bg-slate-100 text-slate-700 px-6 py-3 rounded-xl font-semibold hover:bg-slate-200 transition-colors">
            Return Home
          </a>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen  flex items-center justify-center p-6">
        <div className="bg-white p-10 rounded-3xl shadow-xl border border-emerald-100 max-w-lg w-full text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 mb-3 relative z-10">Verification in Progress</h2>
          <p className="text-slate-600 mb-8 leading-relaxed relative z-10">
            We have successfully received your payment proof! Our administrator is currently validating your transaction. You will receive an email once it is approved.
          </p>
          <Link href="/login" className="inline-flex bg-[#0c1839] text-white px-8 py-3 rounded-full font-semibold hover:bg-blue-900 transition-shadow shadow-md relative z-10 hover:-translate-y-0.5 transform">
            Go to Login Portal
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen  flex flex-col items-center justify-center py-12 px-4 sm:px-6">
      <div className="max-w-3xl w-full">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-10">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Payment Confirmation</h1>
          <p className="text-slate-600 text-sm sm:text-base">Please upload your payment receipt to complete the registration.</p>
        </div>

        <div className="bg-white rounded-2xl sm:rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden flex flex-col md:flex-row">
          {/* Top / Left: Info Panel */}
          <div className="md:w-5/12 bg-gradient-to-br from-[#0c1839] to-blue-900 p-6 sm:p-8 text-white flex flex-col justify-between gap-6">
            {/* Timer */}
            <div className="inline-flex flex-col bg-white/10 text-blue-100 rounded-2xl p-4 relative overflow-hidden">
              <div className="flex items-center text-xs font-semibold tracking-wider uppercase mb-1">
                <Clock className="w-3 h-3 mr-2" /> 24-Hour Limited Link
              </div>
              {timeLeft ? (
                <div className="text-2xl sm:text-3xl font-mono text-emerald-400 font-bold tracking-widest">
                  {timeLeft}
                </div>
              ) : (
                <div className="text-xl font-mono text-white/50 animate-pulse">Calculating...</div>
              )}
            </div>

            {/* Registration Details — horizontal on mobile */}
            <div>
              <h2 className="text-base sm:text-xl font-bold mb-4 opacity-90">Registration Details</h2>
              <div className="grid grid-cols-2 md:grid-cols-1 gap-4">
                <div>
                  <p className="text-blue-200/70 text-xs uppercase tracking-wider font-semibold">Registrant</p>
                  <p className="font-medium text-sm sm:text-base">{data.parent_name}</p>
                </div>
                <div>
                  <p className="text-blue-200/70 text-xs uppercase tracking-wider font-semibold">Student</p>
                  <p className="font-medium text-sm sm:text-base">{data.student_name}</p>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <p className="text-blue-200/70 text-xs uppercase tracking-wider font-semibold">Reg ID</p>
                  <p className="font-mono text-xs opacity-70 break-all">{data.id}</p>
                </div>
              </div>
            </div>

            {/* Total */}
            <div className="pt-4 border-t border-white/10">
              <p className="text-blue-200/70 text-xs uppercase tracking-wider font-semibold mb-1">Total Amount Expected</p>
              <p className="font-bold text-2xl sm:text-3xl text-emerald-400">Rp {Number(data.total_payment).toLocaleString('id-ID')}</p>
              <p className="text-xs text-blue-200 mt-1">Paid to: <span className="font-bold">{data.payment_bank}</span></p>
            </div>
          </div>

          {/* Right Side: Upload Form */}
          <div className="md:w-7/12 p-8 md:p-10 flex flex-col justify-center bg-white">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Upload Proof of Transfer</h3>

            <div className={`h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer relative transition-all duration-300 ${file ? 'border-emerald-400 bg-emerald-50 scale-[1.02]' : 'border-slate-300 bg-slate-50 hover:border-[#0c1839] hover:bg-slate-100'}`}>
              <input
                type="file"
                onChange={e => setFile(e.target.files?.[0] || null)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                accept="image/*,.pdf"
              />
              {!file ? (
                <div className="space-y-3 px-6 transform transition-transform">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <UploadCloud className="w-8 h-8 text-[#0c1839]" />
                  </div>
                  <p className="text-sm text-slate-700 font-bold">Click or drag file to upload</p>
                  <p className="text-xs text-slate-500">Supports JPG, PNG, PDF (Max 5MB)</p>
                </div>
              ) : (
                <div className="space-y-3 px-6 animate-in zoom-in duration-300">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                  </div>
                  <span className="text-sm font-bold text-slate-800">{file.name}</span>
                  <p className="text-xs text-emerald-600 font-medium">Ready to submit!</p>
                </div>
              )}
            </div>

            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="mt-8 w-full bg-[#0c1839] text-white py-4 rounded-xl font-bold hover:bg-blue-900 transition-all disabled:opacity-50 flex items-center justify-center group"
            >
              {uploading ? (
                <span className="flex items-center">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3"></div>
                  Uploading...
                </span>
              ) : (
                <span className="flex items-center">
                  Confirm Payment
                  <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
