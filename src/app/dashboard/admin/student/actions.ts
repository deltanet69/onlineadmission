"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function syncStudentsFromApproved() {
  const supabase = await createClient()

  // Get all approved registrations
  const { data: approvedRegs, error: regErr } = await supabase
    .from('registrations')
    .select('id, student_name, date_of_birth, class_applied, parent_email, parent_phone')
    .eq('status', 'approved')

  if (regErr || !approvedRegs || approvedRegs.length === 0) {
    return { success: false, error: regErr?.message || 'No approved registrations found', synced: 0 }
  }

  // Get existing student registration_ids to avoid duplicates
  const { data: existingStudents } = await supabase
    .from('students')
    .select('registration_id')

  const existingRegIds = new Set((existingStudents || []).map((s: any) => s.registration_id))

  // Filter: only those not yet in students table
  const toInsert = approvedRegs
    .filter(r => !existingRegIds.has(r.id))
    .map(r => ({
      full_name: r.student_name,
      date_of_birth: r.date_of_birth || null,
      class_applied: r.class_applied || null,
      parent_email: r.parent_email || null,
      parent_phone: r.parent_phone || null,
      registration_id: r.id,
      class_id: null,
      status: 'active',
    }))

  if (toInsert.length === 0) {
    return { success: true, synced: 0, message: 'All approved registrations already synced.' }
  }

  const { error: insertErr } = await supabase
    .from('students')
    .insert(toInsert)

  if (insertErr) {
    return { success: false, error: insertErr.message, synced: 0 }
  }

  revalidatePath('/dashboard/admin/student')
  return { success: true, synced: toInsert.length }
}
