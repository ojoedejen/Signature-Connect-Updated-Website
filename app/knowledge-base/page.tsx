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
import { contacts, telHref } from '@/lib/site-data'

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
        closer to your WiFi router. 3. Disconnect unused devices. 4. Check for outages on our
        Network Status page. 5. If the problem persists, contact our support team on{' '}
        <a
          href={telHref(contacts.installations.phones[0])}
          className="font-semibold text-[#7454EC] underline underline-offset-4"
        >
          {contacts.installations.phones[0]}
        </a>{' '}
        or WhatsApp{' '}
        <a
          href={contacts.installations.whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#7454EC] underline underline-offset-4"
        >
          {contacts.installations.whatsapp.phone}
        </a>
        .
      </>
    ),
  },
  {
    title: 'Understanding Your Monthly Bill',
    content:
      'Your monthly bill includes your plan subscription fee. Any additional charges will be clearly itemized. You can view and download your bills from the customer portal. For billing questions, contact our billing support team.',
  },
  {
    title: 'How to Make a Payment',
    content:
      'You can pay securely online via our Vultme payment portal using a card or mobile money. Alternatively, make a manual bank transfer or mobile money payment. Find all details on our Payment page.',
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
          <p className="max-w-xl mx-auto text-lg font-normal leading-7 text-[#bdb8d8] font-sans">
            Browse our comprehensive guides and tutorials to get the most out of your Signature Connect service.
          </p>
        </div>
      </section>

      {/* Guides */}
      <section className="py-20 lg:py-32 bg-[#f8f7ff]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-4xl text-center text-[#0f0d1e] font-bold mb-16">
            FAQ & Guides
          </h2>
          <Accordion type="single" collapsible className="w-full space-y-5">
            {guides.map((guide, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-white rounded-xl border border-[#e8e5f5] px-8"
              >
                <AccordionTrigger className="text-lg font-semibold text-left py-8 hover:no-underline font-serif text-[#0f0d1e] hover:text-[#7454EC]">
                  {guide.title}
                </AccordionTrigger>
                <AccordionContent className="pb-8 text-[#6d6888] font-sans leading-relaxed">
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
