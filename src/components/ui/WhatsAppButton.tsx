'use client'
import { MessageCircle } from 'lucide-react'

export default function WhatsAppButton() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''
  if (!number) return null
  return (
    <a href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer"
      className="fixed bottom-8 right-8 z-50 w-14 h-14 bg-[#25D366] text-white
        rounded-full flex items-center justify-center shadow-lg
        hover:scale-110 hover:shadow-xl transition-all duration-200"
      aria-label="Chat WhatsApp">
      <MessageCircle size={24} fill="white" />
    </a>
  )
}
