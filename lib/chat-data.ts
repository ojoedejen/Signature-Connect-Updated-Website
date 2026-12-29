import {
  businessPlans,
  contacts,
  fiberPlans,
  payment,
  pointToPoint,
  site,
  starlink,
  trial,
} from './site-data'

export const actions = [
  'Packages',
  'Prices',
  'Starlink',
  'Pay',
  'Pause Service',
  'Talk to Customer Care',
] as const
export const plans = [...fiberPlans, ...businessPlans]
export const packages = [
  ...plans.map((plan) => plan.name),
  'Starlink',
  'Point to Point',
  'Corporate backup',
  'Unsure',
]
export type Details = { name: string; phone: string; location: string; package: string }
export type Exchange = { question: string; answer: string }

const price = (p: (typeof plans)[number]) => `${p.name} · ${p.speed} · NLe ${p.price}/month`
const starlinkPrices = [
  ...starlink.subscriptions.map((p) => `${p.name} · NLe ${p.price}`),
  starlink.note,
  ...starlink.kits.map((p) => `${p.name} · NLe ${p.price}${p.note ? ' ' + p.note.toLowerCase() : ''}`),
].join('\n')
const microwave = `Point to Point (microwave) equipment costs NLe ${pointToPoint.equipmentPrice}. Subscription prices match Fiber.`
const office = contacts.installations
export const answers: Record<string, string> = {
  Packages: `Monthly Fiber packages\n${plans.map((p) => p.name + ' · ' + p.speed).join('\n')}\n\nStarlink and Point to Point are also available. Select Prices for costs.`,
  Prices: `${plans.map(price).join('\n')}\n\nStarlink\n${starlinkPrices}\n\n${microwave}`,
  Starlink: starlinkPrices,
  Pay: `Dial ${payment.ussd} to pay with ${payment.providers}.`,
  'Pause Service':
    'You can request a pause while away. Choose Talk to Customer Care and include your request.',
  'Point to Point': microwave,
  'Corporate backup': `Two service lines: Fiber + Starlink or Starlink + Point to Point.\nCorporate support ${contacts.corporateSupport.join(' or ')}`,
  Offers: `${trial}. Choose prepaid or postpaid. You can request a pause while away.`,
  Contact: `New installations and enquiries\nWhatsApp only ${office.whatsapp.phone}\nCall ${office.phones.join(' or ')}\n${office.email}\n${Object.values(site.address).join(', ')}`,
  Support: [
    ...contacts.packageSupport.map((p) => p.plan + ' ' + p.phone),
    'Corporate support ' + contacts.corporateSupport.join(' or '),
  ].join('\n'),
  Unknown: 'I don’t have confirmed information about that. Choose Talk to Customer Care for help.',
  ...Object.fromEntries(
    plans.map((p) => [
      p.name,
      price(p) +
        '\n' +
        p.features.join('\n') +
        '\nSupport ' +
        (p.support || contacts.corporateSupport.join(' or ')),
    ]),
  ),
}
