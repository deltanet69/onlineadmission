import React from "react"
import { CheckSquare, Square } from "lucide-react"

interface Step2Props {
  agreement: boolean
  toggleAgreement: () => void
  handleNext: () => void
  handlePrev: () => void
  handleCancel: () => void
}

export default function Step2Declaration({
  agreement,
  toggleAgreement,
  handleNext,
  handlePrev,
  handleCancel
}: Step2Props) {

  const items = [
    {
      title: "1. Trust in the School",
      subtitle: "Kepercayaan kepada Sekolah",
      descEn: "We fully entrust our child's education to JACOS in accordance with the school's vision, mission, and values.",
      descId: "Kami mempercayakan sepenuhnya pendidikan anak kami kepada JACOS sesuai dengan visi, misi, dan nilai-nilai yang diterapkan oleh sekolah."
    },
    {
      title: "2. Compliance with School Policies",
      subtitle: "Kepatuhan terhadap Peraturan Sekolah",
      descEn: "We agree to comply with all rules, policies, and regulations established by the school.",
      descId: "Kami bersedia mematuhi seluruh peraturan, kebijakan, dan tata tertib yang berlaku di sekolah."
    },
    {
      title: "3. Cooperation with the School",
      subtitle: "Kerjasama dengan Pihak Sekolah",
      descEn: "We are willing to cooperate with the school in supporting our child's learning process, character development, and overall growth.",
      descId: "Kami bersedia bekerja sama dengan pihak sekolah dalam mendukung proses pembelajaran, pembentukan karakter, serta perkembangan anak secara optimal."
    },
    {
      title: "4. Parent Participation",
      subtitle: "Partisipasi Orang Tua",
      descEn: "We are willing to attend parent meetings, school activities, and maintain good communication with the school.",
      descId: "Kami bersedia menghadiri pertemuan orang tua, kegiatan sekolah, serta menjaga komunikasi yang baik dengan pihak sekolah."
    },
    {
      title: "5. Accuracy of Information",
      subtitle: "Keabsahan Data Anak",
      descEn: "We confirm that all information provided regarding our child is true, accurate, and complete, including health conditions, habits, and special needs (if any).",
      descId: "Kami menyatakan bahwa seluruh informasi yang diberikan mengenai anak adalah benar, jujur, dan lengkap, termasuk kondisi kesehatan, kebiasaan, serta kebutuhan khusus (jika ada)."
    },
    {
      title: "6. Professional Recommendation",
      subtitle: "Rekomendasi Profesional",
      descEn: "We understand that the school may recommend further consultation with professionals (psychologist, doctor, or other specialists) if necessary for the child's best interest.",
      descId: "Kami memahami bahwa pihak sekolah dapat merekomendasikan konsultasi dengan tenaga profesional (psikolog, dokter, atau ahli terkait lainnya) apabila diperlukan demi kepentingan terbaik anak."
    },
    {
      title: "7. Additional Support Commitment",
      subtitle: "Komitmen Pendampingan Anak",
      descEn: "We agree to follow the school's recommendations regarding additional support required by the child, including any related consequences and costs.",
      descId: "Kami bersedia mengikuti arahan dan rekomendasi sekolah terkait kebutuhan pendampingan tambahan bagi anak, termasuk konsekuensi dan biaya yang mungkin timbul."
    },
    {
      title: "8. Withdrawal & Refund Policy",
      subtitle: "Ketentuan Pengunduran Diri & Pengembalian Dana",
      descEn: "We understand and agree that:\nKami memahami dan menyetujui bahwa:",
      children: (
        <div className="mt-2 space-y-2 ml-4">
          <p className="text-sm">
            <span className="font-bold text-gray-800">a. The registration fee of IDR 1,500,000 (one million rupiah) is non-refundable under any circumstances.</span><br />
            <span className="text-gray-500 italic">Biaya pendaftaran sebesar Rp 1.500.000 (satu juta rupiah) bersifat non-refundable atau tidak dapat dikembalikan dalam kondisi apapun.</span>
          </p>
          <p className="text-sm">
            <span className="font-bold text-gray-800">b. 50% (fifty percent) of the annual fee will be refunded if withdrawal is submitted before the academic year begins.</span><br />
            <span className="text-gray-500 italic">Biaya tahunan akan dikembalikan sebesar 50% (lima puluh persen) apabila pengunduran diri diajukan sebelum kegiatan akademik tahun ajaran dimulai.</span>
          </p>
          <p className="text-sm">
            <span className="font-bold text-gray-800">c. No refund will be given once the academic year has started.</span><br />
            <span className="text-gray-500 italic">Tidak ada pengembalian biaya apabila pengunduran diri dilakukan setelah kegiatan akademik dimulai.</span>
          </p>
          <p className="text-sm">
            <span className="font-bold text-gray-800">d. Eligible refunds will be processed within a maximum of 3 x 24 hours after the official withdrawal request is received.</span><br />
            <span className="text-gray-500 italic">Pengembalian dana (jika memenuhi syarat) akan diproses maksimal 3 x 24 jam sejak pengajuan pengunduran diri diterima secara resmi oleh pihak sekolah.</span>
          </p>
        </div>
      )
    },
    {
      title: "9. Payment Method",
      subtitle: "Metode Pembayaran",
      descEn: "All payments shall be made through the official school bank accounts as follows:\nSeluruh pembayaran dilakukan melalui rekening resmi sekolah sebagai berikut:",
      children: (
        <div className="mt-2 space-y-2 ml-4">
          <p className="text-sm">
            <span className="font-bold text-gray-800">• Bank BCA</span> (Yayasan Cahaya Pembangunan Global Indonesia)<br />
            <span className="text-gray-800">Account Number / No. Rekening: <strong>5555555188</strong></span>
          </p>
          <p className="text-sm">
            <span className="font-bold text-gray-800">• Bank BNI</span> (Yayasan Cahaya Pembangunan Global Indonesia)<br />
            <span className="text-gray-800">Account Number / No. Rekening: <strong>2028500224</strong></span>
          </p>
        </div>
      )
    },
    {
      title: "10. Financial Obligations",
      subtitle: "Kewajiban Pembayaran",
      descEn: "We agree that all fees are binding and must be paid in accordance with the school's terms and schedule. Late payments may result in administrative sanctions, including but not limited to suspension of services and/or restrictions on student participation in school activities.",
      descId: "Kami menyetujui bahwa seluruh kewajiban pembayaran bersifat mengikat dan wajib dipenuhi sesuai dengan ketentuan serta jadwal yang ditetapkan oleh sekolah. Keterlambatan pembayaran dapat dikenakan sanksi administratif, termasuk namun tidak terbatas pada penghentian layanan dan/atau pembatasan keikutsertaan siswa dalam kegiatan sekolah."
    },
    {
      title: "11. Communication & Resolution",
      subtitle: "Komunikasi dan Penyelesaian",
      descEn: "We agree that any concerns or differences will be resolved through proper communication and mutual understanding.",
      descId: "Kami memahami bahwa setiap perbedaan pendapat akan diselesaikan melalui komunikasi yang baik dan musyawarah."
    },
    {
      title: "12. Media Consent",
      subtitle: "Persetujuan Dokumentasi",
      descEn: "We give permission to the school to use our child's photos and/or videos for documentation and promotional purposes with proper discretion.",
      descId: "Kami memberikan izin kepada pihak sekolah untuk menggunakan foto dan/atau video anak untuk keperluan dokumentasi dan promosi dengan tetap memperhatikan etika dan kepatutan."
    },
    {
      title: "13. Limitation of Liability",
      subtitle: "Pembatasan Tanggung Jawab",
      descEn: "We give permission to the school to use our child's photos and/or videos for documentation and promotional purposes with proper discretion.",
      descId: "Kami memberikan izin kepada pihak sekolah untuk menggunakan foto dan/atau video anak untuk keperluan dokumentasi dan promosi dengan tetap memperhatikan etika dan kepatutan."
    }
  ]

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white rounded-[2rem] p-6 sm:p-10 shadow-sm border border-gray-100">
        <div className="mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">Declaration Agreement</h2>
          <p className="text-sm text-gray-500 italic">Harap baca dan setujui pernyataan di bawah ini.</p>
        </div>

        <div className="mb-8">
          <p className="font-bold text-gray-900 text-base">We hereby declare that:</p>
          <p className="text-gray-500 italic text-sm">Dengan ini kami menyatakan bahwa:</p>
        </div>

        <div className="space-y-6">
          {items.map((item, index) => (
            <div key={index} className="flex items-start">
              <div className="flex-1">
                <h4 className="font-bold text-gray-800 text-sm">{item.title}</h4>
                <p className="text-gray-500 italic text-xs mb-1">{item.subtitle}</p>

                {item.descEn && (
                  <p className="text-sm font-medium text-gray-800 mt-1 whitespace-pre-line">{item.descEn}</p>
                )}
                {item.descId && (
                  <p className="text-sm text-gray-500 italic whitespace-pre-line">{item.descId}</p>
                )}

                {item.children && item.children}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-8 border-t border-gray-100">
          <div
            className="flex items-center cursor-pointer group bg-gray-50/50 p-6 rounded-2xl border border-transparent hover:border-[#0c1839]/20 hover:bg-white transition-all shadow-sm"
            onClick={toggleAgreement}
          >
            <div className="flex-shrink-0 mr-4">
              {agreement ? (
                <div className="bg-[#0c1839] rounded-lg p-1 animate-in zoom-in duration-200">
                  <CheckSquare className="w-6 h-6 text-white" />
                </div>
              ) : (
                <div className="bg-white border-2 border-gray-200 rounded-lg p-1 group-hover:border-gray-300 transition-colors">
                  <Square className="w-6 h-6 text-transparent" />
                </div>
              )}
            </div>
            <div>
              <p className="font-bold text-gray-900 text-base sm:text-lg group-hover:text-[#0c1839] transition-colors">
                I agree to the declaration agreement
              </p>
              <p className="text-gray-500 italic text-sm">
                Saya menyetujui pernyataan persetujuan ini
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 pb-10">
        <button onClick={handleCancel} className="text-gray-400 font-bold hover:text-red-500 transition-colors text-sm px-4 py-2">
          Cancel Registration
        </button>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <button onClick={handlePrev} className="px-8 py-4 rounded-full font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors text-sm w-full sm:w-auto">
            Back
          </button>
          <button
            onClick={handleNext}
            disabled={!agreement}
            className="bg-[#0c1839] text-white w-full sm:w-auto px-12 py-4 rounded-full font-bold hover:bg-blue-900 transition-all shadow-lg hover:shadow-blue-900/20 disabled:opacity-50 text-sm transform hover:-translate-y-0.5"
          >
            Proceed to Payment
          </button>
        </div>
      </div>
    </div>
  )
}
