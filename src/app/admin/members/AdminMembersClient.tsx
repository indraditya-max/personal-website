'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle, XCircle, Clock, Users, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Profile } from '@/types/database'

interface Props {
  profiles: Profile[]
}

export default function AdminMembersClient({ profiles: initial }: Props) {
  const supabase = createClient()
  const [profiles, setProfiles] = useState(initial)
  const [filter, setFilter] = useState<'all' | 'pending' | 'member'>('pending')

  const filtered = profiles.filter(p => {
    if (filter === 'all') return p.role !== 'admin'
    return p.role === filter
  })

  const approve = async (profile: Profile) => {
    const { error } = await supabase.from('profiles').update({
      role: 'member',
      approved_at: new Date().toISOString(),
    }).eq('id', profile.id)
    if (error) return toast.error('Gagal approve')
    setProfiles(ps => ps.map(p => p.id === profile.id ? { ...p, role: 'member' as any } : p))
    toast.success(`${profile.full_name || profile.email} disetujui sebagai member`)
  }

  const reject = async (profile: Profile) => {
    if (!confirm(`Tolak pendaftaran ${profile.email}?`)) return
    await supabase.from('profiles').delete().eq('id', profile.id)
    setProfiles(ps => ps.filter(p => p.id !== profile.id))
    toast.success('Pendaftaran ditolak')
  }

  const revoke = async (profile: Profile) => {
    if (!confirm(`Cabut akses member ${profile.email}?`)) return
    await supabase.from('profiles').update({ role: 'pending' }).eq('id', profile.id)
    setProfiles(ps => ps.map(p => p.id === profile.id ? { ...p, role: 'pending' as any } : p))
    toast.success('Akses member dicabut')
  }

  const pendingCount = profiles.filter(p => p.role === 'pending').length
  const memberCount = profiles.filter(p => p.role === 'member').length

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="mb-8">
        <p className="eyebrow mb-2">Admin</p>
        <h1 className="font-serif text-3xl font-semibold text-primary-900 dark:text-white">Kelola Member</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Menunggu Approval', count: pendingCount, icon: Clock, color: 'text-amber-600' },
          { label: 'Member Aktif', count: memberCount, icon: Users, color: 'text-emerald-600' },
          { label: 'Total Pengguna', count: profiles.length, icon: Mail, color: 'text-blue-600' },
        ].map(s => (
          <div key={s.label} className="card p-4 flex items-center gap-4">
            <s.icon size={20} className={s.color} />
            <div>
              <div className="font-serif text-2xl font-semibold text-primary-900 dark:text-white">{s.count}</div>
              <div className="font-mono text-[10px] tracking-wider uppercase text-primary-400">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 bg-surface dark:bg-primary-800 p-1 rounded-sm w-fit">
        {(['pending', 'member', 'all'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 font-mono text-[11px] tracking-[0.1em] uppercase rounded-sm transition-all
              ${filter === f ? 'bg-white dark:bg-primary-700 text-primary-900 dark:text-white shadow-sm' : 'text-primary-500 dark:text-primary-400 hover:text-primary-800 dark:hover:text-white'}`}>
            {f === 'pending' ? `Menunggu (${pendingCount})` : f === 'member' ? `Member (${memberCount})` : 'Semua'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-primary-100 dark:border-primary-700 bg-surface dark:bg-primary-800/50">
              <th className="text-left px-5 py-3 font-mono text-[10px] tracking-[0.15em] uppercase text-primary-400">Nama / Email</th>
              <th className="text-left px-5 py-3 font-mono text-[10px] tracking-[0.15em] uppercase text-primary-400">Tanggal Daftar</th>
              <th className="text-left px-5 py-3 font-mono text-[10px] tracking-[0.15em] uppercase text-primary-400">Status</th>
              <th className="text-right px-5 py-3 font-mono text-[10px] tracking-[0.15em] uppercase text-primary-400">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary-100 dark:divide-primary-700">
            {filtered.map(profile => (
              <tr key={profile.id} className="hover:bg-surface dark:hover:bg-primary-800/30 transition-colors">
                <td className="px-5 py-4">
                  <div className="font-medium text-sm text-primary-900 dark:text-white">{profile.full_name || '—'}</div>
                  <div className="text-xs text-primary-400">{profile.email}</div>
                </td>
                <td className="px-5 py-4 text-sm text-primary-500 dark:text-primary-400">
                  {new Date(profile.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-5 py-4">
                  <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] uppercase px-2 py-1 rounded-sm
                    ${profile.role === 'member' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'}`}>
                    {profile.role === 'member' ? <CheckCircle size={10} /> : <Clock size={10} />}
                    {profile.role === 'member' ? 'Member' : 'Menunggu'}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    {profile.role === 'pending' && (
                      <>
                        <button onClick={() => approve(profile)}
                          className="flex items-center gap-1.5 text-xs text-emerald-600 hover:text-emerald-800 dark:hover:text-emerald-400 transition-colors font-medium">
                          <CheckCircle size={14} /> Setujui
                        </button>
                        <button onClick={() => reject(profile)}
                          className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 transition-colors font-medium">
                          <XCircle size={14} /> Tolak
                        </button>
                      </>
                    )}
                    {profile.role === 'member' && (
                      <button onClick={() => revoke(profile)}
                        className="text-xs text-red-400 hover:text-red-600 transition-colors font-medium">
                        Cabut Akses
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-12 text-primary-400 text-sm">
                  Tidak ada data
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
