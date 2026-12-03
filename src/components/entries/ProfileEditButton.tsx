'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { Pencil } from 'lucide-react'
import { useSession } from '@/lib/auth-client'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'

/**
 * Edit shortcut shown only to the person a public profile belongs to.
 *
 * The session is read on the client on purpose: /personas/[slug] is statically
 * generated, and a server-side session check would make the whole page dynamic.
 * Everyone else renders nothing.
 */
export function ProfileEditButton({
  userId,
  className,
}: {
  userId: string
  className?: string
}) {
  const { data: session } = useSession()

  // The session can resolve from its cookie cache before React hydrates, and
  // rendering the button on that first pass disagrees with the server HTML.
  // Staying empty until after hydration keeps the two in step.
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )

  if (!hydrated || session?.user?.id !== userId) return null

  return (
    <Link
      href="/dashboard/profile"
      className={buttonVariants({
        variant: 'secondary',
        size: 'lg',
        className: cn('shrink-0', className),
      })}
    >
      <Pencil className="size-4" aria-hidden="true" />
      Editar perfil
    </Link>
  )
}
