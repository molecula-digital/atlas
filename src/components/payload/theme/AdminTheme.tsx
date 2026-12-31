import type { ReactNode } from 'react'
import { geist, geistMono } from '@/styles/fonts'

/**
 * Admin provider that loads the site's fonts. Payload generates the admin's
 * root layout, so the next/font classes can't go on its <html>; instead this
 * hands the font families to the theme as CSS variables (src/styles/admin).
 */
export default function AdminTheme({ children }: { children: ReactNode }) {
  const fonts = `:root{--atlas-font-sans:${geist.style.fontFamily};--atlas-font-mono:${geistMono.style.fontFamily}}`
  return (
    <>
      <style>{fonts}</style>
      {children}
    </>
  )
}
