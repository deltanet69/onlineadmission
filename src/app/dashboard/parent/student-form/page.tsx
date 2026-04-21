"use client"

import { useState, useEffect } from "react"
import { UploadCloud, CheckCircle2, AlertCircle, FileText, UserPlus, HeartPulse, PhoneCall, CheckSquare } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export default function StudentFormPage() {
  const [loading, setLoading] = useState(false)
  const [finished, setFinished] = useState(false)

  const [formData, setFormData] = useState({
    // Student Information
    fullName: "",
    preferredName: "",
    gender: "",
    placeOfBirth: "",
    dateOfBirth: "",
    classApplyingFor: "",
    nationalId: "",
    religion: "",
    homeAddress: "",
    nationality: "",
    childNumber: "",
    ofChildren: "",
    previousSchool: "",
    allergies: "",
    medicalHistory: "",

    // Parent Information: Father
    fatherName: "",
    fatherNationalId: "",
    fatherOccupation: "",
    fatherCompany: "",
    fatherPhone: "",
    fatherEmail: "",

    // Parent Information: Mother
    motherName: "",
    motherNationalId: "",
    motherOccupation: "",
    motherCompany: "",
    motherPhone: "",
    motherEmail: "",

    // Emergency Contact
    emergencyName: "",
    emergencyRelationship: "",
    emergencyPhone: "",

    // Documents (We store File objects or base64 here if doing real upload)
    birthCertificate: null as File | null,
    familyCard: null as File | null,
    parentID: null as File | null,
    childPhotograph: null as File | null,

    // Declaration
    declarationAgreed: false,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked
      setFormData(prev => ({ ...prev, [name]: checked }))
    } else if (type === 'file') {
      const files = (e.target as HTMLInputElement).files
      if (files && files.length > 0) {
        setFormData(prev => ({ ...prev, [name]: files[0] }))
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  useEffect(() => {
    const fetchRegistration = async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .single()
      
      if (data) {
        setFormData(prev => ({
          ...prev,
          fullName: data.student_name || "",
          dateOfBirth: data.date_of_birth || "",
          classApplyingFor: data.class_applied || "",
          fatherEmail: data.parent_email || "",
          fatherName: data.parent_name || "",
          fatherPhone: data.parent_phone || "",
          homeAddress: data.parent_address || ""
        }))
      }
    }
    fetchRegistration()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Simulate API call
    setTimeout(() => {
      setLoading(false)
      setFinished(true)
    }, 1500)
  }

  const FileUploadField = ({ label, name, description }: { label: string, name: string, description?: string }) => (
    <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative">
      <input type="file" name={name} onChange={handleChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
      <UploadCloud className="w-8 h-8 text-blue-500 mb-2" />
      <span className="font-semibold text-gray-700 text-sm text-center">{label}</span>
      {description && <span className="text-xs text-gray-500 mt-1 text-center">{description}</span>}
      {formData[name as keyof typeof formData] && (
        <span className="mt-3 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center">
          <CheckCircle2 className="w-3 h-3 mr-1" /> File Selected
        </span>
      )}
    </div>
  )

  const inputClass = "w-full p-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all placeholder:text-gray-400 bg-white"

  if (finished) {
    return (
      <div className="max-w-3xl mx-auto mt-12 bg-white p-10 rounded-3xl shadow-xl border border-gray-100 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <h2 className="text-3xl font-extrabold text-gray-800 mb-3 tracking-tight">Form Submitted Successfully!</h2>
        <p className="text-gray-600 mb-8 leading-relaxed">
          Thank you for completing the student data form. Our administration will review the provided information and documents shortly.
        </p>
        <button onClick={() => window.location.href = '/dashboard/parent'} className="bg-[#0c1839] text-white px-8 py-3 rounded-full font-semibold hover:opacity-90 transition-opacity shadow-md">
          Return to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-10">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 flex items-center">
          <FileText className="mr-3 text-blue-600" /> Data Completion Form
        </h1>
        <p className="text-gray-500 mt-2">Please fill in all the required fields and upload the necessary documents.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Section 1: Student Information */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-4">
              <UserPlus className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Student Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name (from registration)</label>
              <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Preferred Name (Nickname)</label>
              <input type="text" name="preferredName" value={formData.preferredName} onChange={handleChange} required className={inputClass} placeholder="e.g. Jane" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} required className={inputClass}>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Place & Date of Birth</label>
              <div className="flex space-x-3">
                <input type="text" name="placeOfBirth" value={formData.placeOfBirth} onChange={handleChange} required className={`${inputClass} w-1/2`} placeholder="Place" />
                <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} required className={`${inputClass} w-1/2`} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Class Applying For</label>
              <input type="text" name="classApplyingFor" value={formData.classApplyingFor} onChange={handleChange} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">National ID Number (NIK)</label>
              <input type="text" name="nationalId" value={formData.nationalId} onChange={handleChange} required className={inputClass} placeholder="16 digits" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Religion</label>
              <select name="religion" value={formData.religion} onChange={handleChange} required className={inputClass}>
                <option value="">Select Religion</option>
                <option value="Islam">Islam</option>
                <option value="Christianity">Christianity</option>
                <option value="Catholicism">Catholicism</option>
                <option value="Hinduism">Hinduism</option>
                <option value="Buddhism">Buddhism</option>
                <option value="Confucianism">Confucianism</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nationality</label>
              <input type="text" name="nationality" value={formData.nationality} onChange={handleChange} required className={inputClass} placeholder="e.g. Indonesian" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Home Address</label>
              <textarea name="homeAddress" value={formData.homeAddress} onChange={handleChange} required rows={3} className={inputClass} placeholder="Full resident address..."></textarea>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Child Number</label>
              <div className="flex items-center space-x-3">
                <input type="number" name="childNumber" value={formData.childNumber} onChange={handleChange} required className={`${inputClass} w-20 text-center`} placeholder="#" />
                <span className="text-gray-500 font-medium whitespace-nowrap">of</span>
                <input type="number" name="ofChildren" value={formData.ofChildren} onChange={handleChange} required className={`${inputClass} w-20 text-center`} placeholder="Total" />
                <span className="text-gray-500 font-medium whitespace-nowrap">children</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Previous School</label>
              <input type="text" name="previousSchool" value={formData.previousSchool} onChange={handleChange} className={inputClass} placeholder="Leave blank if none" />
            </div>
            <div className="md:col-span-2 bg-amber-50 rounded-xl p-5 border border-amber-100 flex items-start space-x-4">
              <HeartPulse className="w-6 h-6 text-amber-500 mt-1 flex-shrink-0" />
              <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-amber-900 mb-2">Allergies</label>
                  <input type="text" name="allergies" value={formData.allergies} onChange={handleChange} className={`${inputClass} bg-white/60 border-amber-200`} placeholder="Leave blank if none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-amber-900 mb-2">Medical History</label>
                  <input type="text" name="medicalHistory" value={formData.medicalHistory} onChange={handleChange} className={`${inputClass} bg-white/60 border-amber-200`} placeholder="Leave blank if none" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Parent Information */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mr-4">
              <UserPlus className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Parent Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {/* Father */}
            <div className="space-y-4">
              <h3 className="text-md font-bold text-indigo-900 border-b pb-2">Father's Details</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input type="text" name="fatherName" value={formData.fatherName} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">National ID Number (NIK)</label>
                <input type="text" name="fatherNationalId" value={formData.fatherNationalId} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
                <input type="text" name="fatherOccupation" value={formData.fatherOccupation} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company / Organization</label>
                <input type="text" name="fatherCompany" value={formData.fatherCompany} onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input type="tel" name="fatherPhone" value={formData.fatherPhone} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input type="email" name="fatherEmail" value={formData.fatherEmail} onChange={handleChange} required className={inputClass} />
              </div>
            </div>

            {/* Mother */}
            <div className="space-y-4">
              <h3 className="text-md font-bold text-indigo-900 border-b pb-2">Mother's Details</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input type="text" name="motherName" value={formData.motherName} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">National ID Number (NIK)</label>
                <input type="text" name="motherNationalId" value={formData.motherNationalId} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
                <input type="text" name="motherOccupation" value={formData.motherOccupation} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company / Organization</label>
                <input type="text" name="motherCompany" value={formData.motherCompany} onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input type="tel" name="motherPhone" value={formData.motherPhone} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input type="email" name="motherEmail" value={formData.motherEmail} onChange={handleChange} required className={inputClass} />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Emergency Contact */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mr-4">
              <PhoneCall className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Emergency Contact</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Name</label>
              <input type="text" name="emergencyName" value={formData.emergencyName} onChange={handleChange} required className={inputClass} placeholder="e.g. Uncle Bob" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Relationship to Child</label>
              <input type="text" name="emergencyRelationship" value={formData.emergencyRelationship} onChange={handleChange} required className={inputClass} placeholder="e.g. Uncle" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
              <input type="tel" name="emergencyPhone" value={formData.emergencyPhone} onChange={handleChange} required className={inputClass} />
            </div>
          </div>
        </div>

        {/* Section 4: Required Documents */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mr-4">
              <UploadCloud className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Required Documents</h2>
          </div>
          <p className="text-sm text-gray-500 mb-6">Please upload clear pictures or scanned copies of the following documents. PNG or JPG format.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FileUploadField name="birthCertificate" label="Birth Certificate" />
            <FileUploadField name="familyCard" label="Family Card (KK)" />
            <FileUploadField name="parentID" label="Parent's ID (KTP)" description="Father or Mother" />
            <FileUploadField name="childPhotograph" label="Child Photograph" description="2x3cm, 2 copies, PNG" />
          </div>
        </div>

        {/* Section 5: Declaration & Submit */}
        <div className="bg-gray-50 p-6 md:p-8 rounded-3xl border border-gray-200">
          <label className="flex items-start space-x-4 cursor-pointer group">
            <div className="mt-1 flex-shrink-0">
              <input
                type="checkbox"
                name="declarationAgreed"
                checked={formData.declarationAgreed}
                onChange={handleChange}
                required
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>
            <div>
              <span className="text-gray-800 font-semibold flex items-center">
                <CheckSquare className="w-4 h-4 mr-2 text-blue-600" />
                Declaration
              </span>
              <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                I hereby declare that all the information provided in this form is true, complete, and accurate to the best of my knowledge. I understand that any false or misleading information may result in the rejection of this application or subsequent cancellation of admission.
              </p>
            </div>
          </label>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={loading || !formData.declarationAgreed}
            className={`px-10 py-4 rounded-xl font-bold text-lg text-white shadow-lg transition-all ${loading || !formData.declarationAgreed
              ? 'bg-gray-400 cursor-not-allowed mx-auto w-full'
              : 'bg-[#0c1839] hover:opacity-90 hover:-translate-y-1 w-full mx-auto'
              }`}
          >
            {loading ? 'Submitting Form...' : 'Complete Registration Form'}
          </button>
        </div>

      </form>
    </div>
  )
}
