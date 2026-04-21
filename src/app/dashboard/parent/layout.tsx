"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, FolderOpen, CalendarCheck, FileSpreadsheet, UserCog, ChevronLeft, ChevronRight, Menu, X } from "lucide-react"
import { useState, useEffect } from "react"
import { getParentDashboardData } from "./actions"
import { logoutAction } from "@/app/(services)/auth/actions"

export default function ParentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [parentName, setParentName] = useState("Loading...")
  const [parentInitials, setParentInitials] = useState("..")

  useEffect(() => {
    const fetchProfile = async () => {
      const result = await getParentDashboardData()
      if (result.data?.parent_name) {
        setParentName(result.data.parent_name)
        const initials = result.data.parent_name
          .split(' ')
          .map((n: string) => n[0])
          .filter((_: any, i: number) => i < 2)
          .join('')
          .toUpperCase()
        setParentInitials(initials || "P")
      } else {
        setParentName("Parent")
        setParentInitials("P")
      }
    }
    fetchProfile()
  }, [])

  const handleLogout = async () => {
    await logoutAction()
  }

  const navItems = [
    { name: "Dashboard", href: "/dashboard/parent", icon: LayoutDashboard },
    { name: "Administrasi", href: "/dashboard/parent/payment-history", icon: FolderOpen },
    { name: "Attendance Data", href: "/dashboard/parent/attendance", icon: CalendarCheck },
    { name: "Student Report", href: "/dashboard/parent/student-report", icon: FileSpreadsheet },
    { name: "Account Management", href: "/dashboard/parent/account", icon: UserCog },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Overlay for Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`bg-white border-r border-gray-100 flex flex-col min-h-screen fixed z-50 transition-all duration-300 ${mobileOpen ? 'left-0 w-72' : '-left-72 md:left-0 ' + (collapsed ? 'md:w-20' : 'md:w-72')
        }`}>
        <div className={`h-20 flex items-center justify-between px-6 border-b border-gray-100 ${collapsed ? 'md:px-4' : 'px-8'}`}>
          <div className={`transition-all duration-300 ${collapsed ? 'scale-0 w-0' : 'scale-100'
            }`}>
            <img src="/logo2.png" alt="Jacos Logo" className="h-10 w-auto object-contain" />
          </div>
          {collapsed && (
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xl md:flex hidden">
              {parentInitials}
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-8 h-8 md:flex hidden items-center justify-center rounded-lg bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center rounded-xl transition-all duration-300 font-medium group ${collapsed ? 'justify-center p-3' : 'px-4 py-3.5'
                  } ${isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                    : 'text-gray-500 hover:bg-blue-50 hover:text-blue-600'
                  }`}
                title={collapsed ? item.name : ""}
              >
                <item.icon className={`w-5 h-5 transition-colors ${collapsed ? '' : 'mr-3'
                  } ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-blue-500'}`} />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            )
          })}
        </div>

        <div className={`p-4 border-t border-gray-100 ${collapsed ? 'flex justify-center' : ''}`}>
          <button
            onClick={handleLogout}
            className={`flex items-center justify-center bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors ${collapsed ? 'w-12 h-12 p-0' : 'w-full px-4 py-3'
              }`}
          >
            {collapsed ? <X className="w-5 h-5" /> : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${collapsed ? 'md:ml-20' : 'md:ml-72'
        }`}>
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden text-gray-500 hover:text-blue-600"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-gray-800 hidden md:block">
              {navItems.find(i => i.href === pathname)?.name || "Dashboard"}
            </h1>
          </div>
          <div className="md:hidden">
            <img src="/logo.png" alt="Jacos Logo" className="h-8 w-auto object-contain" />
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative cursor-pointer mr-2 transition-transform hover:scale-105" title="Notifications">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-bell text-gray-500 hover:text-blue-600 transition-colors"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
              <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white animate-pulse"></span>
            </div>
            
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold border border-blue-200 shadow-sm cursor-pointer hover:bg-blue-200 transition-colors">
              {parentInitials}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-gray-800 tracking-tight">{parentName}</p>
              <p className="text-xs text-gray-500 font-medium">Parent Role</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 w-full max-w-7xl mx-auto">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
