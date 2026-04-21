"use client"

import { useEffect, useState, useRef } from "react"
import {
  CheckCircle2,
  Clock,
  FileDown,
  Receipt,
  AlertCircle,
  Loader2,
  CreditCard,
  Building2,
  User,
  GraduationCap,
  CalendarDays,
  Hash,
  BadgeCheck,
  XCircle,
  Hourglass,
  UploadCloud,
  ChevronRight,
} from "lucide-react"

import { createClient } from "@/lib/supabase/client"

interface Registration {
  id: string
  parent_name: string
  parent_email: string
  parent_phone: string
  student_name: string
  class_applied: string
  payment_bank: string
  unique_code: string
  total_payment: number
  status: string
  created_at: string
  payment_proof_url: string | null
  payment_slug: string
}

import { getPaymentHistory } from "./actions"

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  approved: { label: "Verified", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: CheckCircle2 },
  pending_verification: { label: "Pending Verification", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", icon: Hourglass },
  waiting_payment: { label: "Waiting Payment", color: "text-blue-700", bg: "bg-blue-50 border-blue-200", icon: Clock },
  rejected: { label: "Rejected", color: "text-red-700", bg: "bg-red-50 border-red-200", icon: XCircle },
}

function getStatusConfig(status: string) {
  return STATUS_CONFIG[status] ?? { label: status, color: "text-gray-700", bg: "bg-gray-50 border-gray-200", icon: AlertCircle }
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
}

// ==== RECEIPT COMPONENT ====
function ReceiptDocument({ reg }: { reg: Registration }) {
  const statusCfg = getStatusConfig(reg.status)
  const StatusIcon = statusCfg.icon

  return (
    <div
      id="receipt-print-area"
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        backgroundColor: "#ffffff",
        width: "794px",
        minHeight: "1123px",
        margin: "0 auto",
        padding: "0",
        color: "#0f172a",
      }}
    >
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #0c1839 0%, #1e3a8a 100%)", padding: "40px 48px 32px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-40px", right: "-40px", width: "200px", height: "200px", borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
        <div style={{ position: "absolute", bottom: "-60px", right: "120px", width: "150px", height: "150px", borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
              <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: "10px", padding: "8px 14px", fontSize: "14px", fontWeight: 800, color: "#fff", letterSpacing: "2px" }}>
                JACOS
              </div>
            </div>
            <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "12px", fontWeight: 500, letterSpacing: "0.5px" }}>
              Jakarta Cosmopolite Islamic School
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", fontWeight: 600, letterSpacing: "2px", textTransform: "uppercase", marginBottom: "4px" }}>
              Payment Receipt
            </div>
            <div style={{ fontSize: "20px", fontWeight: 800, color: "#ffffff", letterSpacing: "1px" }}>
              #{reg.id.slice(0, 8).toUpperCase()}
            </div>
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", marginTop: "4px" }}>
              {formatDate(reg.created_at)}
            </div>
          </div>
        </div>
      </div>

      {/* Status Banner */}
      <div style={{ background: reg.status === "approved" ? "#f0fdf4" : "#fffbeb", borderBottom: `3px solid ${reg.status === "approved" ? "#86efac" : "#fde68a"}`, padding: "16px 48px", display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: reg.status === "approved" ? "#dcfce7" : "#fef3c7", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span style={{ fontSize: "18px" }}>{reg.status === "approved" ? "✓" : "⏳"}</span>
        </div>
        <div>
          <div style={{ fontSize: "14px", fontWeight: 700, color: reg.status === "approved" ? "#15803d" : "#92400e" }}>
            {statusCfg.label}
          </div>
          <div style={{ fontSize: "12px", color: reg.status === "approved" ? "#166534" : "#78350f", marginTop: "2px" }}>
            {reg.status === "approved"
              ? "Payment has been verified by the JACOS Finance Team."
              : "Payment is currently under verification by the JACOS Finance Team."}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "40px 48px" }}>
        {/* 2-column: Payer & Student */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "32px" }}>
          {/* Billed To */}
          <div style={{ background: "#f8fafc", borderRadius: "16px", padding: "24px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "14px" }}>
              Billed To (Parent / Guardian)
            </div>
            <div style={{ fontSize: "16px", fontWeight: 700, color: "#0f172a", marginBottom: "6px" }}>
              {reg.parent_name}
            </div>
            <div style={{ fontSize: "13px", color: "#64748b", lineHeight: "1.6" }}>
              {reg.parent_email}<br />
              {reg.parent_phone}
            </div>
          </div>

          {/* Student */}
          <div style={{ background: "#f8fafc", borderRadius: "16px", padding: "24px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "14px" }}>
              Student Information
            </div>
            <div style={{ fontSize: "16px", fontWeight: 700, color: "#0f172a", marginBottom: "6px" }}>
              {reg.student_name}
            </div>
            <div style={{ fontSize: "13px", color: "#64748b" }}>
              Class Applied: <strong style={{ color: "#0f172a" }}>{reg.class_applied}</strong>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div style={{ borderRadius: "16px", overflow: "hidden", border: "1px solid #e2e8f0", marginBottom: "32px" }}>
          {/* Table Header */}
          <div style={{ background: "#0c1839", display: "grid", gridTemplateColumns: "1fr auto auto", padding: "14px 24px", gap: "16px" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: "1.5px", textTransform: "uppercase" }}>Description</div>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: "1.5px", textTransform: "uppercase", textAlign: "right" }}>Qty</div>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: "1.5px", textTransform: "uppercase", textAlign: "right", minWidth: "140px" }}>Amount</div>
          </div>

          {/* Row: Registration Fee */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto", padding: "20px 24px", gap: "16px", borderBottom: "1px solid #e2e8f0", background: "#ffffff" }}>
            <div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1e293b" }}>Admission Registration Fee</div>
              <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "4px" }}>Academic Year 2025/2026 — JACOS</div>
            </div>
            <div style={{ fontSize: "14px", color: "#64748b", textAlign: "right", alignSelf: "center" }}>1</div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1e293b", textAlign: "right", alignSelf: "center", minWidth: "140px" }}>
              {formatRupiah(reg.total_payment - Number(reg.unique_code || 0))}
            </div>
          </div>

          {/* Row: Unique Code */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto", padding: "16px 24px", gap: "16px", borderBottom: "1px solid #e2e8f0", background: "#fafbfc" }}>
            <div>
              <div style={{ fontSize: "13px", fontWeight: 500, color: "#64748b" }}>Unique Verification Code</div>
              <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "3px" }}>Appended to ensure unique transaction identification</div>
            </div>
            <div style={{ fontSize: "13px", color: "#94a3b8", textAlign: "right", alignSelf: "center" }}>—</div>
            <div style={{ fontSize: "13px", color: "#64748b", textAlign: "right", alignSelf: "center", minWidth: "140px" }}>
              + Rp {Number(reg.unique_code || 0).toLocaleString("id-ID")}
            </div>
          </div>

          {/* Total Row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", padding: "20px 24px", gap: "16px", background: "linear-gradient(135deg, #0c1839 0%, #1e3a8a 100%)", alignItems: "center" }}>
            <div style={{ fontSize: "15px", fontWeight: 700, color: "rgba(255,255,255,0.85)" }}>Total Amount Paid</div>
            <div style={{ fontSize: "22px", fontWeight: 800, color: "#6ee7b7", textAlign: "right" }}>
              {formatRupiah(reg.total_payment)}
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "40px" }}>
          <div style={{ background: "#f8fafc", borderRadius: "16px", padding: "20px 24px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "12px" }}>Payment Method</div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a", marginBottom: "4px" }}>
              Bank Transfer — {reg.payment_bank}
            </div>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              Account: {reg.payment_bank === "BNI" ? "2028 500 224" : "555 555 5188"}<br />
              a.n Yayasan Cahaya Pembangunan Global Indonesia
            </div>
          </div>

          <div style={{ background: "#f8fafc", borderRadius: "16px", padding: "20px 24px", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "12px" }}>Registration Reference</div>
            <div style={{ fontSize: "12px", fontFamily: "monospace", color: "#0f172a", background: "#e2e8f0", padding: "8px 12px", borderRadius: "8px", wordBreak: "break-all" }}>
              {reg.id}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: "2px dashed #e2e8f0", marginBottom: "32px" }} />

        {/* Footer Note */}
        <div style={{ background: "#f0f9ff", borderRadius: "12px", padding: "20px 24px", border: "1px solid #bae6fd", marginBottom: "32px" }}>
          <div style={{ fontSize: "12px", color: "#0369a1", lineHeight: "1.7" }}>
            <strong>Note:</strong> This receipt serves as official proof of payment for the JACOS admission process. Please keep this document for your records. For any inquiries, please contact our Admission Team at <strong>admission@jacos.id</strong>.
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "24px", borderTop: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: "12px", color: "#94a3b8" }}>
            © {new Date().getFullYear()} Jakarta Cosmopolite Islamic School. All rights reserved.
          </div>
          <div style={{ fontSize: "11px", color: "#cbd5e1", fontFamily: "monospace" }}>
            Generated: {new Date().toLocaleDateString("en-GB")}
          </div>
        </div>
      </div>
    </div>
  )
}

// ==== RECEIPT MODAL ====
function ReceiptModal({ reg, onClose }: { reg: Registration; onClose: () => void }) {
  const handlePrint = () => {
    const printContent = document.getElementById("receipt-print-area")
    if (!printContent) return

    const printWindow = window.open("", "_blank", "width=900,height=700")
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt - ${reg.id.slice(0, 8).toUpperCase()}</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            body { background: #ffffff; }
            @media print {
              body { margin: 0; }
              @page { margin: 0; size: A4; }
            }
          </style>
        </head>
        <body>
          ${printContent.outerHTML}
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
    }, 500)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm overflow-y-auto py-8 px-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
              <Receipt className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-800">Payment Receipt</p>
              <p className="text-xs text-gray-500">#{reg.id.slice(0, 8).toUpperCase()}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200"
            >
              <FileDown className="w-4 h-4" />
              Download / Print
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors text-lg font-bold"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Receipt Preview */}
        <div className="overflow-auto max-h-[80vh] bg-gray-100 p-6">
          <div className="shadow-xl rounded-lg overflow-hidden">
            <ReceiptDocument reg={reg} />
          </div>
        </div>
      </div>
    </div>
  )
}

// ==== MAIN PAGE ====
export default function AdministrasiPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedReceipt, setSelectedReceipt] = useState<Registration | null>(null)
  
  // Upload States
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const pendingPayment = registrations.find(r => r.status === "waiting_payment")

  useEffect(() => {
    const fetchData = async () => {
      const result = await getPaymentHistory()
      if (result.registrations) {
        setRegistrations(result.registrations)
      }
      // Jika tidak ada data/error, tampilkan empty state saja - JANGAN redirect ke /login
      setLoading(false)
    }
    fetchData()
  }, [])

  const totalPaid = registrations
    .filter((r) => r.status === "approved")
    .reduce((sum, r) => sum + (r.total_payment || 0), 0)

  const stats = [
    {
      label: "Total Transactions",
      value: registrations.length,
      icon: CreditCard,
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-100",
    },
    {
      label: "Verified Payments",
      value: registrations.filter((r) => r.status === "approved").length,
      icon: BadgeCheck,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-100",
    },
    {
      label: "Pending Verification",
      value: registrations.filter((r) => r.status === "pending_verification").length,
      icon: Hourglass,
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-100",
    },
    {
      label: "Total Verified Amount",
      value: formatRupiah(totalPaid),
      icon: Receipt,
      color: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-purple-100",
      wide: true,
    },
  ]

  const handleUpload = async (paymentId: string) => {
    if (!file) return
    setUploading(true)
    const supabase = createClient()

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

    const { error: updateError } = await supabase
      .from('registrations')
      .update({ payment_proof_url: uploadData.path, status: 'pending_verification' })
      .eq('id', paymentId)

    setUploading(false)
    if (updateError) {
      alert("Failed to update status: " + updateError.message)
    } else {
      window.location.reload()
    }
  }

  return (
    <>
      {/* Receipt Modal */}
      {selectedReceipt && (
        <ReceiptModal reg={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
      )}

      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-md shadow-blue-200">
                <Receipt className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Administrasi</h2>
            </div>
            <p className="text-gray-500 text-sm ml-[52px]">Riwayat pembayaran & dokumen administrasi pendaftaran.</p>
          </div>
        </div>

        {/* Main Content Conditional Render */}
        {pendingPayment ? (
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden flex flex-col md:flex-row mt-8">
            <div className="md:w-5/12 bg-gradient-to-br from-[#0c1839] to-blue-900 p-8 text-white flex flex-col justify-between gap-6">
              <div>
                <h2 className="text-xl font-bold mb-4 opacity-90">Registration Details</h2>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <p className="text-blue-200/70 text-xs uppercase tracking-wider font-semibold">Student</p>
                    <p className="font-medium text-base">{pendingPayment.student_name}</p>
                  </div>
                  <div>
                    <p className="text-blue-200/70 text-xs uppercase tracking-wider font-semibold">Class Applied</p>
                    <p className="font-medium text-base">{pendingPayment.class_applied}</p>
                  </div>
                  <div>
                    <p className="text-blue-200/70 text-xs uppercase tracking-wider font-semibold">Reg ID</p>
                    <p className="font-mono text-xs opacity-70 break-all">{pendingPayment.id}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-blue-200/70 text-xs uppercase tracking-wider font-semibold mb-1">Registration Fee</p>
                <p className="font-bold text-3xl text-emerald-400">{formatRupiah(pendingPayment.total_payment)}</p>
                <p className="text-xs text-blue-200 mt-1">Transfer to: <span className="font-bold">{pendingPayment.payment_bank}</span></p>
                <p className="text-xs text-blue-200 mt-1 font-mono bg-white/10 inline-block px-2 py-1 rounded">
                  {pendingPayment.payment_bank === "BNI" ? "2028 500 224" : "555 555 5188"}
                </p>
              </div>
            </div>

            <div className="md:w-7/12 p-8 md:p-10 flex flex-col justify-center bg-white">
              <h3 className="text-xl font-bold text-slate-800 mb-2">Penyelesaian Administrasi</h3>
              <p className="text-sm text-slate-500 mb-6">Silakan unggah bukti transfer pendaftaran Anda untuk melanjutkan ke tahap verifikasi admin dan mengakses fitur penuh.</p>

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
                    <p className="text-sm text-slate-700 font-bold">Klik atau drag file ke sini</p>
                    <p className="text-xs text-slate-500">Mendukung JPG, PNG, PDF (Max 5MB)</p>
                  </div>
                ) : (
                  <div className="space-y-3 px-6">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    </div>
                    <span className="text-sm font-bold text-slate-800">{file.name}</span>
                    <p className="text-xs text-emerald-600 font-medium">Ready to submit!</p>
                  </div>
                )}
              </div>

              <button
                onClick={() => handleUpload(pendingPayment.id)}
                disabled={!file || uploading}
                className="mt-8 w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center group"
              >
                {uploading ? (
                  <span className="flex items-center">
                    <Loader2 className="w-5 h-5 animate-spin mr-3" />
                    Mengunggah...
                  </span>
                ) : (
                  <span className="flex items-center">
                    Konfirmasi Pembayaran
                    <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </span>
                )}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className={`bg-white rounded-2xl border ${stat.border} p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow`}
                >
                  <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center flex-shrink-0 border ${stat.border}`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide leading-tight truncate">{stat.label}</p>
                    <p className={`text-xl font-extrabold mt-0.5 ${stat.color} truncate`}>{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Table */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-800">Riwayat Transaksi</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Semua transaksi pendaftaran tercatat di sini</p>
                </div>
                {!loading && (
                  <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1.5 rounded-lg">
                    {registrations.length} transaksi
                  </span>
                )}
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                  <p className="text-sm text-gray-500 font-medium">Memuat data transaksi...</p>
                </div>
              ) : registrations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                    <Receipt className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-sm font-semibold text-gray-500">Belum ada transaksi</p>
                  <p className="text-xs text-gray-400">Transaksi yang sudah dilakukan akan muncul di sini</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100">
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Invoice</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Siswa</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest hidden md:table-cell">Kelas</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest hidden sm:table-cell">Tanggal</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Jumlah</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right pr-8">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {registrations.map((reg) => {
                        const cfg = getStatusConfig(reg.status)
                        const StatusIcon = cfg.icon
                        const canDownload = reg.status === "approved" || reg.status === "pending_verification"

                        return (
                          <tr key={reg.id} className="hover:bg-blue-50/30 transition-colors group">
                            {/* Invoice ID */}
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div>
                                  <p className="text-xs font-bold text-gray-800 font-mono tracking-wide">
                                    INV-{reg.id.slice(0, 8).toUpperCase()}
                                  </p>
                                  <p className="text-[10px] text-gray-400 mt-0.5">Biaya Pendaftaran</p>
                                </div>
                              </div>
                            </td>

                            {/* Student */}
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center border border-indigo-200 flex-shrink-0">
                                  <span className="text-xs font-bold text-indigo-700">
                                    {reg.student_name?.charAt(0) ?? "?"}
                                  </span>
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-800 leading-tight">{reg.student_name}</p>
                                  <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">{reg.parent_name}</p>
                                </div>
                              </div>
                            </td>

                            {/* Class */}
                            <td className="px-6 py-4 hidden md:table-cell">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-lg border border-indigo-100">
                                <GraduationCap className="w-3 h-3" />
                                {reg.class_applied}
                              </span>
                            </td>

                            {/* Date */}
                            <td className="px-6 py-4 hidden sm:table-cell">
                              <div className="flex items-center gap-1.5 text-gray-500">
                                <CalendarDays className="w-3.5 h-3.5 flex-shrink-0" />
                                <span className="text-xs font-medium">{formatDate(reg.created_at)}</span>
                              </div>
                            </td>

                            {/* Amount */}
                            <td className="px-6 py-4">
                              <p className="text-sm font-bold text-gray-900">{formatRupiah(reg.total_payment)}</p>
                              <p className="text-xs text-gray-400 mt-0.5">{reg.payment_bank}</p>
                            </td>

                            {/* Status Badge */}
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border ${cfg.bg} ${cfg.color}`}>
                                <StatusIcon className="w-3 h-3 flex-shrink-0" />
                                {cfg.label}
                              </span>
                            </td>

                            {/* Action */}
                            <td className="px-6 py-4 text-right pr-8 flex items-center justify-end gap-2">
                              <button
                                onClick={() => window.location.href = `/dashboard/parent/student/${reg.id}`}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition-all shadow-sm hover:-translate-y-0.5"
                              >
                                <User className="w-3.5 h-3.5" />
                                Detail Student
                              </button>
                              <button
                                onClick={() => canDownload && setSelectedReceipt(reg)}
                                disabled={!canDownload}
                                title={canDownload ? "Download Receipt" : "Receipt tersedia setelah pembayaran terverifikasi"}
                                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${canDownload
                                    ? "bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-200 hover:shadow-md hover:-translate-y-0.5"
                                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                  }`}
                              >
                                <FileDown className="w-3.5 h-3.5" />
                                Receipt
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Info Note */}
            <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-2xl p-5 mt-8">
              <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-blue-800">Informasi Penting</p>
                <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                  Receipt pembayaran dapat diunduh setelah pembayaran Anda terverifikasi oleh tim JACOS.
                  Untuk pertanyaan terkait pembayaran, hubungi kami di <strong>admission@jacos.id</strong>.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}
