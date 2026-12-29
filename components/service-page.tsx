import TopBanner from './top-banner'
import Header from './header'
import Footer from './footer'
import { contacts, telHref } from '@/lib/site-data'

export default function ServicePage({
  title,
  intro,
  children,
}: {
  title: string
  intro: string
  children: React.ReactNode
}) {
  const { whatsapp, phones, email } = contacts.installations
  return (
    <>
      <TopBanner />
      <Header />
      <main>
        <section className="bg-ink text-white px-5 py-14 sm:py-20">
          <div className="mx-auto max-w-3xl">
            <h1 className="font-serif font-bold text-4xl sm:text-5xl">{title}</h1>
            <p className="mt-4 text-white/80 leading-7">{intro}</p>
          </div>
        </section>
        <section className="mx-auto max-w-3xl px-4 py-12 sm:px-0">
          <div className="rounded-2xl bg-card border p-6 sm:p-9 space-y-5">{children}</div>
          <h2 className="font-serif font-bold text-xl mt-10">{contacts.installations.title}</h2>
          <div className="flex flex-wrap gap-x-6 gap-y-3 mt-4 text-sm text-brand font-semibold">
            <a href={whatsapp.href}>WhatsApp only {whatsapp.phone}</a>
            {phones.map((phone) => (
              <a key={phone} href={telHref(phone)}>
                {phone}
              </a>
            ))}
            <a href={'mailto:' + email}>{email}</a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
