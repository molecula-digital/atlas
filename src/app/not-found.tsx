import type { Metadata } from 'next'
import '@/styles/globals.css'
import { JetBrains_Mono, Space_Grotesk, Space_Mono } from 'next/font/google'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { MotionProvider } from '@/components/motion/MotionProvider'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { NotFoundContent } from '@/components/NotFoundContent'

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

export const metadata: Metadata = {
  title: 'Página no encontrada',
}

export default function NotFound() {
  return (
    <html
      lang="es-MX"
      className={`${spaceMono.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-background">
        <ThemeProvider>
          <MotionProvider>
            <div className="font-sans w-full min-h-screen flex flex-col text-secondary selection:bg-accent selection:text-accent-foreground relative overflow-hidden">
              <div className="relative z-10 flex flex-col flex-1">
                <Header />
                <main
                  id="main"
                  className="flex-1 md:px-6 lg:px-8 flex flex-col"
                >
                  <NotFoundContent />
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
