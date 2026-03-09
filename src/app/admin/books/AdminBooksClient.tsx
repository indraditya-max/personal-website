'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Edit2, Trash2, ChevronDown, ChevronRight, Eye, EyeOff, BookOpen } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Book, Chapter, Subchapter } from '@/types/database'

interface Props {
  books: Book[]
  chapters: (Chapter & { subchapters: Subchapter[] })[]
}

export default function AdminBooksClient({ books: initialBooks, chapters: initialChapters }: Props) {
  const supabase = createClient()
  const [books, setBooks] = useState(initialBooks)
  const [chapters, setChapters] = useState(initialChapters)
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [editingBook, setEditingBook] = useState<Partial<Book> | null>(null)
  const [editingSub, setEditingSub] = useState<Partial<Subchapter> | null>(null)
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set())
  const [view, setView] = useState<'list' | 'book' | 'editor'>('list')

  const bookChapters = chapters.filter(ch => ch.book_id === selectedBook?.id)

  // ── BOOK CRUD ──
  const saveBook = async () => {
    if (!editingBook?.title) return toast.error('Judul buku wajib diisi')
    const slug = editingBook.slug || editingBook.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    const payload = { ...editingBook, slug }

    if (editingBook.id) {
      const { error } = await supabase.from('books').update(payload).eq('id', editingBook.id)
      if (error) return toast.error('Gagal menyimpan')
      setBooks(bs => bs.map(b => b.id === editingBook.id ? { ...b, ...payload } as Book : b))
    } else {
      const { data, error } = await supabase.from('books').insert(payload).select().single()
      if (error) return toast.error('Gagal membuat buku')
      setBooks(bs => [...bs, data])
    }
    toast.success('Buku disimpan!')
    setEditingBook(null)
  }

  const togglePublish = async (book: Book) => {
    await supabase.from('books').update({ is_published: !book.is_published }).eq('id', book.id)
    setBooks(bs => bs.map(b => b.id === book.id ? { ...b, is_published: !b.is_published } : b))
    toast.success(book.is_published ? 'Buku disembunyikan' : 'Buku dipublikasikan')
  }

  const deleteBook = async (id: string) => {
    if (!confirm('Yakin hapus buku ini beserta semua isinya?')) return
    await supabase.from('books').delete().eq('id', id)
    setBooks(bs => bs.filter(b => b.id !== id))
    toast.success('Buku dihapus')
  }

  // ── CHAPTER CRUD ──
  const addChapter = async () => {
    if (!selectedBook) return
    const num = bookChapters.length + 1
    const { data, error } = await supabase.from('chapters').insert({
      book_id: selectedBook.id,
      title: `Bab ${num}`,
      chapter_number: num,
      sort_order: num,
    }).select().single()
    if (error) return toast.error('Gagal menambah bab')
    setChapters(cs => [...cs, { ...data, subchapters: [] }])
    toast.success('Bab ditambahkan')
  }

  const updateChapterTitle = async (ch: Chapter, title: string) => {
    await supabase.from('chapters').update({ title }).eq('id', ch.id)
    setChapters(cs => cs.map(c => c.id === ch.id ? { ...c, title } : c))
  }

  const deleteChapter = async (id: string) => {
    if (!confirm('Hapus bab ini dan semua sub-babnya?')) return
    await supabase.from('chapters').delete().eq('id', id)
    setChapters(cs => cs.filter(c => c.id !== id))
    toast.success('Bab dihapus')
  }

  // ── SUBCHAPTER CRUD ──
  const addSubchapter = async (chapterId: string, bookId: string) => {
    const ch = chapters.find(c => c.id === chapterId)
    if (!ch) return
    const num = (ch.subchapters?.length || 0) + 1
    const { data, error } = await supabase.from('subchapters').insert({
      chapter_id: chapterId,
      book_id: bookId,
      title: `Sub-bab ${ch.chapter_number}.${num}`,
      subchapter_number: `${ch.chapter_number}.${num}`,
      content: '',
      sort_order: num,
    }).select().single()
    if (error) return toast.error('Gagal menambah sub-bab')
    setChapters(cs => cs.map(c => c.id === chapterId ? { ...c, subchapters: [...(c.subchapters || []), data] } : c))
    setEditingSub(data)
    setView('editor')
    toast.success('Sub-bab ditambahkan')
  }

  const saveSubchapter = async () => {
    if (!editingSub?.id) return
    const { error } = await supabase.from('subchapters').update({
      title: editingSub.title,
      content: editingSub.content,
      content_en: editingSub.content_en,
    }).eq('id', editingSub.id)
    if (error) return toast.error('Gagal menyimpan')
    setChapters(cs => cs.map(ch => ({
      ...ch,
      subchapters: ch.subchapters.map(s => s.id === editingSub.id ? { ...s, ...editingSub } as Subchapter : s)
    })))
    toast.success('Konten disimpan!')
  }

  const deleteSubchapter = async (id: string, chapterId: string) => {
    if (!confirm('Hapus sub-bab ini?')) return
    await supabase.from('subchapters').delete().eq('id', id)
    setChapters(cs => cs.map(c => c.id === chapterId ? { ...c, subchapters: c.subchapters.filter(s => s.id !== id) } : c))
    toast.success('Sub-bab dihapus')
  }

  // ── RENDER ──

  if (view === 'editor' && editingSub) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <button onClick={() => setView('book')} className="btn-ghost flex items-center gap-2 mb-6 text-sm">
          ← Kembali ke daftar bab
        </button>
        <h2 className="font-serif text-2xl font-semibold text-primary-900 dark:text-white mb-6">Edit Sub-bab</h2>

        <div className="space-y-5">
          <div>
            <label className="label">Nomor Sub-bab</label>
            <input className="input" value={editingSub.subchapter_number || ''} readOnly />
          </div>
          <div>
            <label className="label">Judul (ID)</label>
            <input className="input" value={editingSub.title || ''} onChange={e => setEditingSub(s => ({ ...s!, title: e.target.value }))} />
          </div>
          <div>
            <label className="label">Konten (Bahasa Indonesia) — HTML</label>
            <textarea className="input min-h-[300px] font-mono text-sm"
              value={editingSub.content || ''}
              onChange={e => setEditingSub(s => ({ ...s!, content: e.target.value }))}
              placeholder="<p>Konten bab di sini...</p>" />
          </div>
          <div>
            <label className="label">Konten (English) — HTML</label>
            <textarea className="input min-h-[200px] font-mono text-sm"
              value={editingSub.content_en || ''}
              onChange={e => setEditingSub(s => ({ ...s!, content_en: e.target.value }))}
              placeholder="<p>English content here...</p>" />
          </div>
          <div className="flex gap-3">
            <button onClick={saveSubchapter} className="btn-primary">Simpan Konten</button>
            <button onClick={() => setView('book')} className="btn-secondary">Batal</button>
          </div>
        </div>
      </div>
    )
  }

  if (view === 'book' && selectedBook) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <button onClick={() => setView('list')} className="btn-ghost flex items-center gap-2 mb-6 text-sm">
          ← Semua Buku
        </button>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-primary-900 dark:text-white">{selectedBook.title}</h2>
            <p className="text-sm text-primary-500 mt-1">{bookChapters.length} bab · {bookChapters.reduce((a, c) => a + (c.subchapters?.length || 0), 0)} sub-bab</p>
          </div>
          <button onClick={addChapter} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Tambah Bab
          </button>
        </div>

        <div className="space-y-3">
          {bookChapters.map(ch => (
            <div key={ch.id} className="card overflow-hidden">
              <div className="flex items-center gap-3 p-4 bg-surface dark:bg-primary-800/50">
                <button onClick={() => setExpandedChapters(prev => {
                  const next = new Set(prev)
                  next.has(ch.id) ? next.delete(ch.id) : next.add(ch.id)
                  return next
                })} className="text-primary-500">
                  {expandedChapters.has(ch.id) ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
                <input className="flex-1 bg-transparent font-semibold text-primary-900 dark:text-white focus:outline-none"
                  defaultValue={ch.title}
                  onBlur={e => updateChapterTitle(ch, e.target.value)} />
                <span className="text-xs text-primary-400">{ch.subchapters?.length || 0} sub-bab</span>
                <button onClick={() => addSubchapter(ch.id, selectedBook.id)} className="text-primary-500 hover:text-primary-800 dark:hover:text-white transition-colors">
                  <Plus size={16} />
                </button>
                <button onClick={() => deleteChapter(ch.id)} className="text-red-400 hover:text-red-600 transition-colors">
                  <Trash2 size={15} />
                </button>
              </div>
              {expandedChapters.has(ch.id) && (
                <div className="divide-y divide-primary-100 dark:divide-primary-700">
                  {(ch.subchapters || []).map(sub => (
                    <div key={sub.id} className="flex items-center gap-3 px-6 py-3 hover:bg-surface dark:hover:bg-primary-800/30 transition-colors">
                      <span className="font-mono text-[11px] text-primary-400 w-10">{sub.subchapter_number}</span>
                      <span className="flex-1 text-sm text-primary-700 dark:text-primary-300">{sub.title}</span>
                      <button onClick={() => { setEditingSub(sub); setView('editor') }}
                        className="text-primary-500 hover:text-primary-800 dark:hover:text-white transition-colors">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => deleteSubchapter(sub.id, ch.id)}
                        className="text-red-400 hover:text-red-600 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // List view
  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="eyebrow mb-2">Admin</p>
          <h1 className="font-serif text-3xl font-semibold text-primary-900 dark:text-white">Kelola Buku</h1>
        </div>
        <button onClick={() => setEditingBook({})} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Tambah Buku
        </button>
      </div>

      {/* Book form modal */}
      {editingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-primary-900 border border-primary-100 dark:border-primary-700 rounded-sm p-8 w-full max-w-lg shadow-2xl">
            <h2 className="font-serif text-2xl mb-6">{editingBook.id ? 'Edit Buku' : 'Tambah Buku Baru'}</h2>
            <div className="space-y-4">
              <div>
                <label className="label">Judul (ID) *</label>
                <input className="input" value={editingBook.title || ''} onChange={e => setEditingBook(b => ({ ...b!, title: e.target.value }))} />
              </div>
              <div>
                <label className="label">Judul (EN)</label>
                <input className="input" value={editingBook.title_en || ''} onChange={e => setEditingBook(b => ({ ...b!, title_en: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Kategori</label>
                  <input className="input" value={editingBook.category || ''} onChange={e => setEditingBook(b => ({ ...b!, category: e.target.value }))} placeholder="Hukum, Filsafat..." />
                </div>
                <div>
                  <label className="label">Tahun Terbit</label>
                  <input className="input" type="number" value={editingBook.published_year || ''} onChange={e => setEditingBook(b => ({ ...b!, published_year: parseInt(e.target.value) }))} />
                </div>
              </div>
              <div>
                <label className="label">Deskripsi Singkat</label>
                <textarea className="input min-h-[80px]" value={editingBook.description || ''} onChange={e => setEditingBook(b => ({ ...b!, description: e.target.value }))} />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={saveBook} className="btn-primary flex-1">Simpan Buku</button>
                <button onClick={() => setEditingBook(null)} className="btn-secondary flex-1">Batal</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {books.map(book => (
          <div key={book.id} className="card p-5 flex items-center gap-5">
            <BookOpen size={20} className="text-primary-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-primary-900 dark:text-white">{book.title}</div>
              <div className="text-xs text-primary-400 mt-0.5">{book.category} · {book.published_year}</div>
            </div>
            <span className={`font-mono text-[10px] tracking-[0.1em] uppercase px-2 py-1 rounded-sm ${book.is_published ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
              {book.is_published ? 'Publik' : 'Draft'}
            </span>
            <div className="flex gap-2">
              <button onClick={() => { setSelectedBook(book); setView('book') }}
                className="p-2 text-primary-500 hover:text-primary-800 dark:hover:text-white transition-colors" title="Kelola Bab">
                <BookOpen size={16} />
              </button>
              <button onClick={() => setEditingBook(book)}
                className="p-2 text-primary-500 hover:text-primary-800 dark:hover:text-white transition-colors" title="Edit Info">
                <Edit2 size={16} />
              </button>
              <button onClick={() => togglePublish(book)}
                className="p-2 text-primary-500 hover:text-primary-800 dark:hover:text-white transition-colors" title="Toggle Publish">
                {book.is_published ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              <button onClick={() => deleteBook(book.id)}
                className="p-2 text-red-400 hover:text-red-600 transition-colors" title="Hapus">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {books.length === 0 && (
          <div className="text-center py-16 text-primary-400">
            <BookOpen size={32} className="mx-auto mb-3 opacity-40" />
            <p>Belum ada buku. Klik tombol di atas untuk menambah.</p>
          </div>
        )}
      </div>
    </div>
  )
}
