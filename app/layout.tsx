import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/outfit/index.css'
import '@fontsource-variable/sora/index.css'
import { Analytics } from '@vercel/analytics/next'
import Chat from '@/components/chat'
import './globals.css'

export const metadata: Metadata = {
  title: 'Signature Connect - Premium Internet Service Provider | Sierra Leone',
  description:
    'High-speed internet access for homes, offices, and commercial establishments. Fiber, Starlink, and Point to Point microwave connectivity with prepaid and postpaid options and a 3-day free trial.',
  keywords:
    'internet, ISP, Sierra Leone, fiber, Starlink, Point to Point, microwave, broadband, Freetown, Signature Connect, high-speed internet, prepaid, postpaid',
  authors: [{ name: 'Signature Connect' }],
  openGraph: {
    title: 'Signature Connect - Premium Internet Service Provider',
    description:
      'High-speed internet for homes, offices, and commercial establishments through Fiber, Starlink, and Point to Point microwave.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#6845dc',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className="font-sans antialiased">
        <svg aria-hidden="true" width="0" height="0" className="absolute">
          <defs>
            <filter id="signature-purple" colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="0.65 0 0.35 0 0  0.47 0 0.53 0 0  1 0 0 0 0  0 0 0 1 0"
              />
            </filter>
          </defs>
        </svg>
        {children}
        <Chat />
        <Analytics />
      </body>
    </html>
  )
}
