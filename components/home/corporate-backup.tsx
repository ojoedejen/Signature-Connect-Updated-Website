import ServiceCarousel from './service-carousel'
import styles from './corporate-backup.module.css'
import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  Cable,
  Plus,
  RadioTower,
  Satellite,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PhoneLink } from '@/components/phone-link'
import { contacts } from '@/lib/site-data'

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

export default function CorporateBackup() {
  return (
    <section
      id="corporate"
      className={'section scroll-mt-4 text-white ' + styles.section}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-14">
          <div className={styles.content}>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-soft ring-1 ring-white/15">
              <Building2 className="h-6 w-6 text-lilac" aria-hidden="true" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-lilac">
              Corporate backup
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-balance sm:text-4xl lg:text-5xl">
              Two service lines, so your business stays online
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/75 sm:text-lg">
              Corporate backup pairs two service lines. If one link goes down,
              the other keeps your office, branch or site connected.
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

            <Button
              asChild
              className="mt-8 min-h-[48px] rounded-xl bg-lilac px-6 font-serif text-base font-bold text-ink hover:bg-lilac/90"
            >
              <Link href="/business">
                Explore business connectivity
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {pairings.map((pairing) => (
              <article
                key={pairing.title}
                className="rounded-2xl border border-white/10 bg-ink-soft p-6"
              >
                <h3 className="font-serif text-xl font-bold">
                  {pairing.title}
                </h3>
                <div className="mt-6 flex flex-col gap-3">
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
                          <span className="font-serif text-lg font-semibold">
                            {line.name}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </article>
            ))}
          </div>
        </div>
        <ServiceCarousel />
      </div>
    </section>
  )
}
