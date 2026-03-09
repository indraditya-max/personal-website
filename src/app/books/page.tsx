import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { Lock, BookOpen } from 'lucide-react'
import type { Book } from '@/types/database'

export const metadata = { title: 'Buku' }

export default async function BooksPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  let isMember = false
  if (user) {
    const { data: prof } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    isMember = prof?.role === 'member' || prof?.role === 'admin'
  }

  const { data: books } = await supabase
    .from('books').select('*').eq('is_published', true).order('sort_order')

  const coverColors = [
    'from-primary-700 to-primary-900',
    'from-amber-700 to-yellow-900',
    'from-slate-600 to-slate-900',
    'from-emerald-700 to-emerald-900',
    'from-rose-700 to-rose-900',
  ]

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="border-b border-primary-100 dark:border-primary-800 px-6 md:px-16 py-16">
        <p className="eyebrow mb-4">Karya Saya</p>
        <div className="flex items-end justify-between">
          <h1 className="heading-section text-5xl text-primary-900 dark:text-white">
            Perpustakaan <em>Buku</em>
          </h1>
          {!isMember && (
            <div className="hidden md:flex items-center gap-2 text-sm text-primary-500 dark:text-primary-400">
              <Lock size={14} />
              <span>Konten lengkap untuk member</span>
              <Link href="/register" className="text-primary-800 dark:text-primary-200 font-medium hover:underline ml-1">
                Daftar →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {(books as Book[] || []).map((book, i) => (
          <div key={book.id} className="card card-hover group flex flex-col overflow-hidden">
            {/* Cover */}
            <div className={`relative aspect-[3/4] max-h-56 bg-gradient-to-br ${coverColors[i % coverColors.length]} flex items-center justify-center`}>
              {book.cover_url ? (
                <Image src={book.cover_url} alt={book.title} fill className="object-cover" />
              ) : (
                <div className="text-center px-6">
                  <BookOpen size={32} className="text-white/40 mx-auto mb-3" />
                  <p className="font-serif text-white text-lg font-semibold leading-snug">{book.title}</p>
                </div>
              )}
              {/* Spine effect */}
              <div className="absolute left-0 top-0 bottom-0 w-2 bg-black/20" />
            </div>

            {/* Info */}
            <div className="p-6 flex flex-col flex-1">
              {book.category && (
                <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-primary-500 dark:text-primary-400 mb-2">
                  {book.category}
                </span>
              )}
              <h2 className="font-serif text-xl font-semibold text-primary-900 dark:text-white leading-snug mb-2 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors">
                {book.title}
              </h2>
              <p className="text-xs text-primary-400 mb-3">{book.published_year}</p>
              <p className="text-sm text-primary-500 dark:text-primary-400 leading-relaxed flex-1 line-clamp-3">
                {book.description}
              </p>
              <div className="mt-6 pt-4 border-t border-primary-100 dark:border-primary-800">
                {isMember ? (
                  <Link href={`/books/${book.slug}`} className="btn-primary w-full text-center block text-sm py-2.5">
                    Baca Sekarang
                  </Link>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="member-badge"><Lock size={12} /> Khusus Member</div>
                    <Link href="/register" className="btn-ghost text-xs">Daftar →</Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CTA for non-members */}
      {!isMember && (
        <div className="mx-6 mb-12 p-8 bg-surface dark:bg-primary-800/40 border border-primary-100 dark:border-primary-700 rounded-sm text-center">
          <Lock size={24} className="mx-auto mb-4 text-primary-400" />
          <h3 className="font-serif text-2xl text-primary-900 dark:text-white mb-2">Akses Semua Buku</h3>
          <p className="text-primary-500 dark:text-primary-400 text-sm mb-6 max-w-md mx-auto">
            Daftar sebagai member untuk membaca semua buku lengkap dengan navigasi bab dan sub-bab.
            Pendaftaran memerlukan persetujuan admin.
          </p>
          <Link href="/register" className="btn-primary">Daftar Membership</Link>
        </div>
      )}
    </div>
  )
}
