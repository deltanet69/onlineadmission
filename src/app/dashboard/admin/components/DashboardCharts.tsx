"use client"
import { useState } from 'react'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell
} from 'recharts'
import { Filter } from 'lucide-react'

interface DashboardChartsProps {
  attendanceData: any[];
  admissionData: any[];
}

export function DashboardCharts({ attendanceData, admissionData }: DashboardChartsProps) {
  const [filterClass, setFilterClass] = useState("All Classes")

  // Normally we would filter attendanceData based on `filterClass`. 
  // For demonstration, if "All Classes", show all, else filter to just that class
  const filteredAttendance = filterClass === "All Classes" 
    ? attendanceData
    : attendanceData.filter(d => d.name === filterClass)

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-extrabold text-gray-800">Student Attendance</h3>
            <p className="text-xs text-gray-500 font-medium mt-1">Daily attendance overview</p>
          </div>
          <div className="mt-4 sm:mt-0 relative group">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <Filter className="w-4 h-4 text-gray-400 group-hover:text-[#0e8df1] transition-colors" />
            </div>
            <select 
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-lg text-gray-700 bg-gray-50 focus:ring-2 focus:ring-[#0e8df1] focus:border-transparent outline-none appearance-none font-medium transition-all hover:bg-white cursor-pointer"
            >
              <option value="All Classes">All Classes</option>
              {attendanceData.map(d => (
                <option key={d.name} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={filteredAttendance}
              margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} />
              <RechartsTooltip 
                cursor={{fill: '#f8fafc'}}
                contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)'}}
              />
              <Legend wrapperStyle={{paddingTop: '20px'}} iconType="circle" />
              <Bar dataKey="Present" fill="#0e8df1" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="Late" fill="#f4bc2c" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="Permission" fill="#a8b2d1" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="Absence" fill="#e46a76" radius={[4, 4, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div>
          <h3 className="text-lg font-extrabold text-gray-800">Admission Status Tracking</h3>
          <p className="text-xs text-gray-500 font-medium mt-1">Real-time status comparison</p>
        </div>
        <div className="h-[300px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={admissionData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {admissionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip 
                contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                itemStyle={{fontWeight: 'bold'}}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{fontWeight: 600, fontSize: 13, color: '#475569'}} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  )
}
