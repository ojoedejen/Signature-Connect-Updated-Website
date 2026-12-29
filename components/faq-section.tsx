import type { ReactNode } from 'react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { contacts, payment, trial, telHref } from '@/lib/site-data'

const faqItems: { question: string; answer: ReactNode }[] = [
  {
    question: 'Who do you provide internet access to?',
    answer:
      'Signature Connect delivers high-speed internet access to homes, offices and commercial establishments. Residential customers can choose from our monthly Fiber packages, while businesses and office spaces can be connected over Fiber, Starlink or Point to Point microwave.',
  },
  {
    question: 'Can I have a backup connection for my business?',
    answer:
      'Yes. Corporate backup uses two service lines: Fiber + Starlink, or Starlink + Point to Point. If one link goes down, the other keeps your business connected.',
  },
  {
    question: 'What do your offerings include?',
    answer:
      `We offer a ${trial}, prepaid or postpaid options, and the option to request a pause while away.`,
  },
  {
    question: 'What is the difference between prepaid and postpaid?',
    answer:
      'With prepaid you pay for your subscription up front and the service runs for that period. With postpaid you are billed at the end of the cycle for the service used. Both options are available on our monthly subscription plans.',
  },
  {
    question: 'Do you offer plans for banks, mining companies and corporate clients?',
    answer: <>Yes. Corporate clients, banks and mining companies can combine two service lines for backup, and pay with Orange Money or Afrimoney by dialling <a className="underline" href={payment.ussdHref}>{payment.ussd}</a>.</>,
  },
  {
    question: 'How does the installation process work and what does it cost?',
    answer:
      'Our team arranges installation for you. Contact us for current installation details and pricing.',
  },
  {
    question: 'What areas do you cover?',
    answer:
      <>Visit <a href="/coverage" className="underline">Coverage</a> to ask about service at your location.</>,
  },
  {
    question: 'What are the payment options available?',
    answer: <>You can pay with Orange Money or Afrimoney by dialling <a className="underline" href={payment.ussdHref}>{payment.ussd}</a>, or visit our Payment page for all payment options.</>,
  },
  {
    question: 'How do I get in touch?',
    answer: (
      <>
        For new installations and enquiries, WhatsApp{' '}
        <a
          href={contacts.installations.whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-brand underline underline-offset-4"
        >
          {contacts.installations.whatsapp.phone}
        </a>{' '}
        (WhatsApp only) or call{' '}
        <a
          href={telHref(contacts.installations.phones[0])}
          className="font-semibold text-brand underline underline-offset-4"
        >
          {contacts.installations.phones[0]}
        </a>{' '}
        or{' '}
        <a
          href={telHref(contacts.installations.phones[1])}
          className="font-semibold text-brand underline underline-offset-4"
        >
          {contacts.installations.phones[1]}
        </a>
        . Email{' '}
        <a
          href={`mailto:${contacts.installations.email}`}
          className="font-semibold text-brand underline underline-offset-4"
        >
          {contacts.installations.email}
        </a>
        . Package support numbers are listed on each Fiber package card.
      </>
    ),
  },
]

export default function FaqSection() {
  return (
    <section className="section bg-surface-alt">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="section-head text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">FAQ</p>
          <h2 className="mt-4 font-serif text-3xl font-bold text-ink text-balance sm:text-4xl lg:text-5xl">
            Frequently asked questions
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-body sm:text-lg">
            Find answers to common questions about our services.
          </p>
        </div>

        <Accordion type="single" collapsible className="flex w-full flex-col gap-4">
          {faqItems.map((item, index) => (
            <AccordionItem
              key={item.question}
              value={`item-${index}`}
              className="rounded-xl border border-border bg-card px-5 sm:px-7"
            >
              <AccordionTrigger className="py-5 text-left font-serif text-base font-semibold text-ink hover:text-brand hover:no-underline sm:text-lg">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-relaxed text-body sm:text-base">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
