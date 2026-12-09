import type { Metadata } from 'next'
import { SignedInTracker } from '@/components/auth/SignedInTracker'

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false },
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <SignedInTracker />
      {children}
    </>
  )
}
