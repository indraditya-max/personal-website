import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const email = formData.get('email') as string
  if (!email) return NextResponse.json({ error: 'Email diperlukan' }, { status: 400 })

  const supabase = createClient()
  const { error } = await supabase.from('subscribers').upsert({ email, is_active: true }, { onConflict: 'email' })
  if (error) return NextResponse.json({ error: 'Gagal mendaftar' }, { status: 500 })

  return NextResponse.redirect(new URL('/?subscribed=1', req.url))
}
