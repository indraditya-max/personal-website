-- ═══════════════════════════════════════════════
-- PERSONAL WEBSITE — DATABASE SCHEMA
-- Jalankan ini di Supabase SQL Editor
-- ═══════════════════════════════════════════════

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────
-- PROFILES (extends Supabase auth.users)
-- ─────────────────────────────────────────────
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  role text not null default 'pending' check (role in ('pending', 'member', 'admin')),
  bio text,
  created_at timestamptz default now(),
  approved_at timestamptz,
  approved_by uuid references public.profiles(id)
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────
-- BOOKS
-- ─────────────────────────────────────────────
create table public.books (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  title_en text,
  slug text unique not null,
  description text,
  description_en text,
  cover_url text,
  category text,
  published_year int,
  is_published boolean default false,
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─────────────────────────────────────────────
-- CHAPTERS
-- ─────────────────────────────────────────────
create table public.chapters (
  id uuid default uuid_generate_v4() primary key,
  book_id uuid references public.books(id) on delete cascade not null,
  title text not null,
  title_en text,
  chapter_number int not null,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ─────────────────────────────────────────────
-- SUBCHAPTERS (isi konten sesungguhnya)
-- ─────────────────────────────────────────────
create table public.subchapters (
  id uuid default uuid_generate_v4() primary key,
  chapter_id uuid references public.chapters(id) on delete cascade not null,
  book_id uuid references public.books(id) on delete cascade not null,
  title text not null,
  title_en text,
  content text,           -- Konten bahasa Indonesia (HTML dari editor)
  content_en text,        -- Konten bahasa Inggris
  subchapter_number text, -- e.g. "1.1", "1.2"
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─────────────────────────────────────────────
-- READING PROGRESS
-- ─────────────────────────────────────────────
create table public.reading_progress (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  book_id uuid references public.books(id) on delete cascade not null,
  subchapter_id uuid references public.subchapters(id),
  progress_percent int default 0,
  updated_at timestamptz default now(),
  unique(user_id, book_id)
);

-- ─────────────────────────────────────────────
-- BLOG POSTS
-- ─────────────────────────────────────────────
create table public.posts (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  title_en text,
  slug text unique not null,
  excerpt text,
  excerpt_en text,
  content text,
  content_en text,
  cover_url text,
  category text,
  tags text[],
  is_published boolean default false,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─────────────────────────────────────────────
-- NEWSLETTER SUBSCRIBERS
-- ─────────────────────────────────────────────
create table public.subscribers (
  id uuid default uuid_generate_v4() primary key,
  email text unique not null,
  name text,
  is_active boolean default true,
  subscribed_at timestamptz default now(),
  unsubscribed_at timestamptz
);

-- ─────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.chapters enable row level security;
alter table public.subchapters enable row level security;
alter table public.reading_progress enable row level security;
alter table public.posts enable row level security;
alter table public.subscribers enable row level security;

-- Profiles: user bisa lihat & edit profil sendiri
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Admin can view all profiles" on public.profiles
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Books: hanya member & admin yang bisa baca
create policy "Members can read published books" on public.books
  for select using (
    is_published = true and
    exists (select 1 from public.profiles where id = auth.uid() and role in ('member', 'admin'))
  );
create policy "Admin can manage books" on public.books
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Chapters & Subchapters: ikut policy books
create policy "Members can read chapters" on public.chapters
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role in ('member', 'admin'))
  );
create policy "Admin can manage chapters" on public.chapters
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );
create policy "Members can read subchapters" on public.subchapters
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role in ('member', 'admin'))
  );
create policy "Admin can manage subchapters" on public.subchapters
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Reading progress: user hanya bisa akses milik sendiri
create policy "Users manage own progress" on public.reading_progress
  for all using (auth.uid() = user_id);

-- Posts: semua bisa baca yang published, admin bisa kelola semua
create policy "Anyone can read published posts" on public.posts
  for select using (is_published = true);
create policy "Admin can manage posts" on public.posts
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Subscribers: insert terbuka, admin bisa kelola
create policy "Anyone can subscribe" on public.subscribers
  for insert with check (true);
create policy "Admin can manage subscribers" on public.subscribers
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ─────────────────────────────────────────────
-- SAMPLE DATA
-- ─────────────────────────────────────────────
insert into public.books (title, title_en, slug, description, category, published_year, is_published, sort_order) values
  ('Hukum & Keadilan Sosial di Indonesia', 'Law & Social Justice in Indonesia', 'hukum-keadilan-sosial', 'Mengkaji relasi antara sistem hukum formal dengan konstruksi keadilan sosial dalam konteks masyarakat Indonesia yang plural.', 'Hukum', 2024, true, 1),
  ('Filsafat Nusantara: Akar dan Cabang', 'Nusantara Philosophy: Roots and Branches', 'filsafat-nusantara', 'Eksplorasi mendalam tentang tradisi berpikir lokal Nusantara yang kerap terpinggirkan dalam wacana filsafat mainstream.', 'Filsafat', 2023, true, 2);
