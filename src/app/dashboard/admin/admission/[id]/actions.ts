"use server"

import { createClient } from "@/lib/supabase/server"
import { Resend } from "resend"
import { revalidatePath } from "next/cache"

export async function approveAdmission(regId: string) {
  const supabase = await createClient()
  const resend = new Resend(process.env.RESEND_API_KEY)

  // 1. Get the full registration data
  const { data: reg, error: fetchErr } = await supabase
    .from('registrations')
    .select('*')
    .eq('id', regId)
    .single()

  if (fetchErr || !reg) {
    return { success: false, error: "Registration not found." }
  }

  // 2. Update registration status to 'approved'
  const { error: updateErr } = await supabase
    .from('registrations')
    .update({ status: 'approved', portal_access: true })
    .eq('id', regId)

  if (updateErr) {
    return { success: false, error: updateErr.message }
  }

  // 3. Insert into students table (connected to student portal)
  const { error: studentErr } = await supabase
    .from('students')
    .upsert([{
      registration_id: regId,
      full_name: reg.student_name,
      date_of_birth: reg.date_of_birth,
      class_id: null,
      class_applied: reg.class_applied,
      parent_email: reg.parent_email,
      parent_phone: reg.parent_phone,
      status: 'active'
    }], { onConflict: 'registration_id', ignoreDuplicates: true })

  if (studentErr) {
    console.error("Failed to insert student:", studentErr.message)
    // Non-blocking: we still proceed with email
  }

  // 4. Send "Approved" Email
  try {
    await resend.emails.send({
      from: 'Admission Jacos <admission@jacos.id>',
      to: [reg.parent_email],
      replyTo: 'admission@jacos.id',
      subject: `[JACOS] 🎉 Pendaftaran ${reg.student_name} Telah Disetujui!`,
      html: `
        <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px 20px; color: #1e293b; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background-color: #0c1839; color: white; padding: 10px 20px; border-radius: 6px; display: inline-block; font-weight: 800; letter-spacing: 1px;">JACOS</div>
          </div>
          <div style="background-color: #dcfce7; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 30px;">
            <h2 style="color: #16a34a; margin: 0; font-size: 22px;">Selamat! Pendaftaran Disetujui ✅</h2>
          </div>
          <p style="font-size: 16px;">Assalamu'alaikum <strong>${reg.parent_name}</strong>,</p>
          <p style="font-size: 16px; color: #334155;">Kami dengan bangga mengumumkan bahwa pendaftaran <strong>${reg.student_name}</strong> telah <strong>diverifikasi dan disetujui</strong> oleh tim admin JACOS.</p>
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 20px; margin: 24px 0; border-radius: 8px;">
            <p style="margin: 0 0 6px 0; color: #475569; font-size: 14px; font-weight: 600;">Akses Portal Orang Tua</p>
            <p style="margin: 0 0 6px 0; font-size: 14px;"><strong>Email:</strong> ${reg.parent_email}</p>
            <p style="margin: 0; font-size: 14px;"><strong>Password Sementara:</strong> <code style="background:#e2e8f0; padding: 2px 8px; border-radius: 4px; font-size: 15px; font-weight: 700; letter-spacing: 2px;">${reg.temp_password}</code></p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://jacos.id/login" style="background-color: #0c1839; color: white; padding: 14px 30px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">Masuk ke Parent Portal</a>
          </div>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 40px 0;" />
          <p style="font-size: 13px; color: #94a3b8; text-align: center;">&copy; ${new Date().getFullYear()} Jakarta Cosmopolite Islamic School</p>
        </div>
      `
    })
  } catch (err) {
    console.error("Email send error:", err)
  }

  revalidatePath('/dashboard/admin/admission')
  revalidatePath(`/dashboard/admin/admission/${regId}`)
  return { success: true }
}

export async function rejectAdmission(regId: string, reason: string) {
  const supabase = await createClient()
  const resend = new Resend(process.env.RESEND_API_KEY)

  // 1. Get registration
  const { data: reg, error: fetchErr } = await supabase
    .from('registrations')
    .select('*')
    .eq('id', regId)
    .single()

  if (fetchErr || !reg) {
    return { success: false, error: "Registration not found." }
  }

  // 2. Update status
  const { error: updateErr } = await supabase
    .from('registrations')
    .update({ status: 'rejected' })
    .eq('id', regId)

  if (updateErr) {
    return { success: false, error: updateErr.message }
  }

  // 3. Send rejection email
  try {
    await resend.emails.send({
      from: 'Admission Jacos <admission@jacos.id>',
      to: [reg.parent_email],
      replyTo: 'admission@jacos.id',
      subject: `[JACOS] Update Pendaftaran ${reg.student_name}`,
      html: `
        <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px 20px; color: #1e293b; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background-color: #0c1839; color: white; padding: 10px 20px; border-radius: 6px; display: inline-block; font-weight: 800; letter-spacing: 1px;">JACOS</div>
          </div>
          <p style="font-size: 16px;">Assalamu'alaikum <strong>${reg.parent_name}</strong>,</p>
          <p style="font-size: 16px; color: #334155;">Kami menyampaikan bahwa pendaftaran <strong>${reg.student_name}</strong> saat ini tidak dapat kami proses lebih lanjut.</p>
          ${reason ? `<div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 24px 0; border-radius: 0 8px 8px 0;"><p style="margin: 0; color: #b91c1c;"><strong>Keterangan:</strong> ${reason}</p></div>` : ''}
          <p style="font-size: 15px; color: #334155;">Untuk informasi lebih lanjut, silakan hubungi tim kami di <a href="mailto:admission@jacos.id">admission@jacos.id</a></p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 40px 0;" />
          <p style="font-size: 13px; color: #94a3b8; text-align: center;">&copy; ${new Date().getFullYear()} Jakarta Cosmopolite Islamic School</p>
        </div>
      `
    })
  } catch (err) {
    console.error("Email send error:", err)
  }

  revalidatePath('/dashboard/admin/admission')
  revalidatePath(`/dashboard/admin/admission/${regId}`)
  return { success: true }
}
