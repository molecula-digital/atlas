import { Geist, Geist_Mono, Space_Mono } from 'next/font/google'

// Geist sets the body and every heading (globals.css points --font-display
// at --font-sans), Geist Mono the metadata. Space Mono only survives in the
// footer, through --font-footer.
export const geist = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

const spaceMono = Space_Mono({
  weight: '700',
  subsets: ['latin'],
  variable: '--font-footer',
  display: 'swap',
  // Footer only, below the fold: do not compete with the page's own assets.
  preload: false,
})

/** CSS variable classes for the `<html>` element of every root layout. */
export const fontVariables = `${geist.variable} ${geistMono.variable} ${spaceMono.variable}`
