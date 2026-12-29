import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { cheapestPrice, contacts, fiberPlans, pointToPoint, starlink, trial } from '@/lib/site-data'
import styles from './hero.module.css'

export default function Hero() {
  const prices = [
    ['Fiber internet', 'from NLe ' + cheapestPrice(fiberPlans) + '/month'],
    ['Starlink kits', 'from NLe ' + cheapestPrice(starlink.kits)],
    ['Point to Point', 'equipment NLe ' + pointToPoint.equipmentPrice],
  ]

  return (
    <section id="top" aria-labelledby="hero-heading" className="bg-ink text-white">
      <link rel="preload" as="image" href="/signature-hero.webp" fetchPriority="high" />
      <div className={styles.banner}>
        <div className={styles.copy}>
          <h1 id="hero-heading" className="font-serif font-bold leading-[1.05] tracking-tight">
            Internet for homes
            <br />
            and businesses in <span className="block text-lilac">Sierra Leone.</span>
          </h1>
          <p className={styles.intro}>Fiber, Starlink and Point to Point microwave.</p>
          <div className={styles.links}>
            <a href="#pricing" className="bg-white text-ink hover:bg-surface-alt">
              See plans &amp; prices <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a
              href={contacts.installations.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white bg-ink hover:bg-white hover:text-ink"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
      <ul className="mx-auto flex flex-wrap justify-center gap-x-8 gap-y-2 px-4 py-5 text-sm">
        {[trial, 'Prepaid or postpaid', 'Request a pause'].map((item) => (
          <li key={item} className="inline-flex items-center gap-2">
            <Check className="h-4 w-4 text-lilac" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      <div className="bg-surface-alt text-ink">
        <div className="mx-auto max-w-7xl px-5 py-6 lg:flex lg:items-center lg:gap-10">
          <dl className="flex-1 text-sm divide-border divide-y md:grid md:grid-cols-3 md:divide-y-0 md:divide-x">
            {prices.map(([name, price]) => (
              <div
                key={name}
                className="py-3 text-center"
              >
                <dt className="text-body">{name}</dt>
                <dd className="font-semibold text-brand md:mt-1">{price}</dd>
              </div>
            ))}
          </dl>
          <Link
            href="/plans"
            className="flex min-h-11 items-center justify-center gap-2 font-serif font-bold text-brand hover:underline"
          >
            Compare all packages <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
