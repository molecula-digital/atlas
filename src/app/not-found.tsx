import type { Metadata } from 'next'
import '@/styles/globals.css'
import { fontVariables } from '@/styles/fonts'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { MotionProvider } from '@/components/motion/MotionProvider'
import { SiteShell } from '@/components/layout/SiteShell'
import { SiteFrame } from '@/components/layout/SiteFrame'
import { NotFoundContent } from '@/components/NotFoundContent'

export const metadata: Metadata = {
  title: 'Página no encontrada',
}

export default function NotFound() {
  return (
    <html lang="es-MX" className={fontVariables} suppressHydrationWarning>
      <body className="bg-background">
        <ThemeProvider>
          <MotionProvider>
            <SiteShell>
              {/* Same main padding and frame as the (frontend) layout. */}
              <main id="main" className="flex-1 pt-6 pb-4 md:pt-10">
                <SiteFrame>
                  <NotFoundContent />
                </SiteFrame>
              </main>
            </SiteShell>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
