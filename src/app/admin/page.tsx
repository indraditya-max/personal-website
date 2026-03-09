import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, FileText, Users, Mail, TrendingUp, Clock } from 'lucide-react'

export const metadata = { title: 'Admin Dashboard' }

export default async function AdminPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/')

  // Stats
  const [books, posts, members, pending, subscribers] = await Promise.all([
    supabase.from('books').select('id', { count: 'exact', head: true }),
    supabase.from('posts').select('id', { count: 'exact', head: true }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'member'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'pending'),
    supabase.from('subscribers').select('id', { count: 'exact', head: true }).eq('is_active', true),
  ])

  const stats = [
    { label: 'Total Buku', value: books.count || 0, icon: BookOpen, href: '/admin/books', color: 'text-blue-600' },
    { label: 'Artikel Blog', value: posts.count || 0, icon: FileText, href: '/admin/blog', color: 'text-emerald-600' },
    { label: 'Member Aktif', value: members.count || 0, icon: Users, href: '/admin/members', color: 'text-purple-600' },
    { label: 'Menunggu Approval', value: pending.count || 0, icon: Clock, href: '/admin/members?filter=pending', color: 'text-amber-600' },
    { label: 'Newsletter', value: subscribers.count || 0, icon: Mail, href: '/admin/members?tab=newsletter', color: 'text-rose-600' },
  ]

  const menuItems = [
    { href: '/admin/books', icon: BookOpen, title: 'Kelola Buku', desc: 'Tambah, edit, atur bab dan sub-bab buku' },
    { href: '/admin/blog', icon: FileText, title: 'Kelola Blog', desc: 'Tulis dan kelola artikel blog' },
    { href: '/admin/members', icon: Users, title: 'Kelola Member', desc: `${pending.count || 0} pendaftaran menunggu approval` },
    { href: '/admin/members?tab=newsletter', icon: Mail, title: 'Newsletter', desc: 'Kirim newsletter ke subscriber' },
  ]

  return (
    <div className="animate-fade-in max-w-6xl mx-auto px-6 py-12">
      <div className="mb-10">
        <p className="eyebrow mb-3">Panel Admin</p>
        <h1 className="heading-section text-4xl text-primary-900 dark:text-white">Dashboard</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
        {stats.map(s => (
          <Link key={s.label} href={s.href}
            className="card card-hover p-5 flex flex-col gap-3">
            <s.icon size={20} className={s.color} />
            <div>
              <div className="font-serif text-3xl font-semibold text-primary-900 dark:text-white">{s.value}</div>
              <div className="font-mono text-[10px] tracking-[0.1em] uppercase text-primary-400 mt-1">{s.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Menu Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {menuItems.map(item => (
          <Link key={item.href} href={item.href}
            className="card card-hover p-6 flex gap-5 items-start group">
            <div className="w-10 h-10 bg-surface dark:bg-primary-700 rounded-sm flex items-center justify-center flex-shrink-0 group-hover:bg-primary-100 dark:group-hover:bg-primary-600 transition-colors">
              <item.icon size={20} className="text-primary-700 dark:text-primary-300" />
            </div>
            <div>
              <h3 className="font-semibold text-primary-900 dark:text-white mb-1 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors">
                {item.title}
              </h3>
              <p className="text-sm text-primary-500 dark:text-primary-400">{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick links */}
      <div className="mt-8 p-4 bg-surface dark:bg-primary-800/40 border border-primary-100 dark:border-primary-700 rounded-sm text-sm text-primary-500 dark:text-primary-400">
        Lihat website: <Link href="/" className="text-primary-700 dark:text-primary-300 hover:underline">Beranda</Link> ·{' '}
        <Link href="/books" className="text-primary-700 dark:text-primary-300 hover:underline">Buku</Link> ·{' '}
        <Link href="/blog" className="text-primary-700 dark:text-primary-300 hover:underline">Blog</Link>
      </div>
    </div>
  )
}
