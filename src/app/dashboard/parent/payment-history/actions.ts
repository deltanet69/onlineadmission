"use server"

import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

export async function getPaymentHistory() {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user || !user.email) {
    return { error: "Not authenticated" }
  }

  // Fetch all registrations for this parent
  const { data: registrations, error } = await supabase
    .from("registrations")
    .select("id, parent_name, parent_email, parent_phone, student_name, class_applied, payment_bank, unique_code, total_payment, status, created_at, payment_proof_url, payment_slug")
    .eq("parent_email", user.email)
    .order("created_at", { ascending: false })

  if (error) {
    return { error: "Failed to fetch registrations" }
  }

  return { registrations }
}
