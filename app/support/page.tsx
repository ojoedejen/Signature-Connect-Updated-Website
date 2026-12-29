import Link from 'next/link'
import { Book, Building2, Headset, Mail, MessageCircle, Wifi } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import TopBanner from '@/components/top-banner'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { PhoneLink } from '@/components/phone-link'
import { contacts } from '@/lib/site-data'

const supportCards = [
  {
    icon: MessageCircle,
    title: 'New installations',
    desc: 'Message our sales team on WhatsApp for new installations and enquiries.',
    action: (
      <Button asChild className="btn-signature-primary w-full rounded-xl">
        <a
          href={contacts.installations.whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp {contacts.installations.whatsapp.phone}
        </a>
      </Button>
    ),
  },
  {
    icon: Book,
    title: 'Knowledge Base',
    desc: 'Browse our guides and tutorials.',
    action: (
      <Button asChild className="btn-signature-primary w-full rounded-xl">
        <Link href="/knowledge-base">View Guides</Link>
      </Button>
    ),
  },
  {
    icon: Wifi,
    title: 'Network Status',
    desc: 'Find out how to report a connection problem.',
    action: (
      <Button asChild className="btn-signature-primary w-full rounded-xl">
        <Link href="/network-status">Check Status</Link>
      </Button>
    ),
  },
]

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-white">
      <TopBanner />
      <Header />

      <section className="premium-surface px-4 py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl text-center">
          <h1 className="mx-auto max-w-3xl font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            Customer <span className="accent-text">Support</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-7 text-white/75">
            Find answers to common questions or get in touch with the right team using the numbers
            below.
          </p>
        </div>
      </section>

      <section className="section bg-surface-alt">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {supportCards.map(({ icon: Icon, title, desc, action }) => (
              <Card key={title} className="border border-border text-center">
                <CardHeader>
                  <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <CardTitle className="font-serif text-2xl font-bold text-ink">{title}</CardTitle>
                  <CardDescription className="text-body">{desc}</CardDescription>
                </CardHeader>
                <CardContent>{action}</CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-12 text-center font-serif text-3xl font-bold text-ink sm:text-4xl">
            Find the right contact
          </h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-2xl bg-ink p-6 text-white sm:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-soft ring-1 ring-white/15">
                <MessageCircle className="h-6 w-6 text-lilac" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-serif text-2xl font-bold">
                {contacts.installations.title}
              </h3>
              <p className="mt-2 text-sm text-white/65">
                Use WhatsApp for the number below, or call our enquiry lines.
              </p>
              <a
                href={contacts.installations.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-lilac px-4 font-serif text-base font-bold text-ink hover:bg-lilac/90"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                {contacts.installations.whatsapp.phone}
              </a>
              <div className="mt-6 flex flex-col gap-3 border-t border-white/15 pt-5">
                {contacts.installations.phones.map((phone) => (
                  <PhoneLink
                    key={phone}
                    phone={phone}
                    className="font-serif text-lg font-semibold text-white hover:text-lilac"
                  />
                ))}
                <a
                  href={`mailto:${contacts.installations.email}`}
                  className="inline-flex items-center gap-2 break-all text-sm text-white/80 hover:text-lilac hover:underline"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {contacts.installations.email}
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface-alt p-6 sm:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink">
                <Headset className="h-6 w-6 text-lilac" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-serif text-2xl font-bold text-ink">Package support</h3>
              <ul className="mt-5 flex flex-col">
                {contacts.packageSupport.map((item) => (
                  <li
                    key={item.plan}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border py-4 last:border-0"
                  >
                    <span className="font-medium text-body">{item.plan}</span>
                    <PhoneLink
                      phone={item.phone}
                      className="font-serif text-lg font-bold text-brand"
                    />
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-surface-alt p-6 sm:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink">
                <Building2 className="h-6 w-6 text-lilac" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-serif text-2xl font-bold text-ink">Corporate support</h3>
              <ul className="mt-5 flex flex-col gap-3">
                {contacts.corporateSupport.map((phone) => (
                  <li key={phone}>
                    <PhoneLink phone={phone} className="font-serif text-lg font-bold text-brand" />
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-border pt-5 text-sm leading-relaxed text-body">
                For backup connections and corporate accounts, visit the{' '}
                <Link href="/business" className="font-semibold text-brand underline">
                  business page
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
