'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Menu, X, Sun, Moon, Globe, BookOpen, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types/database'

const navLinks = [
  { href: '/', label: 'Beranda', labelEn: 'Home' },
  { href: '/about', label: 'Tentang', labelEn: 'About' },
  { href: '/books', label: 'Buku', labelEn: 'Books' },
  { href: '/blog', label: 'Blog', labelEn: 'Blog' },
]

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [lang, setLang] = useState<'id' | 'en'>('id')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    setMounted(true)
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        const { data: prof } = await supabase
          .from('profiles').select('*').eq('id', data.user.id).single()
        setProfile(prof)
      }
    })
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setProfile(null)
    router.push('/')
  }

  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Ahmad Fauzi'
  const [firstName, ...rest] = siteName.split(' ')
  const lastName = rest.join(' ')

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 h-[68px] transition-all duration-300
      ${scrolled ? 'bg-white/95 dark:bg-primary-900/95 backdrop-blur-sm shadow-sm' : 'bg-surface-light dark:bg-primary-900'}
      border-b border-primary-100 dark:border-primary-800`}>
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center gap-8">

        {/* Logo */}
        <Link href="/" className="font-serif text-xl font-semibold text-primary-800 dark:text-primary-100 mr-auto tracking-wide">
          {firstName} <span className="text-gold-500">{lastName}</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href}
              className={`font-mono text-[11px] tracking-[0.1em] uppercase transition-colors duration-200
                ${pathname === link.href
                  ? 'text-primary-900 dark:text-white'
                  : 'text-primary-500 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-200'
                }`}>
              {lang === 'id' ? link.label : link.labelEn}
            </Link>
          ))}
        </div>

        {/* Controls */}
        <div className="hidden md:flex items-center gap-3">
          {/* Language */}
          <button onClick={() => setLang(l => l === 'id' ? 'en' : 'id')}
            className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] uppercase
              text-primary-500 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-200
              border border-primary-200 dark:border-primary-700 px-3 py-1.5 rounded-sm transition-all">
            <Globe size={12} />
            {lang.toUpperCase()}
          </button>

          {/* Theme */}
          {mounted && (
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-9 h-9 flex items-center justify-center rounded-sm
                text-primary-500 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-800
                transition-all">
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          )}

          {/* Auth */}
          {profile ? (
            <div className="flex items-center gap-3">
              {profile.role === 'admin' && (
                <Link href="/admin" className="font-mono text-[11px] tracking-[0.1em] uppercase
                  text-gold-500 hover:text-gold-600 transition-colors">
                  Admin
                </Link>
              )}
              {profile.role === 'member' || profile.role === 'admin' ? (
                <Link href="/books" className="flex items-center gap-1.5 btn-primary py-2 px-4 text-[11px]">
                  <BookOpen size={13} /> Buku Saya
                </Link>
              ) : (
                <span className="font-mono text-[10px] text-primary-400 uppercase tracking-wider">
                  Menunggu Approval
                </span>
              )}
              <button onClick={handleLogout}
                className="text-primary-400 hover:text-primary-700 dark:hover:text-primary-200 transition-colors">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn-primary py-2 px-5 text-[11px]">
              Masuk
            </Link>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button className="md:hidden text-primary-700 dark:text-primary-300"
          onClick={() => setMobileOpen(o => !o)}>
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden absolute top-[68px] left-0 right-0
          bg-white dark:bg-primary-900 border-b border-primary-100 dark:border-primary-800
          shadow-lg py-4 px-6 flex flex-col gap-4">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href}
              onClick={() => setMobileOpen(false)}
              className="font-mono text-[12px] tracking-[0.1em] uppercase py-2
                text-primary-700 dark:text-primary-300 border-b border-primary-100 dark:border-primary-800">
              {lang === 'id' ? link.label : link.labelEn}
            </Link>
          ))}
          {!profile && (
            <Link href="/login" className="btn-primary text-center mt-2">Masuk</Link>
          )}
        </div>
      )}
    </nav>
  )
}
