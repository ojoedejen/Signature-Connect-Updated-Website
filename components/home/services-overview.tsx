import { ArrowRight, Cable, RadioTower, Satellite } from 'lucide-react'
import {
  businessPlans, cheapestPrice,
  fiberPlans,
  pointToPoint,
  starlink,
} from '@/lib/site-data'

export default function ServicesOverview() {
  const fiberFrom = cheapestPrice(fiberPlans)
  const starlinkFrom = cheapestPrice(starlink.kits)

  const services = [
    {
      icon: Cable,
      title: 'Fiber Internet',
      description: `Fast, reliable fiber for homes and businesses, from NLe ${fiberFrom} per month.`,
      meta: `${fiberPlans[0].speed} to ${businessPlans.at(-1)?.speed} packages`,
      href: '#pricing',
      linkLabel: 'See fiber prices',
    },
    {
      icon: Satellite,
      title: 'Starlink Internet',
      description:
        'Satellite internet that reaches sites across the country. Subscriptions include bank charges and support.',
      meta: `Kits from NLe ${starlinkFrom}`,
      href: '#starlink',
      linkLabel: 'See Starlink prices',
    },
    {
      icon: RadioTower,
      title: 'Point to Point',
      description: `Microwave links for offices and sites. Equipment NLe ${pointToPoint.equipmentPrice}, with a subscription at the same price as Fiber.`,
      meta: 'Microwave technology',
      href: '#point-to-point',
      linkLabel: 'See Point to Point',
    },
  ]

  return (
    <section id="services" className="section bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="section-head max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Services</p>
          <h2 className="mt-4 font-serif text-3xl font-bold text-ink text-balance sm:text-4xl lg:text-5xl">
            Three ways to get online
          </h2>
          <p className="mt-4 text-base leading-relaxed text-body sm:text-lg">
            Pick the connection that fits your home, office or site &mdash; or combine two of them
            for a backup.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 lg:gap-8">
          {services.map(({ icon: Icon, title, description, meta, href, linkLabel }) => (
            <article
              key={title}
              className="flex flex-col rounded-2xl border border-border bg-surface-alt p-6 transition-colors hover:border-brand sm:p-8"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink">
                <Icon className="h-6 w-6 text-lilac" aria-hidden="true" />
              </div>
              <h3 className="mt-6 font-serif text-2xl font-bold text-ink">{title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-body sm:text-base">
                {description}
              </p>
              <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {meta}
              </p>
              <a
                href={href}
                className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 font-serif text-sm font-bold text-brand hover:underline"
              >
                {linkLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
