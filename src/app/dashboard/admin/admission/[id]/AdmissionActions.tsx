"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { CheckCircle, XCircle, MessageCircle, Loader2 } from "lucide-react"
import { approveAdmission, rejectAdmission } from "./actions"

export function AdmissionActions({ regId, status, parentEmail, parentPhone }: {
  regId: string
  status: string
  parentEmail: string
  parentPhone: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectReason, setRejectReason] = useState("")
  const [actionError, setActionError] = useState("")

  const isApproved = status === 'approved'
  const isRejected = status === 'rejected'

  const handleApprove = () => {
    startTransition(async () => {
      const result = await approveAdmission(regId)
      if (result.success) {
        router.refresh()
      } else {
        setActionError(result.error || "Approval failed.")
      }
    })
  }

  const handleReject = () => {
    startTransition(async () => {
      const result = await rejectAdmission(regId, rejectReason)
      if (result.success) {
        setShowRejectModal(false)
        router.refresh()
      } else {
        setActionError(result.error || "Rejection failed.")
      }
    })
  }

  if (isApproved || isRejected) {
    return (
      <div className={`inline-flex items-center px-4 py-2.5 rounded-xl text-sm font-bold ${
        isApproved ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
      }`}>
        {isApproved ? <CheckCircle className="w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
        {isApproved ? "Admission Approved" : "Admission Rejected"}
      </div>
    )
  }

  return (
    <>
      {actionError && (
        <div className="w-full p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 font-medium mb-4">
          {actionError}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleApprove}
          disabled={isPending}
          className="flex items-center px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-md shadow-emerald-200 transition-all disabled:opacity-50"
        >
          {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
          Approve Payment
        </button>

        <button
          onClick={() => setShowRejectModal(true)}
          disabled={isPending}
          className="flex items-center px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-bold shadow-md shadow-rose-200 transition-all disabled:opacity-50"
        >
          <XCircle className="w-4 h-4 mr-2" />
          Reject
        </button>

        <a
          href={`https://wa.me/${parentPhone?.replace(/[^0-9]/g, '')}?text=Assalamu'alaikum ${encodeURIComponent("Bapak/Ibu, kami dari tim Admission JACOS ingin menghubungi terkait pendaftaran putra/putri Anda.")}`}
          target="_blank"
          className="flex items-center px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-bold transition-all border border-gray-200"
        >
          <MessageCircle className="w-4 h-4 mr-2 text-green-600" />
          Contact via WA
        </a>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-extrabold text-gray-800 mb-2">Reject Admission</h3>
            <p className="text-sm text-gray-500 mb-4">Please provide a reason. This will be included in the email notification to the parent.</p>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="e.g. Bukti pembayaran tidak valid / Data tidak lengkap..."
              className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:ring-2 focus:ring-rose-300 outline-none text-gray-700"
              rows={4}
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={isPending}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-bold transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
