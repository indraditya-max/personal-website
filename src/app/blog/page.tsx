import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Post } from '@/types/database'

export const metadata = { title: 'Blog' }

export default async function BlogPage() {
  const supabase = createClient()
  const { data: posts } = await supabase
    .from('posts').select('*').eq('is_published', true)
    .order('published_at', { ascending: false })

  const featured = posts?.[0]
  const rest = posts?.slice(1) || []

  const categories = [...new Set(posts?.map(p => p.category).filter(Boolean))]

  return (
    <div className="animate-fade-in">
      <div className="border-b border-primary-100 dark:border-primary-800 px-6 md:px-16 py-16">
        <p className="eyebrow mb-4">Tulisan & Refleksi</p>
        <h1 className="heading-section text-5xl text-primary-900 dark:text-white">Blog & <em>Artikel</em></h1>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-12">
        {/* Main content */}
        <div className="md:col-span-2 space-y-8">
          {featured && (
            <Link href={`/blog/${featured.slug}`}
              className="block card card-hover overflow-hidden group">
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  {featured.category && (
                    <span className="font-mono text-[10px] tracking-[0.15em] uppercase bg-primary-800 text-white px-2.5 py-1 rounded-sm">
                      {featured.category}
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-primary-400">
                    {featured.published_at ? new Date(featured.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                  </span>
                </div>
                <h2 className="font-serif text-3xl font-semibold text-primary-900 dark:text-white leading-snug mb-4 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors">
                  {featured.title}
                </h2>
                <p className="text-primary-500 dark:text-primary-400 leading-relaxed mb-6">{featured.excerpt}</p>
                <span className="font-mono text-[11px] tracking-[0.1em] uppercase text-primary-600 dark:text-primary-400">
                  Baca selengkapnya →
                </span>
              </div>
            </Link>
          )}

          <div className="grid gap-4">
            {(rest as Post[]).map(post => (
              <Link key={post.id} href={`/blog/${post.slug}`}
                className="card card-hover p-6 flex gap-6 items-start group">
                <div className="flex-1 min-w-0">
                  {post.category && (
                    <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-primary-500 dark:text-primary-400 mb-2 block">
                      {post.category}
                    </span>
                  )}
                  <h3 className="font-serif text-xl font-semibold text-primary-900 dark:text-white leading-snug mb-2 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-sm text-primary-500 dark:text-primary-400 line-clamp-2 leading-relaxed">{post.excerpt}</p>
                </div>
                <div className="font-mono text-[10px] text-primary-400 whitespace-nowrap pt-1">
                  {post.published_at ? new Date(post.published_at).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : ''}
                </div>
              </Link>
            ))}
            {!posts?.length && (
              <div className="text-center py-16 text-primary-400 font-serif text-xl">
                Artikel segera hadir...
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-8">
          {/* Newsletter */}
          <div className="bg-primary-800 dark:bg-primary-950 p-6 rounded-sm">
            <h3 className="font-serif text-xl font-semibold text-white mb-2">Newsletter</h3>
            <p className="text-sm text-primary-300 leading-relaxed mb-5">Esai dan refleksi terbaru langsung di inbox Anda.</p>
            <form className="space-y-3" action="/api/newsletter" method="POST">
              <input type="email" name="email" placeholder="email@anda.com" required
                className="w-full bg-primary-700 border border-primary-600 text-white placeholder:text-primary-500 px-4 py-2.5 rounded-sm text-sm focus:outline-none focus:border-primary-400 transition-colors" />
              <button type="submit" className="w-full bg-white text-primary-900 font-medium text-sm py-2.5 rounded-sm hover:bg-primary-100 transition-colors">
                Berlangganan
              </button>
            </form>
          </div>

          {/* Categories */}
          {categories.length > 0 && (
            <div>
              <p className="eyebrow mb-4">Kategori</p>
              <div className="space-y-1">
                {categories.map(cat => (
                  <div key={cat} className="flex justify-between items-center py-2.5 border-b border-primary-100 dark:border-primary-800 text-sm">
                    <span className="text-primary-700 dark:text-primary-300">{cat}</span>
                    <span className="font-mono text-[11px] text-primary-400">
                      {posts?.filter(p => p.category === cat).length}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Donasi */}
          <div>
            <p className="eyebrow mb-4">Dukung Karya Ini</p>
            <p className="text-sm text-primary-500 dark:text-primary-400 leading-relaxed mb-4">
              Jika tulisan-tulisan ini bermanfaat, Anda dapat mendukung karya saya melalui:
            </p>
            <div className="space-y-2">
              <a href={process.env.NEXT_PUBLIC_SAWERIA_URL} target="_blank" rel="noopener noreferrer"
                className="btn-primary w-full text-center block text-sm">☕ Saweria</a>
              <a href={process.env.NEXT_PUBLIC_TRAKTEER_URL} target="_blank" rel="noopener noreferrer"
                className="btn-secondary w-full text-center block text-sm">🎉 Trakteer</a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
