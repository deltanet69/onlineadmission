"use server"

import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

/**
 * Updates the password for all registrations associated with the parent's email.
 */
export async function updateParentPassword(newPassword: string) {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("parent_session")
    
    if (!sessionCookie) {
      return { success: false, error: "Not authenticated" }
    }

    const registrationId = sessionCookie.value
    const supabase = await createClient()
    
    // 1. Find the current email associated with this session ID
    const { data: currentReg, error: fetchErr } = await supabase
      .from("registrations")
      .select("parent_email")
      .eq("id", registrationId)
      .single()

    if (fetchErr || !currentReg) {
      return { success: false, error: "Critical: Session registration not found." }
    }

    const email = currentReg.parent_email

    // 2. Update password for all registrations associated with this email
    const { error } = await supabase
      .from("registrations")
      .update({ temp_password: newPassword })
      .eq("parent_email", email)

    if (error) {
      console.error("Error updating password:", error)
      return { success: false, error: "Failed to update password." }
    }

    return { success: true }
  } catch (error) {
    console.error("Change password error:", error)
    return { success: false, error: "An unexpected error occurred." }
  }
}

/**
 * Updates the profile information (name, email, phone, address) 
 * for all registrations associated with the parent's current email.
 */
export async function updateParentProfile(formData: { 
  parent_name: string, 
  parent_email: string, 
  parent_phone: string, 
  parent_address: string 
}) {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("parent_session")
    
    if (!sessionCookie) {
      return { success: false, error: "Not authenticated" }
    }

    const registrationId = sessionCookie.value
    const supabase = await createClient()

    // 1. Get current registration to find the OLD email (lookup key)
    const { data: currentReg, error: fetchErr } = await supabase
      .from("registrations")
      .select("parent_email")
      .eq("id", registrationId)
      .single()

    if (fetchErr || !currentReg) {
      return { success: false, error: "Critical: Session registration not found." }
    }

    const oldEmail = currentReg.parent_email

    // 2. Update all records that had the old email with the NEW data
    const { error } = await supabase
      .from("registrations")
      .update({
        parent_name: formData.parent_name,
        parent_email: formData.parent_email,
        parent_phone: formData.parent_phone,
        parent_address: formData.parent_address
      })
      .eq("parent_email", oldEmail)

    if (error) {
      console.error("Error updating profile:", error)
      return { success: false, error: "Failed to update profile data." }
    }

    return { success: true }
  } catch (error) {
    console.error("Update profile error:", error)
    return { success: false, error: "An unexpected error occurred." }
  }
}
