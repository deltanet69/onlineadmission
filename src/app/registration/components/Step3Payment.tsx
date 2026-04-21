import React from "react"
import { ChevronRight, CheckCircle2 } from "lucide-react"

interface Step3Props {
  loading: boolean
  handlePrev: () => void
  submitApplication: () => void
  handleCancel: () => void
}

export default function Step3Payment({
  loading,
  handlePrev,
  submitApplication,
  handleCancel
}: Step3Props) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white rounded-[2rem] p-6 sm:p-10 shadow-sm border border-gray-100 text-center">
        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-blue-600" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Registration Ready to Submit</h2>
        <p className="text-gray-600 max-w-lg mx-auto leading-relaxed">
          Silahkan klik <strong>Submit Application</strong> untuk menyelesaikan. <br />Informasi proses pembayaran dan akses portal orang tua akan dikirimkan melalui <strong>email</strong> yang telah Anda daftarkan.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 pb-10">
        <button
          onClick={handleCancel}
          className="text-gray-400 font-bold hover:text-red-500 transition-colors text-sm px-4 py-2 disabled:opacity-50"
          disabled={loading}
        >
          Cancel Registration
        </button>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <button disabled={loading} onClick={handlePrev} className="px-8 py-4 rounded-full font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors text-sm w-full sm:w-auto sm:order-1 disabled:opacity-50">
            Back
          </button>
          <button
            onClick={submitApplication}
            disabled={loading}
            className="bg-[#0c1839] text-white w-full sm:w-auto px-12 py-4 rounded-full font-bold hover:bg-blue-900 transition-all shadow-lg hover:shadow-blue-900/20 disabled:opacity-50 text-sm flex items-center justify-center transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing...
              </div>
            ) : (
              <>
                Submit Application
                <ChevronRight className="w-4 h-4 ml-2" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
