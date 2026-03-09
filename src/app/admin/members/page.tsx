import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminMembersClient from './AdminMembersClient'

export const metadata = { title: 'Kelola Member — Admin' }

export default async function AdminMembersPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/')

  const { data: profiles } = await supabase
    .from('profiles').select('*')
    .neq('role', 'admin')
    .order('created_at', { ascending: false })

  return <AdminMembersClient profiles={profiles || []} />
}
