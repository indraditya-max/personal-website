import { GraduationCap, BookOpen, Globe } from 'lucide-react'

export const metadata = { title: 'Tentang Saya' }

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Ahmad Fauzi'

export default function AboutPage() {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="border-b border-primary-100 dark:border-primary-800 bg-surface dark:bg-primary-800/20">
        <div className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-[280px_1fr] gap-16 items-start">
          {/* Photo */}
          <div className="w-64 h-80 bg-primary-100 dark:bg-primary-800 border border-primary-200 dark:border-primary-700 flex items-center justify-center flex-shrink-0">
            <div className="text-center text-primary-400">
              <div className="text-5xl mb-3">👤</div>
              <p className="text-xs font-mono tracking-wider">FOTO PROFIL</p>
            </div>
          </div>

          {/* Content */}
          <div className="pt-4">
            <p className="eyebrow mb-5">Tentang Saya</p>
            <h1 className="heading-display text-5xl text-primary-900 dark:text-white mb-6">
              {siteName.split(' ')[0]}<br />
              <em className="text-primary-600 dark:text-primary-400">{siteName.split(' ').slice(1).join(' ')}</em>
            </h1>
            <p className="text-primary-500 dark:text-primary-400 text-base leading-relaxed mb-4 max-w-lg">
              Saya adalah seorang penulis dan akademisi yang telah lebih dari dua dekade mengabdikan diri pada kajian hukum, filsafat, dan ilmu sosial di Indonesia.
            </p>
            <p className="text-primary-500 dark:text-primary-400 text-base leading-relaxed max-w-lg">
              Melalui karya-karya yang telah saya terbitkan, saya berupaya menjembatani pemikiran akademis yang rigorous dengan bahasa yang dapat dipahami oleh pembaca luas.
            </p>
            <div className="flex flex-wrap gap-2 mt-8">
              {['Hukum Tata Negara', 'Filsafat Hukum', 'Ilmu Sosial', 'Pendidikan', 'Riset'].map(tag => (
                <span key={tag} className="font-mono text-[10px] tracking-[0.1em] uppercase border border-primary-800 dark:border-primary-500 text-primary-800 dark:text-primary-400 px-3 py-1.5 rounded-sm">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Cards */}
      <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-8">
        {[
          { icon: GraduationCap, title: 'Pendidikan', text: 'Doktor Ilmu Hukum dari Universitas Indonesia. Master of Laws dari Leiden University, Belanda. Aktif sebagai dosen dan peneliti senior.' },
          { icon: BookOpen, title: 'Karya Tulis', text: 'Telah menerbitkan 7 buku dan lebih dari 50 artikel jurnal ilmiah terindeks internasional dalam bidang hukum dan filsafat sosial.' },
          { icon: Globe, title: 'Kontribusi', text: 'Pembicara di lebih dari 30 seminar nasional dan internasional. Konsultan kebijakan publik untuk beberapa lembaga pemerintah.' },
        ].map(item => (
          <div key={item.title} className="card p-8">
            <item.icon size={24} className="text-primary-600 dark:text-primary-400 mb-5" />
            <h3 className="font-serif text-xl font-semibold text-primary-900 dark:text-white mb-3">{item.title}</h3>
            <p className="text-sm text-primary-500 dark:text-primary-400 leading-relaxed">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
