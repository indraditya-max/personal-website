'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search, ChevronDown, ChevronRight, ArrowLeft, ArrowRight, Menu, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Book, Chapter, Subchapter, ReadingProgress } from '@/types/database'

interface Props {
  book: Book
  chapters: (Chapter & { subchapters: Subchapter[] })[]
  initialChapterId?: string
  initialSubId?: string
  progress: ReadingProgress | null
  userId: string
}

export default function BookReader({ book, chapters, initialSubId, progress, userId }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [openChapters, setOpenChapters] = useState<Set<string>>(new Set([chapters[0]?.id]))
  const [activeSubId, setActiveSubId] = useState<string | null>(initialSubId || chapters[0]?.subchapters[0]?.id || null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Subchapter[]>([])

  const allSubs = chapters.flatMap(ch => ch.subchapters)
  const activeSub = allSubs.find(s => s.id === activeSubId)
  const activeIndex = allSubs.findIndex(s => s.id === activeSubId)
  const prevSub = activeIndex > 0 ? allSubs[activeIndex - 1] : null
  const nextSub = activeIndex < allSubs.length - 1 ? allSubs[activeIndex + 1] : null
  const progressPercent = allSubs.length > 0 ? Math.round(((activeIndex + 1) / allSubs.length) * 100) : 0

  // Save progress
  const saveProgress = useCallback(async (subId: string, percent: number) => {
    await supabase.from('reading_progress').upsert({
      user_id: userId,
      book_id: book.id,
      subchapter_id: subId,
      progress_percent: percent,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,book_id' })
  }, [userId, book.id])

  const navigateTo = (sub: Subchapter) => {
    setActiveSubId(sub.id)
    const percent = Math.round(((allSubs.indexOf(sub) + 1) / allSubs.length) * 100)
    saveProgress(sub.id, percent)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Search
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return }
    const q = searchQuery.toLowerCase()
    setSearchResults(allSubs.filter(s =>
      s.title.toLowerCase().includes(q) || s.content?.toLowerCase().includes(q)
    ).slice(0, 8))
  }, [searchQuery])

  return (
    <div className="flex min-h-[calc(100vh-68px)]">

      {/* ── SIDEBAR ── */}
      <aside className={`${sidebarOpen ? 'w-72' : 'w-0'} transition-all duration-300 overflow-hidden
        border-r border-primary-100 dark:border-primary-800 bg-surface-light dark:bg-primary-900
        flex flex-col sticky top-[68px] h-[calc(100vh-68px)] flex-shrink-0`}>

        {/* Book info */}
        <div className="p-5 border-b border-primary-100 dark:border-primary-800">
          <h2 className="font-serif text-base font-semibold text-primary-900 dark:text-white leading-snug line-clamp-2">
            {book.title}
          </h2>
          <p className="text-xs text-primary-400 mt-1">{book.published_year}</p>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-primary-100 dark:border-primary-800">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400" />
            <input
              type="text"
              placeholder="Cari dalam buku..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input pl-8 py-2 text-[13px]"
            />
          </div>
          {searchResults.length > 0 && (
            <div className="mt-2 bg-white dark:bg-primary-800 border border-primary-100 dark:border-primary-700 rounded-sm shadow-lg max-h-48 overflow-y-auto">
              {searchResults.map(s => (
                <button key={s.id} onClick={() => { navigateTo(s); setSearchQuery('') }}
                  className="w-full text-left px-4 py-2.5 hover:bg-surface dark:hover:bg-primary-700 transition-colors">
                  <p className="text-xs font-medium text-primary-800 dark:text-primary-200 line-clamp-1">{s.title}</p>
                  <p className="text-[11px] text-primary-400 mt-0.5">{s.subchapter_number}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Progress */}
        <div className="px-5 py-3 border-b border-primary-100 dark:border-primary-800 flex items-center gap-3">
          <span className="font-mono text-[10px] text-primary-400 whitespace-nowrap">{progressPercent}% selesai</span>
          <div className="flex-1 h-1 bg-primary-100 dark:bg-primary-700 rounded-full overflow-hidden">
            <div className="h-full bg-primary-700 dark:bg-primary-400 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        {/* TOC */}
        <div className="flex-1 overflow-y-auto py-3">
          {chapters.map(ch => (
            <div key={ch.id}>
              <button
                onClick={() => setOpenChapters(prev => {
                  const next = new Set(prev)
                  next.has(ch.id) ? next.delete(ch.id) : next.add(ch.id)
                  return next
                })}
                className="w-full flex items-center justify-between px-5 py-2.5 text-left
                  hover:bg-primary-50 dark:hover:bg-primary-800/50 transition-colors group">
                <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-primary-600 dark:text-primary-400 group-hover:text-primary-800 dark:group-hover:text-white transition-colors">
                  BAB {ch.chapter_number} — {ch.title}
                </span>
                {openChapters.has(ch.id) ? <ChevronDown size={12} className="text-primary-400 flex-shrink-0" /> : <ChevronRight size={12} className="text-primary-400 flex-shrink-0" />}
              </button>

              {openChapters.has(ch.id) && (
                <div className="pl-3">
                  {ch.subchapters.map(sub => (
                    <button key={sub.id} onClick={() => navigateTo(sub)}
                      className={`w-full text-left px-4 py-2 border-l-2 transition-all text-[13px] leading-snug
                        ${activeSubId === sub.id
                          ? 'border-primary-700 dark:border-primary-400 text-primary-900 dark:text-white bg-primary-50 dark:bg-primary-800/50'
                          : 'border-primary-100 dark:border-primary-800 text-primary-500 dark:text-primary-400 hover:border-primary-400 hover:text-primary-800 dark:hover:text-primary-200'
                        }`}>
                      {sub.subchapter_number} {sub.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 overflow-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-white/90 dark:bg-primary-900/90 backdrop-blur border-b border-primary-100 dark:border-primary-800 px-6 py-3 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(o => !o)}
            className="text-primary-500 hover:text-primary-800 dark:hover:text-white transition-colors">
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="flex-1 min-w-0">
            <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-primary-400 truncate">
              {activeSub?.subchapter_number} — {activeSub?.title}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => prevSub && navigateTo(prevSub)} disabled={!prevSub}
              className="p-2 text-primary-500 hover:text-primary-800 dark:hover:text-white disabled:opacity-30 transition-colors">
              <ArrowLeft size={16} />
            </button>
            <button onClick={() => nextSub && navigateTo(nextSub)} disabled={!nextSub}
              className="p-2 text-primary-500 hover:text-primary-800 dark:hover:text-white disabled:opacity-30 transition-colors">
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Reading area */}
        <div className="max-w-2xl mx-auto px-6 md:px-12 py-16">
          {activeSub ? (
            <>
              <div className="font-mono text-[11px] tracking-[0.2em] uppercase text-gold-500 mb-4">
                {activeSub.subchapter_number}
              </div>
              <h1 className="font-serif text-4xl md:text-5xl font-light text-primary-900 dark:text-white mb-3 leading-tight">
                {activeSub.title}
              </h1>
              <div className="w-12 h-px bg-primary-300 dark:bg-primary-600 mb-10" />
              <div
                className="reading-content"
                dangerouslySetInnerHTML={{ __html: activeSub.content || '<p><em>Konten belum tersedia.</em></p>' }}
              />
              {/* Nav buttons */}
              <div className="flex justify-between mt-16 pt-8 border-t border-primary-100 dark:border-primary-800 gap-4">
                {prevSub ? (
                  <button onClick={() => navigateTo(prevSub)}
                    className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-900 dark:hover:text-white transition-colors">
                    <ArrowLeft size={14} />
                    <span className="line-clamp-1">{prevSub.subchapter_number} {prevSub.title}</span>
                  </button>
                ) : <div />}
                {nextSub && (
                  <button onClick={() => navigateTo(nextSub)}
                    className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-900 dark:hover:text-white transition-colors text-right">
                    <span className="line-clamp-1">{nextSub.subchapter_number} {nextSub.title}</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-20 text-primary-400">
              <p className="font-serif text-2xl mb-2">Pilih sub-bab untuk mulai membaca</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
