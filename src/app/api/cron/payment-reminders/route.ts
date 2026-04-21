import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { Resend } from 'resend'

// Opt out of caching
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    // Optional Protection
    const authHeader = request.headers.get('authorization')
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized request' }, { status: 401 })
    }

    const supabase = await createClient()
    const resend = new Resend(process.env.RESEND_API_KEY)

    // Fetch all active waiting payments
    const { data: registrations, error } = await supabase
      .from('registrations')
      .select('*')
      .eq('status', 'waiting_payment')
      .is('payment_proof_url', null)

    if (error) {
      console.error("Cron fetch error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const now = new Date().getTime()
    let emailsSent = 0

    for (const reg of registrations) {
      if (!reg.payment_deadline) continue

      const deadlineItem = new Date(reg.payment_deadline).getTime()
      const distance = deadlineItem - now
      const hoursLeft = distance / (1000 * 60 * 60)

      if (hoursLeft > 0) {
        // Condition: Between 1 and 12 hours remaining, and 12h email not sent yet.
        if (hoursLeft <= 12 && hoursLeft > 1 && !reg.reminder_12h_sent) {
          await sendReminderEmail(resend, reg, "12 Jam");
          await supabase.from('registrations').update({ reminder_12h_sent: true }).eq('id', reg.id);
          emailsSent++
        } 
        // Condition: Less than 1 hour remaining, and 1h email not sent yet.
        else if (hoursLeft <= 1 && hoursLeft > 0 && !reg.reminder_1h_sent) {
          await sendReminderEmail(resend, reg, "1 Jam");
          await supabase.from('registrations').update({ reminder_1h_sent: true }).eq('id', reg.id);
          emailsSent++
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      scanned: registrations.length, 
      emailsSent 
    })

  } catch (err: any) {
    console.error("Cron execution error:", err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

async function sendReminderEmail(resend: Resend, reg: any, timeText: string) {
  return await resend.emails.send({
    from: 'Admission Jacos <admission@jacos.id>',
    to: [reg.parent_email],
    replyTo: 'admission@jacos.id',
    subject: `[JACOS] PENTING: Sisa Waktu ${timeText} Untuk Upload Bukti Pembayaran (${reg.id})`,
    html: `
      <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px 20px; color: #1e293b; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="background-color: #0c1839; color: white; padding: 10px 20px; border-radius: 6px; display: inline-block; font-weight: 800; letter-spacing: 1px;">JACOS</div>
        </div>
        
        <h2 style="color: #ef4444; font-size: 24px; margin-top: 10px; margin-bottom: 20px; text-align: center;">Batas Waktu Hampir Habis!</h2>
        
        <p style="font-size: 16px;">Assalamu'alaikum <strong>${reg.parent_name}</strong>,</p>
        <p style="font-size: 16px; color: #334155;">Ini adalah pengingat otomatis bahwa link unggahan bukti transfer pendaftaran untuk <strong>${reg.student_name}</strong> akan terkunci (kadaluwarsa) dalam rentang waktu terdekat: <strong>${timeText}</strong> lagi.</p>
        
        <div style="background-color: #f8fafc; border-left: 4px solid #ef4444; padding: 16px; margin: 24px 0; border-radius: 0 8px 8px 0;">
          <p style="margin: 0; color: #b91c1c; font-size: 15px;">Jika Anda telah melakukan pembayaran sebesar <strong>Rp ${Number(reg.total_payment).toLocaleString('id-ID')}</strong>, harap segera mengunggah buktinya agar sistem admin dapat mulai memverifikasi data Anda.</p>
        </div>
        
        <div style="text-align: center; margin: 36px 0;">
          <a href="https://jacos.id/registration/payment/${reg.payment_slug}" style="background-color: #0c1839; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block; font-size: 16px; box-shadow: 0 4px 6px -1px rgba(12, 24, 57, 0.2);">Akses Portal Upload Sekarang</a>
        </div>
        
        <p style="font-size: 14px; color: #64748b; margin-top: 24px; font-style: italic;">
          *Abaikan email ini jika Anda sudah membatalkan pendaftaran.
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 40px 0;" />
        <p style="font-size: 13px; color: #94a3b8; text-align: center; line-height: 1.8;">
          Tim Admission<br/>
          &copy; ${new Date().getFullYear()} Jakarta Cosmopolite Islamic School
        </p>
      </div>
    `
  })
}
