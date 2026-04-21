export default function AdmissionLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col font-sans items-center px-4 sm:px-6 md:px-8">
      {/* Container to sync header and main width */}
      <div className="w-full max-w-7xl flex flex-col items-center">
        <header className="w-full mt-4 sm:mt-6 bg-[#0c1839] text-white rounded-[2rem] px-6 sm:px-10 py-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center">
            <img src="/logo2.png" alt="Logo" className="h-8 sm:h-11 w-auto object-contain" />
          </div>
          <div className="flex items-center gap-3 sm:gap-8 text-sm">
            <a href="https://jacos.id" className="hidden md:block font-normal hover:text-gray-300">Website Jacos.id</a>
            <a href="/login" className="bg-[#ffbb00] text-black px-6 sm:px-8 py-2.5 rounded-full font-bold hover:bg-[#e5a800] transition-colors text-xs sm:text-sm whitespace-nowrap">Login</a>
          </div>
        </header>
        <main className="w-full pb-8 mt-6 sm:mt-10">
          {children}
        </main>
      </div>
    </div>
  )
}
