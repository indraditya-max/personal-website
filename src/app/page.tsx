import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowRight, BookOpen, PenLine, Users } from 'lucide-react'
import type { Book, Post } from '@/types/database'

export default async function HomePage() {
  const supabase = createClient()

  const { data: books } = await supabase
    .from('books').select('*').eq('is_published', true)
    .order('sort_order').limit(3)

  const { data: posts } = await supabase
    .from('posts').select('id,title,slug,excerpt,category,published_at')
    .eq('is_published', true).order('published_at', { ascending: false }).limit(3)

  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Ahmad Fauzi'
  const [first, ...rest] = siteName.split(' ')

  return (
    <div className="animate-fade-in">

      {/* ── HERO ── */}
      <section className="min-h-[calc(100vh-68px)] grid md:grid-cols-2">
        <div className="flex flex-col justify-center px-8 md:px-16 py-20 border-b md:border-b-0 md:border-r border-primary-100 dark:border-primary-800">
          <p className="eyebrow mb-6">Penulis & Akademisi</p>
          <h1 className="heading-display text-5xl md:text-7xl text-primary-900 dark:text-white mb-4">
            {first}<br />
            <em className="text-primary-600 dark:text-primary-400">{rest.join(' ')}</em>
          </h1>
          <p className="font-serif text-xl italic text-primary-500 dark:text-primary-400 mb-6 leading-relaxed">
            Pemikiran yang ditulis adalah jembatan<br />antara ide dan peradaban.
          </p>
          <p className="text-primary-500 dark:text-primary-400 text-[15px] leading-relaxed max-w-md mb-10">
            Selamat datang di ruang tulis saya. Di sini saya berbagi buku, esai, dan refleksi tentang hukum, filsafat, dan kehidupan bermasyarakat.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/books" className="btn-primary">Jelajahi Buku</Link>
            <Link href="/about" className="btn-secondary">Tentang Saya</Link>
          </div>

          {/* Stats */}
          <div className="mt-16 pt-10 border-t border-primary-100 dark:border-primary-800 flex gap-10">
            {[
              { num: (books?.length || 0) + '+', label: 'Buku Diterbitkan' },
              { num: '12K+', label: 'Pembaca Aktif' },
              { num: '120+', label: 'Artikel Blog' },
            ].map(s => (
              <div key={s.label}>
                <div className="font-serif text-3xl font-semibold text-primary-800 dark:text-primary-200">{s.num}</div>
                <div className="font-mono text-[10px] tracking-[0.15em] uppercase text-primary-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero right — recent books */}
        <div className="hidden md:flex flex-col justify-center bg-surface dark:bg-primary-800/30 px-16 py-20 gap-6">
          <p className="eyebrow">Buku Terbaru</p>
          {(books as Book[] || []).map((book, i) => (
            <Link key={book.id} href={`/books/${book.slug}`}
              className="card card-hover p-5 flex gap-4 items-start group">
              <div className="w-1 self-stretch rounded-full flex-shrink-0"
                style={{ background: i === 0 ? '#334e68' : i === 1 ? '#b8941f' : '#627d98' }} />
              <div className="flex-1 min-w-0">
                <div className="font-serif text-base font-semibold text-primary-900 dark:text-white group-hover:text-primary-700 dark:group-hover:text-primary-300 leading-snug line-clamp-2">
                  {book.title}
                </div>
                <div className="text-xs text-primary-400 mt-1">{book.published_year} · {book.category}</div>
              </div>
              <span className="text-gold-500 text-xs flex-shrink-0">🔒</span>
            </Link>
          ))}
          <Link href="/books" className="btn-ghost flex items-center gap-2 mt-2">
            Lihat semua buku <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* ── ABOUT TEASER ── */}
      <section className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-3 gap-10 border-b border-primary-100 dark:border-primary-800">
        {[
          { icon: BookOpen, title: 'Karya Tulis', desc: `${(books?.length || 0)} buku dan lebih dari 50 artikel jurnal ilmiah terindeks internasional.` },
          { icon: PenLine, title: 'Blog & Esai', desc: 'Refleksi kritis tentang isu hukum, filsafat, dan kehidupan sosial yang dipublikasikan rutin.' },
          { icon: Users, title: 'Komunitas', desc: 'Bergabunglah dengan ribuan pembaca yang belajar bersama melalui program membership eksklusif.' },
        ].map(item => (
          <div key={item.title} className="flex flex-col gap-4">
            <item.icon size={24} className="text-primary-600 dark:text-primary-400" />
            <h3 className="font-serif text-xl font-semibold text-primary-900 dark:text-white">{item.title}</h3>
            <p className="text-sm text-primary-500 dark:text-primary-400 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* ── LATEST POSTS ── */}
      {posts && posts.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="eyebrow mb-4">Tulisan Terbaru</p>
              <h2 className="heading-section text-4xl text-primary-900 dark:text-white">
                Blog & <em>Artikel</em>
              </h2>
            </div>
            <Link href="/blog" className="btn-ghost hidden md:flex items-center gap-2">
              Semua artikel <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-px bg-primary-100 dark:bg-primary-800">
            {(posts as Post[]).map(post => (
              <Link key={post.id} href={`/blog/${post.slug}`}
                className="bg-surface-light dark:bg-primary-900 p-8 hover:bg-white dark:hover:bg-primary-800 transition-colors group">
                {post.category && (
                  <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-primary-500 dark:text-primary-400">
                    {post.category}
                  </span>
                )}
                <h3 className="font-serif text-xl font-semibold text-primary-900 dark:text-white mt-3 mb-3 leading-snug group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors">
                  {post.title}
                </h3>
                <p className="text-sm text-primary-500 dark:text-primary-400 leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>
                <div className="flex items-center gap-2 mt-6 text-xs text-primary-400">
                  <span>{post.published_at ? new Date(post.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── NEWSLETTER ── */}
      <section id="newsletter" className="bg-primary-800 dark:bg-primary-950 py-20 px-6">
        <div className="max-w-xl mx-auto text-center">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-primary-400 mb-4">Newsletter</p>
          <h2 className="font-serif text-3xl font-light text-white mb-4">
            Dapatkan tulisan terbaru<br /><em>langsung di inbox Anda</em>
          </h2>
          <p className="text-primary-400 text-sm mb-8">Esai, refleksi, dan info buku terbaru — dikirim setiap minggu. Tanpa spam.</p>
          <form className="flex gap-3 max-w-md mx-auto" action="/api/newsletter" method="POST">
            <input type="email" name="email" placeholder="email@anda.com" required
              className="flex-1 bg-primary-700 border border-primary-600 text-white placeholder:text-primary-500
                px-4 py-3 rounded-sm text-sm focus:outline-none focus:border-primary-400 transition-colors" />
            <button type="submit" className="bg-white text-primary-900 font-medium text-sm px-6 py-3 rounded-sm hover:bg-primary-100 transition-colors whitespace-nowrap">
              Berlangganan
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
