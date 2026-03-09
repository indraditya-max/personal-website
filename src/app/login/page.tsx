'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { Lock } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      toast.error('Email atau password salah')
      setLoading(false)
      return
    }
    // Check role
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
    if (profile?.role === 'admin') {
      router.push('/admin')
    } else if (profile?.role === 'member') {
      router.push('/books')
    } else {
      toast('Akun Anda sedang menunggu persetujuan admin.', { icon: '⏳' })
      router.push('/')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-[calc(100vh-68px)] grid md:grid-cols-2 animate-fade-in">

      {/* Left — decorative */}
      <div className="hidden md:flex flex-col justify-between bg-primary-800 dark:bg-primary-950 px-16 py-20 relative overflow-hidden">
        <div className="absolute -top-12 -left-8 font-serif text-[280px] font-light text-white/5 leading-none pointer-events-none select-none">❝</div>
        <h2 className="font-serif text-4xl font-light text-white leading-snug relative">
          Selamat datang<br />kembali di<br /><em className="opacity-75">ruang baca kita.</em>
        </h2>
        <blockquote className="font-serif text-lg italic text-primary-300 leading-relaxed border-l-2 border-primary-600 pl-5 relative">
          "Membaca adalah cara paling sunyi untuk mendengar suara terbesar dalam peradaban manusia."
          <footer className="mt-3 text-sm not-italic text-primary-400">
            — {process.env.NEXT_PUBLIC_SITE_NAME}
          </footer>
        </blockquote>
      </div>

      {/* Right — form */}
      <div className="flex flex-col justify-center px-8 md:px-16 py-16 bg-surface-light dark:bg-primary-900">
        <div className="max-w-sm w-full mx-auto">
          <Lock size={24} className="text-primary-600 dark:text-primary-400 mb-6" />
          <h1 className="font-serif text-3xl font-light text-primary-900 dark:text-white mb-2">Masuk ke Akun</h1>
          <p className="text-sm text-primary-500 dark:text-primary-400 mb-8">Akses seluruh buku dan konten eksklusif member</p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="label">Alamat Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                className="input" placeholder="email@anda.com" required />
            </div>
            <div>
              <label className="label">Kata Sandi</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                className="input" placeholder="••••••••" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <div className="mt-6 text-center space-y-3">
            <p className="text-sm text-primary-500 dark:text-primary-400">
              Belum punya akun?{' '}
              <Link href="/register" className="text-primary-800 dark:text-primary-200 font-medium hover:underline">
                Daftar di sini
              </Link>
            </p>
            <p className="text-xs text-primary-400">
              Lupa kata sandi? Hubungi admin via WhatsApp.
            </p>
          </div>

          <div className="mt-8 p-4 bg-primary-50 dark:bg-primary-800/50 border border-primary-100 dark:border-primary-700 rounded-sm">
            <p className="text-xs text-primary-500 dark:text-primary-400 leading-relaxed">
              <span className="font-medium text-primary-700 dark:text-primary-300">🔒 Area Khusus Member.</span>{' '}
              Pendaftaran memerlukan persetujuan admin. Anda akan menerima konfirmasi dalam 1×24 jam.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
