import Link from 'next/link'
import { Linkedin, Twitter, Instagram } from 'lucide-react'

export default function Footer() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Ahmad Fauzi'
  const [first, ...rest] = siteName.split(' ')

  return (
    <footer className="border-t border-primary-100 dark:border-primary-800 bg-white dark:bg-primary-900">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">

        {/* Brand */}
        <div className="md:col-span-2">
          <div className="font-serif text-2xl font-semibold text-primary-800 dark:text-primary-100 mb-3">
            {first} <span className="text-gold-500">{rest.join(' ')}</span>
          </div>
          <p className="text-sm text-primary-500 dark:text-primary-400 leading-relaxed max-w-xs">
            Penulis dan akademisi yang berdedikasi menyebarkan pengetahuan melalui tulisan yang mendalam dan bermakna.
          </p>
          <div className="flex gap-3 mt-6">
            {[Linkedin, Twitter, Instagram].map((Icon, i) => (
              <a key={i} href="#"
                className="w-9 h-9 border border-primary-200 dark:border-primary-700
                  flex items-center justify-center rounded-sm
                  text-primary-500 dark:text-primary-400
                  hover:border-primary-700 dark:hover:border-primary-400
                  hover:text-primary-800 dark:hover:text-white transition-all">
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>

        {/* Nav */}
        <div>
          <div className="eyebrow mb-4 text-primary-500 dark:text-primary-400">Navigasi</div>
          <ul className="space-y-2">
            {[['/', 'Beranda'], ['/about', 'Tentang Saya'], ['/books', 'Buku'], ['/blog', 'Blog'], ['/login', 'Area Member']].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-sm text-primary-500 dark:text-primary-400 hover:text-primary-900 dark:hover:text-white transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <div className="eyebrow mb-4 text-primary-500 dark:text-primary-400">Kontak</div>
          <ul className="space-y-2 text-sm text-primary-500 dark:text-primary-400">
            <li>
              <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
                target="_blank" rel="noopener noreferrer"
                className="hover:text-primary-900 dark:hover:text-white transition-colors">
                WhatsApp
              </a>
            </li>
            <li><a href="#newsletter" className="hover:text-primary-900 dark:hover:text-white transition-colors">Newsletter</a></li>
            <li>
              <a href={process.env.NEXT_PUBLIC_SAWERIA_URL} target="_blank" rel="noopener noreferrer"
                className="hover:text-primary-900 dark:hover:text-white transition-colors">
                Saweria
              </a>
            </li>
            <li>
              <a href={process.env.NEXT_PUBLIC_TRAKTEER_URL} target="_blank" rel="noopener noreferrer"
                className="hover:text-primary-900 dark:hover:text-white transition-colors">
                Trakteer
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-primary-100 dark:border-primary-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-xs text-primary-400">
          <span>© {new Date().getFullYear()} {siteName}. Hak cipta dilindungi.</span>
          <span className="font-mono">ID / EN</span>
        </div>
      </div>
    </footer>
  )
}
