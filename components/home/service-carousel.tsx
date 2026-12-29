'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import useEmblaCarousel from 'embla-carousel-react'
import {
  ArrowLeft,
  ArrowRight,
  Cable,
  RadioTower,
  Satellite,
} from 'lucide-react'
const items = [
  { name: 'Fiber', href: '/plans#pricing', Icon: Cable },
  {
    name: 'Fiber + Starlink',
    href: '/business#fiber-starlink',
    Icon: Satellite,
  },
  {
    name: 'PMP + Starlink',
    href: '/business#starlink-point-to-point',
    Icon: RadioTower,
  },
]
export default function ServiceCarousel() {
  const [ref, api] = useEmblaCarousel({
    loop: true,
    align: 'start',
    slidesToScroll: 1,
    duration: 25,
    breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
  })
  const [selected, setSelected] = useState(0)
  useEffect(() => {
    if (!api) return
    const update = () => setSelected(api.selectedScrollSnap())
    api.on('select', update)
    return () => {
      api.off('select', update)
    }
  }, [api])
  function move(direction: number) {
    if (!api) return
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    api.scrollTo(api.selectedScrollSnap() + direction, reduced)
  }
  return (
    <div
      aria-label="Internet services carousel"
      aria-roledescription="carousel"
      role="region"
      className="mt-8 w-full lg:ml-auto lg:max-w-xl"
    >
      <div ref={ref} className="overflow-hidden rounded-2xl">
        <div className="flex touch-pan-y">
          {items.map(({ name, href, Icon }, i) => (
            <div
              key={name}
              className="min-w-0 flex-[0_0_85%] sm:flex-[0_0_54%] pr-3"
              role="group"
              aria-roledescription="slide"
              aria-label={i + 1 + ' of 3'}
            >
              <Link
                href={href}
                className="flex min-h-32 flex-col justify-between rounded-2xl border border-white/30 bg-ink p-5 text-white focus-visible:outline-offset-[-4px] hover:bg-ink-soft"
              >
                <Icon className="text-lilac" aria-hidden="true" />
                <span className="flex items-center justify-between gap-2 font-serif text-lg font-bold">
                  {name}
                  <ArrowRight size={18} aria-hidden="true" />
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex justify-end items-center gap-3">
        <span className="sr-only" aria-live="polite">
          {items[selected]?.name}
        </span>
        <button
          type="button"
          className="rounded-full bg-ink border border-white/30 p-3 hover:bg-ink-soft"
          onClick={() => move(-1)}
          aria-label="Previous service"
        >
          <ArrowLeft size={20} />
        </button>
        <button
          type="button"
          className="rounded-full bg-ink border border-white/30 p-3 hover:bg-ink-soft"
          onClick={() => move(1)}
          aria-label="Next service"
        >
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  )
}
