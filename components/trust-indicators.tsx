import Image from 'next/image'
const partnerLogos = [
  {
    src: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/689536d778d0bd14e66d561d/baf5f44fd_image.png',
    alt: 'ZOODLABS',
  },
  {
    src: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/689536d778d0bd14e66d561d/4c15af5fb_image.png',
    alt: 'Metro',
  },
  {
    src: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/689536d778d0bd14e66d561d/2e8a6cf68_image.png',
    alt: 'Limkokwing University',
  },
  {
    src: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/689536d778d0bd14e66d561d/4a08edf33_image.png',
    alt: 'International Monetary Fund',
  },
]

export default function TrustIndicators() {
  return (
    <section className="border-b border-border bg-white py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center font-serif text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Trusted by leading organisations
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-8 sm:gap-12 lg:gap-16">
          {partnerLogos.map((logo) => (
            <div key={logo.alt} className="flex h-12 items-center justify-center sm:h-16">
              <Image width={200} height={64}
                src={logo.src}
                alt={logo.alt}
                className="h-full w-auto max-w-40 object-contain opacity-75 grayscale transition-all duration-300 hover:opacity-100 hover:grayscale-0"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
