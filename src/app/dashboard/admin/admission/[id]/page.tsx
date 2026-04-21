import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft, User, GraduationCap, CreditCard, FileText,
  Phone, Mail, MapPin, Calendar, Building2, Hash, Download, ExternalLink
} from "lucide-react"
import { AdmissionActions } from "./AdmissionActions"
import { ProofImage } from "./ProofImage"

export const dynamic = 'force-dynamic'

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    rejected: 'bg-rose-100 text-rose-700 border-rose-200',
    waiting_payment: 'bg-amber-100 text-amber-700 border-amber-200',
    payment_verification: 'bg-blue-100 text-blue-700 border-blue-200',
  }
  const cls = styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  return (
    <span className={`px-3 py-1 text-xs font-bold rounded-full border capitalize ${cls}`}>
      {status.replace(/_/g, ' ')}
    </span>
  )
}

function InfoItem({ icon: Icon, label, value }: { icon: any; label: string; value?: string | null }) {
  return (
    <div className="flex items-start space-x-3 py-3 border-b border-slate-100 last:border-b-0">
      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-[#0e8df1]" />
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
        <p className="text-sm font-bold text-gray-800 mt-0.5">{value || '—'}</p>
      </div>
    </div>
  )
}

export default async function AdmissionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: reg, error } = await supabase
    .from('registrations')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !reg) {
    notFound()
  }

  // Get proof of payment public URL if it exists
  let proofPublicUrl: string | null = null
  if (reg.payment_proof_url) {
    const { data: urlData } = supabase.storage
      .from('payment_proofs')
      .getPublicUrl(reg.payment_proof_url)
    proofPublicUrl = urlData?.publicUrl || null
  }

  const bankAccount = reg.payment_bank === 'BNI'
    ? { number: '2028500224', name: 'BNI' }
    : { number: '5555555188', name: 'BCA' }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Back + Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <Link
            href="/dashboard/admin/admission"
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h2 className="text-2xl font-extrabold text-gray-800">{reg.student_name}</h2>
            <p className="text-sm text-gray-500 font-mono mt-0.5">{reg.id}</p>
          </div>
        </div>
        <StatusBadge status={reg.status} />
      </div>

      {/* Section 1 — Admission Detail */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Parent / Guardian Info */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center space-x-3 mb-5">
            {/* <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <User className="w-5 h-5 text-[#0e8df1]" />
            </div> */}
            <h3 className="font-extrabold text-gray-800">Parent / Guardian Information</h3>
          </div>
          <InfoItem icon={User} label="Full Name" value={reg.parent_name} />
          <InfoItem icon={Mail} label="Email Address" value={reg.parent_email} />
          <InfoItem icon={Phone} label="Phone / WhatsApp" value={reg.parent_phone} />
          <InfoItem icon={MapPin} label="Address" value={reg.parent_address} />
        </div>

        {/* Student Info */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center space-x-3 mb-5">
            {/* <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-purple-500" />
            </div> */}
            <h3 className="font-extrabold text-gray-800">Student Information</h3>
          </div>
          <InfoItem icon={User} label="Student Name" value={reg.student_name} />
          <InfoItem icon={Calendar} label="Date of Birth" value={reg.date_of_birth} />
          <InfoItem icon={GraduationCap} label="Class Applied For" value={reg.class_applied} />
          <InfoItem icon={Calendar} label="Registration Date" value={new Date(reg.created_at).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} />
        </div>
      </div>

      {/* Section 2 — Transaction Detail */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center space-x-3 mb-6">
          {/* <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-emerald-500" />
          </div> */}
          <h3 className="font-extrabold text-gray-800">Transaction Detail</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Target Bank</p>
            <div className="flex items-center space-x-2">
              <Building2 className="w-4 h-4 text-[#0e8df1]" />
              <p className="text-lg font-extrabold text-gray-800">{reg.payment_bank || '—'}</p>
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Account Number</p>
            <p className="text-lg font-extrabold text-gray-800 font-mono tracking-wider">{bankAccount.number}</p>
            <p className="text-xs text-gray-500 mt-1">Yayasan Cahaya Pembangunan Global</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Unique Code</p>
            <div className="flex items-center space-x-2">
              <Hash className="w-4 h-4 text-amber-500" />
              <p className="text-lg font-extrabold text-amber-600 font-mono">{reg.unique_code || '—'}</p>
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Base Fee</p>
            <p className="text-lg font-extrabold text-gray-800">Rp 1.000.000</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 sm:col-span-2">
            <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-1">Total Payment Expected</p>
            <p className="text-2xl font-extrabold text-emerald-700">
              Rp {Number(reg.total_payment).toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        {/* Proof of Payment */}
        <div className="border-t border-slate-100 pt-6">
          <div className="flex items-center space-x-3 mb-4">
            {/* <FileText className="w-5 h-5 text-gray-500" /> */}
            <h4 className="font-bold text-gray-800">Proof of Payment</h4>
          </div>
          {proofPublicUrl ? (
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="border border-slate-200 rounded-xl overflow-hidden w-full sm:w-64 flex-shrink-0">
                <ProofImage src={proofPublicUrl} />
              </div>
              <div className="flex flex-col gap-3">
                <a
                  href={proofPublicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center px-4 py-2.5 bg-[#0e8df1] hover:bg-blue-600 text-white rounded-xl text-sm font-bold shadow-sm shadow-blue-200 transition-all"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Full Image
                </a>
                <a
                  href={proofPublicUrl}
                  download
                  className="flex items-center px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-bold transition-all border border-gray-200"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download File
                </a>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
              <div className="text-center">
                <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-400">No proof uploaded yet</p>
                {reg.payment_deadline && (
                  <p className="text-xs text-amber-500 font-medium mt-1">
                    Deadline: {new Date(reg.payment_deadline).toLocaleString('id-ID')}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h3 className="font-extrabold text-gray-800 mb-4">Admin Actions</h3>
        <AdmissionActions
          regId={reg.id}
          status={reg.status}
          parentEmail={reg.parent_email}
          parentPhone={reg.parent_phone}
        />
      </div>
    </div>
  )
}
