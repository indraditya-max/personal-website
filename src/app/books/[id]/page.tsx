import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import BookReader from '@/components/reader/BookReader'

interface Props {
  params: { id: string }
  searchParams: { chapter?: string; sub?: string }
}

export async function generateMetadata({ params }: Props) {
  const supabase = createClient()
  const { data: book } = await supabase.from('books').select('title').eq('slug', params.id).single()
  return { title: book?.title || 'Buku' }
}

export default async function BookReaderPage({ params, searchParams }: Props) {
  const supabase = createClient()

  // Auth check
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/books/' + params.id)

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (!profile || profile.role === 'pending') redirect('/login?msg=pending')

  // Fetch book
  const { data: book } = await supabase.from('books').select('*').eq('slug', params.id).eq('is_published', true).single()
  if (!book) notFound()

  // Fetch chapters with subchapters
  const { data: chapters } = await supabase
    .from('chapters')
    .select(`*, subchapters(*)`)
    .eq('book_id', book.id)
    .order('sort_order')

  // Sort subchapters
  const sortedChapters = (chapters || []).map(ch => ({
    ...ch,
    subchapters: (ch.subchapters || []).sort((a: any, b: any) => a.sort_order - b.sort_order)
  }))

  // Reading progress
  const { data: progress } = await supabase
    .from('reading_progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('book_id', book.id)
    .single()

  return (
    <BookReader
      book={book}
      chapters={sortedChapters}
      initialChapterId={searchParams.chapter}
      initialSubId={searchParams.sub}
      progress={progress}
      userId={user.id}
    />
  )
}
