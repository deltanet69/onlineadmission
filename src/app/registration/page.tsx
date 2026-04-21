"use client"

import React, { useState } from "react"
import { CheckCircle2 } from "lucide-react"
import { createClient } from "../../lib/supabase/client"
import Step1Registration from "./components/Step1Registration"
import Step2Declaration from "./components/Step2Declaration"
import Step3Payment from "./components/Step3Payment"

import { submitRegistrationForm } from "./actions"

export default function AdmissionPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    parentName: '',
    email: '',
    phone: '',
    address: '',
    studentName: '',
    dob: '',
    classApplied: ''
  })

  const [agreement, setAgreement] = useState<boolean>(false)
  const [uniqueCode] = useState(() => Math.floor(Math.random() * 900) + 100)
  const basePrice = 1000000
  const totalPayment = basePrice + uniqueCode
  const [finished, setFinished] = useState<string | false>(false)

  const handleNext = () => setStep(s => s + 1)
  const handlePrev = () => setStep(s => s - 1)
  const handleCancel = () => {
    window.location.href = "https://jacos.id"
  }

  const toggleAgreement = () => setAgreement(!agreement)

  const submitApplication = async () => {
    setLoading(true)

    // Submit to server action (which inserts to DB and sends email)
    const result = await submitRegistrationForm({
      ...formData,
      declarationAgreed: agreement,
      paymentBank: 'BNI', // default bank, but user will see and choose payment later
      uniqueCode,
      totalPayment
    })

    setLoading(false)
    if (result.success) {
      setFinished(result.data.payment_slug)
    } else {
      alert("Error submitting application: " + result.error)
    }
  }

  if (finished) {
    return (
      <div className="max-w-7xl mx-auto mt-12 bg-white p-10 rounded-3xl shadow-xl border border-gray-100 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <h2 className="text-3xl font-extrabold text-gray-800 mb-3 tracking-tight">Registration Submitted!</h2>
        <p className="text-gray-600 mb-8 leading-relaxed">
          Terima kasih telah mendaftar di Jacos.id. Kami telah mengirimkan email berisi kredensial login sementara. <br /> Silahkan login ke Portal Orang Tua untuk melanjutkan proses pembayaran dan melengkapi data siswa.
        </p>
        <button className="bg-[#0c1839] text-white px-8 py-3 rounded-full font-semibold hover:opacity-90 transition-opacity shadow-md" onClick={() => window.location.href = `/login`}>
          Login to Parent Portal
        </button>
      </div>
    )
  }

  return (
    <div className="w-full relative">
      {/* Banner */}
      <div className="bg-[#0c1839] rounded-[2rem] px-6 sm:px-10 py-8 sm:py-12 mb-8 sm:mb-12 shadow-xl relative overflow-hidden flex flex-col justify-between">
        <div className="z-10 text-white w-full md:w-2/3">
          <h1 className="text-2xl sm:text-4xl font-bold mb-1.5">Online Admission</h1>
          <p className="text-sm sm:text-base text-gray-300 mb-8 sm:mb-16">Jakarta Cosmopolite Islamic School</p>

          {/* Mobile step indicator */}
          <div className="flex sm:hidden items-center mb-4">
            {[1, 2, 3].map((s, i) => (
              <React.Fragment key={s}>
                <div className="flex flex-col items-center">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-sm ${step >= s ? 'bg-white text-[#0B1A3A]' : 'bg-gray-700/50 text-gray-400 border border-gray-600'
                    }`}>{s}</span>
                </div>
                {i < 2 && <div className={`flex-1 h-[2px] mx-2 ${step > s ? 'bg-white' : 'bg-gray-700/50'}`} />}
              </React.Fragment>
            ))}
          </div>
          <p className="text-xs font-bold sm:hidden text-white/80 tracking-wide uppercase">
            Step {step}: {['Registration Info', 'Declaration Agreement', 'Finalize'][step - 1]}
          </p>

          {/* Desktop step indicator */}
          <div className="hidden sm:flex flex-wrap items-center gap-y-4 text-[14px] font-semibold text-gray-400">
            <div className={`flex items-center transition-colors ${step >= 1 ? 'text-white' : ''}`}>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm font-bold shadow-md ${step >= 1 ? 'bg-white text-[#0B1A3A]' : 'bg-gray-700 text-gray-400'}`}>1</span>
              Registration Info
            </div>
            <div className="w-12 md:w-20 h-[2px] bg-gray-700 mx-4" />
            <div className={`flex items-center transition-colors ${step >= 2 ? 'text-white' : ''}`}>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm font-bold shadow-md ${step >= 2 ? 'bg-white text-[#0B1A3A]' : 'bg-gray-700 text-gray-400'}`}>2</span>
              Declaration Agreement
            </div>
            <div className="w-12 md:w-20 h-[2px] bg-gray-700 mx-4" />
            <div className={`flex items-center transition-colors ${step >= 3 ? 'text-white' : ''}`}>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm font-bold shadow-md ${step >= 3 ? 'bg-white text-[#0B1A3A]' : 'bg-gray-700 text-gray-400'}`}>3</span>
              Finalize
            </div>
          </div>
        </div>

        {/* Illustration */}
        <div className="absolute right-8 bottom-0 top-0 w-1/3 text-white hidden md:flex flex-col items-center justify-center pointer-events-none">
          <img src="/student-illustration.png" alt="" className="h-[200px] object-contain" onError={(e) => { e.currentTarget.style.display = 'none' }} />
        </div>
      </div>

      {step === 1 && (
        <Step1Registration
          formData={formData}
          setFormData={setFormData}
          handleNext={handleNext}
          handleCancel={handleCancel}
        />
      )}

      {step === 2 && (
        <Step2Declaration
          agreement={agreement}
          toggleAgreement={toggleAgreement}
          handleNext={handleNext}
          handlePrev={handlePrev}
          handleCancel={handleCancel}
        />
      )}

      {step === 3 && (
        <Step3Payment
          loading={loading}
          handlePrev={handlePrev}
          submitApplication={submitApplication}
          handleCancel={handleCancel}
        />
      )}
    </div>
  )
}
