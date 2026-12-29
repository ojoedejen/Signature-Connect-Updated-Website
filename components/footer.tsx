import Image from 'next/image'
import Link from 'next/link'
import { Facebook, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { contacts, payment, site, telHref } from '@/lib/site-data'

const serviceLinks = [
  { name: 'Fiber Internet', href: '/plans#pricing' },
  { name: 'Starlink Internet', href: '/plans#starlink' },
  { name: 'Point to Point (Microwave)', href: '/plans#point-to-point' },
  { name: 'Corporate Backup', href: '/business' },
]

const supportLinks = [
  { name: 'Speed Test', href: '/speed-test' },
  { name: 'Support', href: '/support' },
  { name: 'Knowledge Base', href: '/knowledge-base' },
  { name: 'Network Status', href: '/network-status' },
  { name: 'Payment', href: '/payment' },
  { name: 'Coverage', href: '/coverage' },
]

export default function Footer() {
  return (
    <footer className="section border-t border-white/10 bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="text-center md:text-left">
            <Image width={1024} height={466}
              src={site.logoUrl}
              style={{filter:"url(#signature-purple)"}}
              alt="Signature Connect"
              className="mx-auto mb-6 h-16 w-auto sm:h-20 md:mx-0"
            />
            <p className="text-sm leading-relaxed text-white/70">
              Signature Connect delivers high-speed internet to homes, offices and commercial
              establishments through Fiber, Starlink and Point to Point microwave.
            </p>
            <a
              href={site.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Signature Connect on Facebook"
              className="mt-6 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 transition-colors hover:bg-lilac hover:text-ink"
            >
              <Facebook className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>

          <nav aria-label="Services" className="text-center md:text-left">
            <h2 className="mb-5 font-serif text-lg font-bold text-lilac">Services</h2>
            <ul className="flex flex-col">
              {serviceLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[40px] items-center text-sm text-white/70 transition-colors hover:text-lilac"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Support" className="text-center md:text-left">
            <h2 className="mb-5 font-serif text-lg font-bold text-lilac">Support</h2>
            <ul className="flex flex-col">
              {supportLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[40px] items-center text-sm text-white/70 transition-colors hover:text-lilac"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="text-center md:text-left">
            <h2 className="mb-5 font-serif text-lg font-bold text-lilac">Contact us</h2>
            <ul className="flex flex-col gap-3 text-sm text-white/70">
              <li>
                <a
                  href={contacts.installations.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2 underline-offset-4 hover:text-lilac hover:underline"
                >
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {contacts.installations.whatsapp.phone}
                    <span className="block text-xs text-white/70">WhatsApp only &mdash; new installations &amp; enquiries</span>
                  </span>
                </a>
              </li>
              {contacts.installations.phones.map((phone) => (
                <li key={phone}>
                  <a
                    href={telHref(phone)}
                    className="inline-flex items-center gap-2 underline-offset-4 hover:text-lilac hover:underline"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{phone}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={`mailto:${contacts.installations.email}`}
                  className="inline-flex items-center gap-2 break-all underline-offset-4 hover:text-lilac hover:underline"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{contacts.installations.email}</span>
                </a>
              </li>
              <li className="inline-flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {site.address.line1}, {site.address.line2}
                  <span className="block">{site.address.line3}</span>
                </span>
              </li>
              <li className="text-xs text-white/70">
                Dial <a href={payment.ussdHref} className="underline">{payment.ussd}</a> to pay with {payment.providers}.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-8 text-xs text-white/70 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Signature Connect. All rights reserved.</p>
          <p>
            {site.address.line1}, {site.address.line2}, {site.address.line3}
          </p>
        </div>
      </div>
    </footer>
  )
}
