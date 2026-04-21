"use client"
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, BookOpen, GraduationCap, ClipboardCheck, Settings, RefreshCcw, Bell, Search, Menu, UserCircle, ChevronLeft, ChevronRight, X, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { logoutAction } from "@/app/(services)/auth/actions"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    if (confirm("Are you sure you want to logout?")) {
      setIsLoggingOut(true)
      await logoutAction()
    }
  }

  const sidebarLinks = [
    { name: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
    { name: "Classroom", href: "/dashboard/admin/classroom", icon: BookOpen },
    { name: "Teacher", href: "/dashboard/admin/teacher", icon: Users },
    { name: "Student", href: "/dashboard/admin/student", icon: GraduationCap },
    { name: "Admission", href: "/dashboard/admin/admission", icon: ClipboardCheck },
    { name: "User Management", href: "/dashboard/admin/users", icon: Users },
    { name: "Update Center", href: "/dashboard/admin/update-center", icon: RefreshCcw },
    { name: "Setting", href: "/dashboard/admin/setting", icon: Settings },
  ]

  const SidebarContent = () => (
    <>
      <div className="h-20 flex items-center justify-between px-6 border-b border-gray-100">
        <div className={`transition-all duration-300 ${collapsed ? "opacity-0 invisible w-0" : "opacity-100"}`}>
          <img src="/logo2.png" alt="Jacos Logo" className="h-10 w-auto object-contain" />
        </div>
        {collapsed && (
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xl md:flex hidden">
            JA
          </div>
        )}
        {!mobileOpen && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex w-8 h-8 items-center justify-center rounded-lg bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-6 space-y-1.5 custom-scrollbar">
        {sidebarLinks.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center rounded-xl transition-all duration-300 font-medium group ${collapsed && !mobileOpen ? 'justify-center p-3' : 'px-4 py-3'
                } ${isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                  : 'text-gray-500 hover:bg-blue-50 hover:text-blue-600'
                }`}
              title={collapsed ? item.name : ""}
            >
              <item.icon className={`w-5 h-5 transition-colors ${!collapsed || mobileOpen ? "mr-3" : ""} ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-blue-500'}`} />
              {(!collapsed || mobileOpen) && <span>{item.name}</span>}
            </Link>
          )
        })}
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex font-sans">
      {/* Desktop Sidebar */}
      <aside
        className={`bg-white border-r border-gray-100 hidden lg:flex flex-col min-h-screen fixed top-0 z-20 transition-all duration-300 ${collapsed ? "w-20" : "w-[270px]"
          }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-[270px] bg-white border-r border-gray-100 flex flex-col shadow-2xl z-50">
            <div className="absolute top-4 right-4">
              <button onClick={() => setMobileOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div
        className={`flex-1 flex flex-col min-w-0 bg-gray-50 transition-all duration-300 ${collapsed ? "lg:ml-20" : "lg:ml-[270px]"
          }`}
      >
        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center">
            <button
              className="text-gray-500 hover:text-[#0e8df1] lg:hidden focus:outline-none mr-4 transition-colors"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="relative hidden sm:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search resources, students, admissions..."
                className="pl-9 pr-4 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0e8df1]/20 focus:border-[#0e8df1] w-64 md:w-80 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-5">
            <button className="relative text-gray-400 hover:text-[#0e8df1] transition-colors p-2 rounded-full hover:bg-gray-50">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 border-2 border-white rounded-full"></span>
            </button>

            <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>

            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-3 text-gray-700 bg-gray-50 p-1.5 pr-4 rounded-full border border-gray-100">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center border border-blue-200 shadow-sm relative">
                  <UserCircle className="w-full h-full text-blue-600 absolute" />
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-bold text-gray-800 leading-none">Super Admin</p>
                  <p className="text-[11px] text-gray-500 font-medium tracking-tight mt-0.5">Headmaster</p>
                </div>
              </div>
              
              <button 
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-all border border-transparent hover:border-rose-100"
                title="Logout"
              >
                <LogOut className={`w-5 h-5 ${isLoggingOut ? "animate-pulse" : ""}`} />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-in fade-in zoom-in-95 duration-300">
          {children}
        </main>
      </div>
    </div>
  )
}
