import { createClient } from "@/lib/supabase/server"
import { Users, GraduationCap, ClipboardCheck, TrendingUp, BookOpen, AlertCircle } from "lucide-react"
import { DashboardCharts } from "./components/DashboardCharts"
import Link from "next/link"

// Opt out of static rendering
export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  // 1. Fetch necessary counts
  const { count: studentCount } = await supabase.from('students').select('*', { count: 'exact', head: true })
  
  // New admissions (pending)
  const { data: newAdmissions } = await supabase.from('registrations')
    .select('id, parent_name, student_name, created_at, status')
    .order('created_at', { ascending: false })
    .limit(5)
    
  const { count: pendingAdmissionCount } = await supabase.from('registrations')
    .select('*', { count: 'exact', head: true })
    .in('status', ['waiting_payment', 'pending_verification'])

  const { count: totalAdmissionCount } = await supabase.from('registrations')
    .select('*', { count: 'exact', head: true })
    
  const { count: classCount } = await supabase.from('classes').select('*', { count: 'exact', head: true })
  
  // 2. Fetch Chart Data
  // For Admission Chart
  const { data: admissionRawData } = await supabase.from('registrations').select('status')
  let appCount = 0, pndCount = 0, rejCount = 0
  
  admissionRawData?.forEach(item => {
    if (item.status === 'approved') appCount++
    else if (item.status === 'rejected') rejCount++
    else pndCount++
  })

  // For Attendance (Simulated aggregation since we might not have attendance records yet)
  // Feel free to replace with actual fetching. Here we use dummy data formatted correctly.
  const attendanceData = [
    { name: 'Preschool P1', Present: 85, Late: 5, Permission: 8, Absence: 2 },
    { name: 'Preschool P2', Present: 88, Late: 4, Permission: 5, Absence: 3 },
    { name: 'Kindergarten K1', Present: 92, Late: 2, Permission: 4, Absence: 2 },
    { name: 'Kindergarten K2', Present: 90, Late: 3, Permission: 6, Absence: 1 },
    { name: 'Primary 1', Present: 95, Late: 1, Permission: 3, Absence: 1 },
  ]

  const admissionData = [
    { name: 'Approved', value: appCount, color: '#20c997' },
    { name: 'Pending', value: pndCount, color: '#f4bc2c' },
    { name: 'Rejected', value: rejCount, color: '#e46a76' },
  ]

  const metricsInfo = [
    { 
      title: "Total Students", 
      value: studentCount || 0, 
      icon: GraduationCap, 
      color: "bg-[#0e8df1]", 
      text: "text-[#0e8df1]", 
      bgInfo: "bg-[#0e8df1]/10",
      trend: "+12%" 
    },
    { 
      title: "Pending Admissions", 
      value: pendingAdmissionCount || 0, 
      icon: Users, 
      color: "bg-[#f4bc2c]", 
      text: "text-[#f4bc2c]", 
      bgInfo: "bg-[#f4bc2c]/10",
      trend: "Action Needed" 
    },
    { 
      title: "Total Admissions", 
      value: totalAdmissionCount || 0, 
      icon: ClipboardCheck, 
      color: "bg-[#20c997]", 
      text: "text-[#20c997]", 
      bgInfo: "bg-[#20c997]/10",
      trend: "+4.5%" 
    },
    { 
      title: "Active Classes", 
      value: classCount || 0, 
      icon: BookOpen, 
      color: "bg-[#e46a76]", 
      text: "text-[#e46a76]", 
      bgInfo: "bg-[#e46a76]/10",
      trend: "Stable" 
    },
  ]



  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
          <p className="text-gray-500 text-sm mt-1">Welcome to Jakarta Cosmopolite Islamic School Management Dashboard</p>
        </div>
        <button className="bg-[#0e8df1] text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-blue-600 shadow-lg shadow-blue-200 transition-all flex items-center">
          Generate Reports
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricsInfo.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br from-white to-gray-50 rounded-full group-hover:scale-150 transition-transform duration-500 z-0"></div>
            <div className="relative z-10 flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{card.title}</p>
                <h3 className="text-3xl font-extrabold text-gray-800">{card.value}</h3>
              </div>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.color} text-white shadow-lg`}>
                <card.icon className="w-6 h-6" />
              </div>
            </div>
            <div className={`relative z-10 mt-6 inline-flex items-center px-2 py-1 rounded text-xs font-bold ${card.text} ${card.bgInfo}`}>
              <TrendingUp className="w-3 h-3 mr-1" /> {card.trend}
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Charts Component */}
        <div className="xl:col-span-2 space-y-6">
          <DashboardCharts 
            attendanceData={attendanceData} 
            admissionData={admissionData} 
          />
        </div>

        {/* Realtime Recent Activities */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col h-full">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-extrabold text-gray-800">Recent Admissions</h3>
            <Link href="/dashboard/admin/admission" className="text-sm font-semibold text-[#0e8df1] hover:underline">
              View All
            </Link>
          </div>
          
          <div className="flex-1 space-y-5">
            {newAdmissions && newAdmissions.length > 0 ? (
              newAdmissions.map((act) => (
                <Link 
                  key={act.id} 
                  href={`/dashboard/admin/admission/${act.id}`}
                  className="flex space-x-4 items-start p-3 hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-100 group/item"
                >
                  <div className="mt-1">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 group-hover/item:bg-white transition-colors">
                      <Users className="w-5 h-5 text-[#0e8df1]" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-800 group-hover/item:text-[#0e8df1] transition-colors">
                      New Registration: <span>{act.student_name}</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-1">Parent: {act.parent_name}</p>
                    <div className="flex items-center mt-2 space-x-2">
                       <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${
                         act.status === 'waiting_payment' ? 'bg-amber-100 text-amber-700' : 
                         act.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                       }`}>
                         {act.status.replace('_', ' ')}
                       </span>
                       <span className="text-[10px] text-gray-400 font-mono">
                         {new Date(act.created_at).toLocaleDateString()}
                       </span>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full py-10 opacity-50">
                <AlertCircle className="w-10 h-10 text-gray-400 mb-3" />
                <p className="text-sm font-bold text-gray-500">No recent activities</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
