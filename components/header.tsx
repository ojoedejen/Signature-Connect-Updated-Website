'use client'
import Image from 'next/image'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Menu, X } from 'lucide-react'
import { contacts, site } from '@/lib/site-data'

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Services', path: '/services' },
  { name: 'Plans', path: '/plans' },
  { name: 'Coverage', path: '/coverage' },
  { name: 'Business', path: '/business' },
  { name: 'Pay', path: '/payment' },

  { name: 'Support', path: '/support' },
  { name: 'About', path: '/about' },
]

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="relative bg-ink text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2 sm:px-4">
        <Link href="/" className="flex shrink-0 items-center" aria-label="Signature Connect home">
          <Image width={1024} height={466}
            src={site.logoUrl}
              style={{filter:"url(#signature-purple)"}}
              loading="eager" fetchPriority="high"
            alt="Signature Connect"
            className="h-11 w-auto sm:h-14 lg:h-16"
          />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-5 xl:flex xl:gap-6">
          {navLinks.map((item) => (
            <Link
              key={item.name}
              href={item.path}
              className="relative inline-flex min-h-[44px] items-center font-serif text-sm font-medium text-white/90 transition-colors hover:text-lilac"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            className="hidden min-h-[44px] rounded-full bg-lilac px-4 font-serif text-sm font-semibold text-ink hover:bg-lilac/90 sm:inline-flex lg:px-5"
          >
            <a
              href={contacts.installations.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp us
            </a>
          </Button>
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors hover:bg-white/10 xl:hidden"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          id="mobile-menu"
          className="absolute max-h-[75dvh] overflow-y-auto inset-x-0 top-full z-50 border-t border-white/10 bg-ink shadow-xl xl:hidden"
        >
          <nav aria-label="Mobile" className="mx-auto max-w-7xl px-3 py-3 sm:px-4">
            <ul className="flex flex-col">
              {navLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.path}
                    className="flex min-h-[44px] items-center border-b border-white/10 px-2 font-serif text-sm font-medium text-white/90 transition-colors hover:bg-white/5 hover:text-lilac"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Button
              asChild
              className="mt-3 min-h-[44px] w-full rounded-full bg-lilac font-serif text-sm font-semibold text-ink hover:bg-lilac/90 sm:hidden"
            >
              <a
                href={contacts.installations.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMenuOpen(false)}
              >
                WhatsApp us
              </a>
            </Button>
          </nav>
        </div>
      )}
    </header>
  )
}
