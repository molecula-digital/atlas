import '@/styles/globals.css'
import Script from 'next/script'
import { fontVariables } from '@/styles/fonts'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { MotionProvider } from '@/components/motion/MotionProvider'
import { SiteShell } from '@/components/layout/SiteShell'
import { SiteFrame } from '@/components/layout/SiteFrame'

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="es-MX"
      className={fontVariables}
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
            <SiteShell>
              {/*
                Page padding lives here, not on the pages. Horizontal gutters and
                max-width belong to SiteFrame; vertical padding was left to each
                page and drifted to four different values. Keeping it in one
                place is what stops that happening again — pages should not set
                their own py-* on the outermost element.
              */}
              <main id="main" className="flex-1 pt-6 pb-4 md:pt-10">
                <SiteFrame>{children}</SiteFrame>
              </main>
            </SiteShell>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
