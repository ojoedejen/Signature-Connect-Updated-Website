import Link from 'next/link'
import TopBanner from '@/components/top-banner'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PhoneLink } from '@/components/phone-link'
import {
  Cable,
  Satellite,
  RadioTower,
  Plus,
  ArrowRight,
  Building2,
} from 'lucide-react'
import { businessPlans, contacts, payment } from '@/lib/site-data'

const solutions = [
  {
    icon: Cable,
    title: 'Fiber',
    description:
      'Fiber connectivity for office spaces and commercial establishments in serviced areas, with unlimited monthly data.',
    href: '/plans#pricing',
  },
  {
    icon: Satellite,
    title: 'Starlink',
    description:
      'Satellite connectivity that reaches sites anywhere in the country, including remote operations.',
    href: '/plans#starlink',
  },
  {
    icon: RadioTower,
    title: 'Point to Point',
    description:
      'Microwave links deployed quickly where running fiber to the premises is not practical.',
    href: '/plans#point-to-point',
  },
]

const pairings = [
  {
    title: 'Fiber + Starlink',
    lines: [
      { name: 'Fiber', icon: Cable },
      { name: 'Starlink', icon: Satellite },
    ],
  },
  {
    title: 'Starlink + Point to Point',
    lines: [
      { name: 'Starlink', icon: Satellite },
      { name: 'Point to Point', icon: RadioTower },
    ],
  },
]

export default function BusinessPage() {
  return (
    <div className="min-h-screen bg-white">
      <TopBanner />
      <Header />

      <section className="premium-surface px-4 py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl text-center">
          <h1 className="mx-auto max-w-3xl font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            Connectivity that{' '}
            <span className="accent-text">empowers business</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75">
            For businesses and office spaces, we offer Fiber, Starlink and Point
            to Point connections. Run two service lines as a backup so your
            organisation stays online.
          </p>
          <Button
            asChild
            className="btn-signature-primary mt-8 rounded-xl px-8 py-4 font-serif text-base font-bold"
          >
            <a
              href={contacts.installations.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp us about business
            </a>
          </Button>
        </div>
      </section>

      <section className="section bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="section-head text-center">
            <h2 className="font-serif text-3xl font-bold text-ink sm:text-4xl md:text-5xl">
              Three ways to connect
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-body">
              Choose the technology that fits your site &mdash; or combine two
              of them for a backup.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {solutions.map((solution) => (
              <Card
                key={solution.title}
                className="flex flex-col rounded-2xl border border-border transition-colors hover:border-brand"
              >
                <CardHeader>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-ink">
                    <solution.icon
                      className="h-7 w-7 text-lilac"
                      aria-hidden="true"
                    />
                  </div>
                  <CardTitle className="font-serif text-2xl font-bold text-ink">
                    {solution.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-grow flex-col">
                  <p className="mb-8 flex-grow leading-relaxed text-body">
                    {solution.description}
                  </p>
                  <Button
                    asChild
                    variant="outline"
                    className="min-h-[44px] w-fit rounded-lg border-border text-brand hover:bg-secondary"
                  >
                    <Link href={solution.href}>
                      See prices{' '}
                      <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-ink">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-lilac">
                <Building2 className="h-7 w-7 text-ink" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-3xl font-bold text-white sm:text-4xl">
                Corporate backup with two service lines
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-white/75">
                Choose two service lines for backup: Fiber + Starlink, or
                Starlink + Point to Point. If one link goes down, the other
                keeps your office, branch or site connected.
              </p>

              <div className="mt-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                  Corporate support
                </p>
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                  {contacts.corporateSupport.map((phone) => (
                    <PhoneLink
                      key={phone}
                      phone={phone}
                      className="font-serif text-lg font-bold text-lilac"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {pairings.map((pairing) => (
                <div
                  key={pairing.title}
                  id={
                    pairing.title === 'Fiber + Starlink'
                      ? 'fiber-starlink'
                      : 'starlink-point-to-point'
                  }
                  className="rounded-2xl border border-white/10 bg-ink-soft p-6"
                >
                  <h3 className="font-serif text-xl font-bold text-white">
                    {pairing.title}
                  </h3>
                  <div className="mt-5 flex flex-col gap-3">
                    {pairing.lines.map((line, index) => {
                      const Icon = line.icon
                      return (
                        <div key={line.name}>
                          {index > 0 && (
                            <div
                              className="mb-3 flex items-center gap-3"
                              aria-hidden="true"
                            >
                              <span className="h-px flex-1 bg-white/15" />
                              <Plus className="h-5 w-5 text-lilac" />
                              <span className="h-px flex-1 bg-white/15" />
                            </div>
                          )}
                          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                            <Icon
                              className="h-5 w-5 shrink-0 text-lilac"
                              aria-hidden="true"
                            />
                            <span className="font-serif text-lg font-semibold text-white">
                              {line.name}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
              For banks, mining companies &amp; corporate clients
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-body">
              Pay invoices with Orange Money or Afrimoney, straight from your
              mobile.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface-alt p-8">
              <h3 className="font-serif text-2xl font-bold text-ink">
                Unlimited data plans
              </h3>
              <p className="mt-3 leading-relaxed text-body">
                Compare monthly business packages and the support included with
                each plan.
              </p>
              <ul className="mt-5 space-y-4">
                {businessPlans.map((plan) => (
                  <li key={plan.name}>
                    <Link
                      className="text-brand font-semibold underline"
                      href="/plans#business-packages"
                    >
                      {plan.name}
                    </Link>
                    <p className="text-sm text-body">
                      {plan.speed} · NLe {plan.price}/month
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-surface-alt p-8">
              <h3 className="font-serif text-2xl font-bold text-ink">
                Convenient online payments
              </h3>
              <p className="mt-3 leading-relaxed text-body">
                Settle invoices via Orange Money and Afrimoney by dialling{' '}
                <a
                  href={payment.ussdHref}
                  className="font-semibold text-brand underline underline-offset-4"
                >
                  {payment.ussd}
                </a>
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
