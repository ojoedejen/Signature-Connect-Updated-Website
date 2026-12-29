import type { ReactNode } from 'react'
import TopBanner from '@/components/top-banner'
import Header from '@/components/header'
import Footer from '@/components/footer'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { payment } from '@/lib/site-data'

const guides: { title: string; content: ReactNode }[] = [
  {
    title: 'How to Check Your WiFi Signal Strength',
    content:
      'To check your WiFi signal, look at the WiFi icon on your device. More bars mean a stronger signal. For detailed analysis, use network analysis apps showing signal strength in dBm. A value closer to -30 dBm is best.',
  },
  {
    title: 'Troubleshooting Slow Internet Speeds',
    content: (
      <>
        If your internet is slow: 1. Restart your router by unplugging it for 30 seconds. 2. Move
        closer to your WiFi router. 3. Disconnect unused devices. 4. If the problem persists, <a className="underline" href="/support">contact your package support line</a>.
      </>
    ),
  },
  {
    title: 'Understanding Your Monthly Bill',
    content:
      'Choose prepaid or postpaid for monthly service. You can request a pause while away.',
  },
  {
    title: 'How to Make a Payment',
    content:
      <>Dial <a className="underline" href={payment.ussdHref}>{payment.ussd}</a> to pay with {payment.providers}.</>,
  },
  {
    title: 'Setting Up Your Router',
    content:
      'Connect your router to the modem using the provided ethernet cable. Plug in the power adapter and wait for the lights to stabilize. Connect to the WiFi network using the default credentials on the router label. For optimal placement, position the router centrally in your home.',
  },
  {
    title: 'Changing Your WiFi Password',
    content:
      'Access your router settings by typing 192.168.1.1 in your browser. Log in with the admin credentials (usually found on the router). Navigate to Wireless Settings > Security and update your password. Remember to reconnect all your devices with the new password.',
  },
]

export default function KnowledgeBasePage() {
  return (
    <div className="min-h-screen bg-white">
      <TopBanner />
      <Header />

      {/* Hero */}
      <section className="py-20 sm:py-24 lg:py-28 flex items-center relative z-0 premium-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative text-center w-full">
          <h1 className="max-w-3xl mx-auto font-serif font-bold text-4xl sm:text-5xl lg:text-6xl text-white mb-8 leading-tight">
            Knowledge <span className="accent-text">Base</span>
          </h1>
          <p className="max-w-xl mx-auto text-lg font-normal leading-7 text-white/75 font-sans">
            Browse our comprehensive guides and tutorials to get the most out of your Signature Connect service.
          </p>
        </div>
      </section>

      {/* Guides */}
      <section className="py-20 lg:py-32 bg-surface-alt">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-4xl text-center text-ink font-bold mb-16">
            FAQ & Guides
          </h2>
          <Accordion type="single" collapsible className="w-full space-y-5">
            {guides.map((guide, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-white rounded-xl border border-border px-8"
              >
                <AccordionTrigger className="text-lg font-semibold text-left py-8 hover:no-underline font-serif text-ink hover:text-brand">
                  {guide.title}
                </AccordionTrigger>
                <AccordionContent className="pb-8 text-muted-foreground font-sans leading-relaxed">
                  {guide.content}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <Footer />
    </div>
  )
}
