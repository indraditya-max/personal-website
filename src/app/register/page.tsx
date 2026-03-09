'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { UserPlus, CheckCircle } from 'lucide-react'

export default function RegisterPage() {
  const supabase = createClient()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirm) return toast.error('Password tidak cocok')
    if (form.password.length < 8) return toast.error('Password minimal 8 karakter')
    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.name } },
    })
    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }
    setDone(true)
    setLoading(false)
  }

  if (done) return (
    <div className="min-h-[calc(100vh-68px)] flex items-center justify-center px-6 animate-fade-in">
      <div className="max-w-md text-center">
        <CheckCircle size={48} className="text-emerald-500 mx-auto mb-6" />
        <h2 className="font-serif text-3xl text-primary-900 dark:text-white mb-4">Pendaftaran Terkirim!</h2>
        <p className="text-primary-500 dark:text-primary-400 leading-relaxed mb-8">
          Terima kasih, <strong>{form.name}</strong>. Pendaftaran Anda sedang menunggu persetujuan admin.
          Anda akan menerima email konfirmasi dalam 1×24 jam setelah disetujui.
        </p>
        <Link href="/" className="btn-primary">Kembali ke Beranda</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-[calc(100vh-68px)] flex items-center justify-center px-6 py-12 animate-fade-in">
      <div className="max-w-md w-full">
        <UserPlus size={24} className="text-primary-600 dark:text-primary-400 mb-6" />
        <h1 className="font-serif text-3xl font-light text-primary-900 dark:text-white mb-2">Daftar Membership</h1>
        <p className="text-sm text-primary-500 dark:text-primary-400 mb-8">
          Isi formulir di bawah. Akun akan aktif setelah disetujui admin.
        </p>

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="label">Nama Lengkap *</label>
            <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Nama Anda" required />
          </div>
          <div>
            <label className="label">Alamat Email *</label>
            <input type="email" className="input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="email@anda.com" required />
          </div>
          <div>
            <label className="label">Kata Sandi *</label>
            <input type="password" className="input" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              placeholder="Minimal 8 karakter" required />
          </div>
          <div>
            <label className="label">Konfirmasi Kata Sandi *</label>
            <input type="password" className="input" value={form.confirm} onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
              placeholder="Ulangi kata sandi" required />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
            {loading ? 'Mendaftarkan...' : 'Kirim Pendaftaran'}
          </button>
        </form>

        <p className="text-center text-sm text-primary-500 dark:text-primary-400 mt-6">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-primary-800 dark:text-primary-200 font-medium hover:underline">Masuk</Link>
        </p>
      </div>
    </div>
  )
}
