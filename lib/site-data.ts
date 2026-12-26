// Single source of truth for every price, package and contact published on the
// site. Items marked TBC are deliberately left out of what is rendered until
// they are confirmed in WEBSITE_UPDATE.md.

export const site = {
  name: 'Signature Connect',
  legalName: 'Signature-Connect Limited',
  logoUrl:
    'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/689536d778d0bd14e66d561d/93ce435ab_Artboard115x.png',
  address: {
    line1: '92 Regent Road',
    line2: 'Hill Station',
    line3: 'Freetown, Sierra Leone',
  },
  social: {
    facebook: 'https://www.facebook.com/signatureconnectsl',
  },
  // Festive items live behind this flag so the Christmas look can be switched
  // off after the season without deleting any components.
  season: {
    festive: true,
    greeting: "Season's greetings from Signature Connect",
  },
}

export const payment = {
  ussd: '*715*901#',
  ussdHref: 'tel:*715*901%23',
  providers: 'Orange Money and Afrimoney',
  // Original QR image supplied by Signature Connect — do not redraw or replace.
  qrImage:
    'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/689536d778d0bd14e66d561d/8f4ee178c_image.png',
  qrAlt: 'Signature Connect payment QR code',
}

export function telHref(phone: string) {
  return `tel:+${phone.replace(/\D/g, '')}`
}

export type FiberPlan = {
  name: string
  speed: string
  price: string
  badge: string
  popular?: boolean
  support?: string
  features: string[]
}

export const fiberPlans: FiberPlan[] = [
  {
    name: 'Nex Access',
    speed: '25 Mbps',
    price: '700',
    badge: 'Starter',
    support: '+232 73 055365',
    features: [
      '25 Mbps download/upload',
      'Unlimited monthly data',
      'Email & web browsing',
      'Social media streaming',
    ],
  },
  {
    name: 'Nex Family',
    speed: '35 Mbps',
    price: '900',
    badge: 'Family',
    support: '+232 33 313104',
    features: [
      '35 Mbps download/upload',
      'Unlimited monthly data',
      'HD video streaming',
      'Multiple device support',
    ],
  },
  {
    name: 'Nex Plus',
    speed: '80 Mbps',
    price: '1,250',
    badge: 'Most popular',
    popular: true,
    support: '+232 33 233620',
    features: [
      '80 Mbps download/upload',
      'Unlimited monthly data',
      'HD & 4K video streaming',
      'Multiple device support',
      'Online gaming support',
    ],
  },
]

export const businessPlans: FiberPlan[] = [
  {
    name: 'Nex Business Lite',
    speed: '100 Mbps',
    price: '3,500',
    badge: 'Small business',
    features: [
      '100 Mbps download/upload',
      'Unlimited monthly data',
      'Priority support',
      'Multiple device support',
      'Video conferencing optimized',
      'Static IP available',
    ],
  },
  {
    name: 'Nex Business',
    speed: '200 Mbps',
    price: '6,500',
    badge: 'Best value',
    popular: true,
    features: [
      '200 Mbps download/upload',
      'Unlimited premium data',
      'Dedicated support line',
      'Priority installation',
      'Multiple static IPs',
      'Service level agreement',
      '24/7 technical support',
    ],
  },
  {
    name: 'Nex Business Plus',
    speed: '250 Mbps',
    price: '9,600',
    badge: 'Enterprise',
    features: [
      '250 Mbps download/upload',
      'Unlimited enterprise data',
      'Dedicated account manager',
      'Priority network access',
      'Custom IP configuration',
      'SLA guarantees',
      'Network monitoring',
      'Free internal support',
    ],
  },
]

// TODO (TBC): Fiber installation fee is not confirmed. Do not publish a price
// or add an installation line until WEBSITE_UPDATE.md confirms it.

export const starlink = {
  note: 'Subscriptions include bank charges and support.',
  // TODO (TBC): exact plan names are not confirmed. Both rows are shown only
  // as residential subscriptions, with no speeds until the names are known.
  subscriptions: [
    { name: 'Residential subscription', price: '1,500' },
    { name: 'Residential subscription', price: '1,000' },
  ],
  kits: [
    { name: 'Standard kit', price: '12,500', note: 'Plus installation' },
    { name: 'Mini kit', price: '8,000', note: null },
  ],
  // TODO (TBC): Starlink billing period, installation fee, and whether
  // installation applies to the Mini kit are not confirmed.
}

export const pointToPoint = {
  name: 'Point to Point',
  technology: 'Microwave',
  equipmentPrice: '4,500',
  subscription: 'Same price as Fiber',
}

export const flexibleOptions = [
  {
    title: 'Prepaid or postpaid',
    description: 'Pick whichever suits you on your monthly subscription.',
  },
  {
    title: 'Pause while you are away',
    description: 'Request to pause your service while you are away.',
  },
]

// TODO (TBC): 3-day free trial — the services it covers and its conditions are
// not confirmed, so it is intentionally hidden from the site.

export const contacts = {
  installations: {
    title: 'New installations and enquiries',
    whatsapp: {
      label: 'WhatsApp only',
      phone: '+232 76 340991',
      href: 'https://wa.me/23276340991',
    },
    phones: ['+232 72 568290', '+232 78 313104'],
    email: 'info@signature-connect.com',
  },
  packageSupport: [
    { plan: 'Nex Plus', phone: '+232 33 233620' },
    { plan: 'Nex Access', phone: '+232 73 055365' },
    { plan: 'Nex Family', phone: '+232 33 313104' },
  ],
  corporateSupport: ['+232 72 568290', '+232 78 313104'],
}

export function cheapestPrice(prices: { price: string }[]) {
  const values = prices.map((p) => Number(p.price.replace(/,/g, '')))
  return Math.min(...values).toLocaleString('en-US')
}
