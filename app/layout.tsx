import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Suspense } from 'react'
import './globals.css'

// Loading component for Suspense
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen">
    <img 
      src="/spartacus-logo.png" 
      alt="Spartacus Boxing" 
      className="h-32 w-32 animate-pulse"
    />
  </div>
);

export const metadata: Metadata = {
  title: 'Spartacus Boxing - Custom Glove Designer',
  description: 'Design your perfect boxing gloves with our 3D customizer. Choose colors, materials, and branding for professional-grade boxing equipment.',
  keywords: 'boxing gloves, custom gloves, 3D customizer, boxing equipment, sparring gloves, training gloves',
  authors: [{ name: 'Spartacus Boxing' }],
  creator: 'Spartacus Boxing',
  publisher: 'Spartacus Boxing',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://spartacus-boxing.com'),
  openGraph: {
    title: 'Spartacus Boxing - Custom Glove Designer',
    description: 'Design your perfect boxing gloves with our 3D customizer. Professional-grade boxing equipment.',
    url: 'https://spartacus-boxing.com',
    siteName: 'Spartacus Boxing',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Spartacus Boxing Glove Customizer',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Spartacus Boxing - Custom Glove Designer',
    description: 'Design your perfect boxing gloves with our 3D customizer.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/favicon.png',
  },
  manifest: '/site.webmanifest',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Freeman&display=swap" rel="stylesheet" />
        <meta name="theme-color" content="#dc2626" />
        <style>{`
html {
  font-family: 'Freeman', ${GeistSans.style.fontFamily};
  --font-sans: 'Freeman', ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  )
}
