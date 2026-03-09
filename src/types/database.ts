export type Role = 'pending' | 'member' | 'admin'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: Role
  bio: string | null
  created_at: string
  approved_at: string | null
}

export interface Book {
  id: string
  title: string
  title_en: string | null
  slug: string
  description: string | null
  description_en: string | null
  cover_url: string | null
  category: string | null
  published_year: number | null
  is_published: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface Chapter {
  id: string
  book_id: string
  title: string
  title_en: string | null
  chapter_number: number
  sort_order: number
  subchapters?: Subchapter[]
}

export interface Subchapter {
  id: string
  chapter_id: string
  book_id: string
  title: string
  title_en: string | null
  content: string | null
  content_en: string | null
  subchapter_number: string
  sort_order: number
}

export interface Post {
  id: string
  title: string
  title_en: string | null
  slug: string
  excerpt: string | null
  excerpt_en: string | null
  content: string | null
  content_en: string | null
  cover_url: string | null
  category: string | null
  tags: string[] | null
  is_published: boolean
  published_at: string | null
  created_at: string
}

export interface Subscriber {
  id: string
  email: string
  name: string | null
  is_active: boolean
  subscribed_at: string
}

export interface ReadingProgress {
  user_id: string
  book_id: string
  subchapter_id: string | null
  progress_percent: number
  updated_at: string
}

// For Supabase generic type
export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile>; Update: Partial<Profile> }
      books: { Row: Book; Insert: Partial<Book>; Update: Partial<Book> }
      chapters: { Row: Chapter; Insert: Partial<Chapter>; Update: Partial<Chapter> }
      subchapters: { Row: Subchapter; Insert: Partial<Subchapter>; Update: Partial<Subchapter> }
      posts: { Row: Post; Insert: Partial<Post>; Update: Partial<Post> }
      subscribers: { Row: Subscriber; Insert: Partial<Subscriber>; Update: Partial<Subscriber> }
      reading_progress: { Row: ReadingProgress; Insert: Partial<ReadingProgress>; Update: Partial<ReadingProgress> }
    }
  }
}
