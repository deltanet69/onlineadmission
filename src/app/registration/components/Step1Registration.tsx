import React from "react"
import { Calendar, ChevronDown } from "lucide-react"

interface Step1Props {
  formData: {
    parentName: string
    email: string
    phone: string
    address: string
    studentName: string
    dob: string
    classApplied: string
  }
  setFormData: React.Dispatch<React.SetStateAction<any>>
  handleNext: () => void
  handleCancel: () => void
}

export default function Step1Registration({
  formData,
  setFormData,
  handleNext,
  handleCancel
}: Step1Props) {
  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      
      {/* Parent Information Card */}
      <div className="bg-white rounded-[2rem] p-6 sm:p-10 shadow-sm border border-gray-100">
        <div className="mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">Parent / Guardian Information</h2>
          <p className="text-sm text-gray-500">Please provide your contact details for admission updates.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Parent / Guardian Name</label>
            <input
              type="text"
              value={formData.parentName}
              onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
              placeholder="Full Name (as per ID)"
              className="w-full bg-white border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-[#0c1839] focus:ring-4 focus:ring-[#0c1839]/5 transition-all text-gray-800 placeholder:text-gray-400"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="example@email.com"
              className="w-full bg-white border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-[#0c1839] focus:ring-4 focus:ring-[#0c1839]/5 transition-all text-gray-800 placeholder:text-gray-400"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">WhatsApp Number</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+62 ..."
              className="w-full bg-white border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-[#0c1839] focus:ring-4 focus:ring-[#0c1839]/5 transition-all text-gray-800 placeholder:text-gray-400"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Resident Address</label>
            <textarea
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Street name, building, city, etc."
              className="w-full bg-white border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-[#0c1839] focus:ring-4 focus:ring-[#0c1839]/5 transition-all text-gray-800 placeholder:text-gray-400 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Student Information Card */}
      <div className="bg-white rounded-[2rem] p-6 sm:p-10 shadow-sm border border-gray-100">
        <div className="mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">Student Information</h2>
          <p className="text-sm text-gray-500">Details of the child applying for admission.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Student's Full Name</label>
            <input
              type="text"
              value={formData.studentName}
              onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
              placeholder="Child's Name"
              className="w-full bg-white border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-[#0c1839] focus:ring-4 focus:ring-[#0c1839]/5 transition-all text-gray-800 placeholder:text-gray-400"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Date of Birth</label>
            <div className="relative">
              <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="date"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="w-full bg-white border border-gray-200 rounded-2xl pl-14 pr-5 py-4 focus:outline-none focus:border-[#0c1839] focus:ring-4 focus:ring-[#0c1839]/5 transition-all text-gray-800 appearance-none min-h-[58px]"
              />
            </div>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Class Applied For</label>
            <div className="relative">
              <select
                value={formData.classApplied}
                onChange={(e) => setFormData({ ...formData, classApplied: e.target.value })}
                className={`w-full bg-white border border-gray-200 rounded-2xl px-5 py-4 pr-12 focus:outline-none focus:border-[#0c1839] focus:ring-4 focus:ring-[#0c1839]/5 transition-all cursor-pointer appearance-none min-h-[58px] ${formData.classApplied ? 'text-gray-800 font-medium' : 'text-gray-400'}`}
              >
                <option value="" disabled hidden>Select level</option>
                <option value="Preschool P1">Preschool P1</option>
                <option value="Preschool P2">Preschool P2</option>
                <option value="Kindergarten K1">Kindergarten K1</option>
                <option value="Kindergarten K2">Kindergarten K2</option>
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-4">
        <button 
          onClick={handleCancel} 
          className="text-gray-400 font-bold hover:text-red-500 transition-colors text-sm px-4 py-2"
        >
          Cancel Registration
        </button>
        <button
          onClick={handleNext}
          disabled={!formData.parentName || !formData.studentName}
          className="bg-[#0c1839] text-white w-full sm:w-auto px-12 py-4 rounded-full font-bold hover:bg-blue-900 transition-all shadow-lg hover:shadow-blue-900/20 disabled:opacity-50 text-sm transform hover:-translate-y-0.5 active:scale-[0.98]"
        >
          Proceed to Agreement
        </button>
      </div>
    </div>
  )
}
