import Link from 'next/link'
import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  cheapestPrice,
  contacts,
  fiberPlans,
  pointToPoint,
  site,
  starlink,
} from '@/lib/site-data'

const familyImage =
  'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/c4cdc1bb3_family-creating-digital-content.jpg'

export default function Hero() {
  const festive = site.season.festive
  const fiberFrom = cheapestPrice(fiberPlans)
  const starlinkFrom = cheapestPrice(starlink.kits)

  return (
    <section id="top" className="relative overflow-hidden bg-ink text-white">
      {festive && <div className="festive-rule h-1.5 w-full" aria-hidden="true" />}
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-8 lg:py-24">
        <div>
          {festive && (
            <p className="inline-flex items-center gap-2 rounded-full bg-crimson px-4 py-1.5 font-serif text-xs font-semibold uppercase tracking-[0.16em] text-white">
              <Sparkles className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
              {site.season.greeting}
            </p>
          )}
          <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.05] text-balance sm:text-5xl lg:text-6xl">
            Fast internet for homes, offices and every corner of{' '}
            <span className="text-amber">Sierra Leone.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
            Signature Connect delivers high-speed internet over Fiber, Starlink and Point to Point
            microwave, with prepaid or postpaid options on monthly plans.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              className="min-h-[48px] rounded-xl bg-amber px-6 font-serif text-base font-bold text-ink hover:bg-amber/90"
            >
              <a href="#pricing">
                See plans &amp; prices
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="min-h-[48px] rounded-xl border-white/25 bg-transparent px-6 font-serif text-base font-bold text-white shadow-none hover:bg-white/10 hover:text-white"
            >
              <a
                href={contacts.installations.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                Chat on WhatsApp
              </a>
            </Button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75">
            {['Fiber', 'Starlink', 'Point to Point', 'Prepaid or postpaid'].map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-amber" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <img
            src={familyImage}
            alt="A family sharing a tablet together at home"
            className="aspect-[4/3] w-full rounded-3xl object-cover"
          />
          <div className="relative z-10 mx-4 -mt-12 rounded-2xl border border-border bg-card p-5 text-foreground shadow-xl sm:mx-6 sm:p-6">
            <p className="font-serif text-xs font-bold uppercase tracking-[0.18em] text-brand">
              This season at a glance
            </p>
            <dl className="mt-3 divide-y divide-border text-sm">
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-muted-foreground">Fiber internet</dt>
                <dd className="text-right font-semibold text-ink">
                  from <span className="text-brand">NLe {fiberFrom}</span>
                  <span className="font-normal text-muted-foreground">/month</span>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-muted-foreground">Starlink kits</dt>
                <dd className="text-right font-semibold text-ink">
                  from <span className="text-brand">NLe {starlinkFrom}</span>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-muted-foreground">Point to Point</dt>
                <dd className="text-right font-semibold text-ink">
                  equipment <span className="text-brand">NLe {pointToPoint.equipmentPrice}</span>
                </dd>
              </div>
            </dl>
            <Link
              href="/plans"
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 font-serif text-sm font-bold text-brand hover:underline"
            >
              Compare all packages
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
