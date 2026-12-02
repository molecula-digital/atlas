import '@/styles/globals.css'
import Script from 'next/script'
import { JetBrains_Mono, Space_Grotesk, Space_Mono } from 'next/font/google'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { MotionProvider } from '@/components/motion/MotionProvider'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { HomeMatrixBackground } from '@/components/layout/MatrixBackground'
import { HeroBackdrop } from '@/components/layout/HeroBackdrop'
import { SiteFrame } from '@/components/layout/SiteFrame'

// Three faces, one role each (see globals.css): Space Mono for display
// titles, JetBrains Mono for mono UI details, Space Grotesk for text.
const spaceMono = Space_Mono({
  weight: '700',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="es-MX"
      className={`${spaceMono.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {process.env.NODE_ENV === 'production' && (
          <Script
            src="https://analytics.molecula.digital/script.js"
            data-website-id="87276dcc-091a-468d-a36f-4f1be4c4e1bc"
            strategy="afterInteractive"
          />
        )}
      </head>
      <body className="bg-background">
        <ThemeProvider>
          <MotionProvider>
            <div className="font-sans w-full min-h-screen flex flex-col text-secondary selection:bg-accent selection:text-accent-foreground relative overflow-x-clip">
              <HomeMatrixBackground highlight={false} />
              <HeroBackdrop />
              <div className="relative z-10 flex flex-col flex-1">
                <Header />
                {/*
                Page padding lives here, not on the pages. Horizontal gutters and
                max-width belong to SiteFrame; vertical padding was left to each
                page and drifted to four different values. Keeping it in one
                place is what stops that happening again — pages should not set
                their own py-* on the outermost element.
              */}
                <main id="main" className="flex-1 py-4">
                  <SiteFrame>{children}</SiteFrame>
                </main>
                <Footer />
              </div>
            </div>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
