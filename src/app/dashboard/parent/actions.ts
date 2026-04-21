"use server"

import { createClient } from "@/lib/supabase/server"

export async function getParentDashboardData() {
  const supabase = await createClient()

  // Ambil user dari Supabase Auth session
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: "Not authenticated" }
  }

  // Ambil data registrasi berdasarkan email user yang login
  const { data, error } = await supabase
    .from("registrations")
    .select("id, student_name, class_applied, parent_name, parent_email, parent_phone, parent_address, status")
    .eq("parent_email", user.email)
    .order("created_at", { ascending: false })
    .limit(1)
    .single()

  if (error || !data) {
    return { error: "Failed to fetch dashboard data" }
  }

  return { data }
}
