import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminBooksClient from './AdminBooksClient'

export const metadata = { title: 'Kelola Buku — Admin' }

export default async function AdminBooksPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/')

  const { data: books } = await supabase.from('books').select('*').order('sort_order')
  const { data: chapters } = await supabase.from('chapters').select('*, subchapters(*)').order('sort_order')

  return <AdminBooksClient books={books || []} chapters={chapters || []} />
}
