import { WhatsAppJoinLink } from '@/components/community/WhatsAppJoinLink'
import { WhatsAppIcon } from '@/components/icons/SocialIcons'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { buttonVariants } from '@/components/ui/button-variants'
import type { WhatsAppSurface } from '@/lib/analytics-events'
import { cn } from '@/lib/utils'

/**
 * Calm "join our community" card: icon tile, a tight title with a muted line,
 * and one green pill. Color lives in the icon and the button only.
 *
 * Spacing above it belongs to whoever places it. `surface` is required because
 * the card renders on several page types and each one reports itself.
 *
 * With `titleId` the card is its own `<section>` labelled by an `<h2>` (e.g.
 * the closing block of /comunidad); without it, it is a plain block with an
 * `<h3>` that sits inside another section.
 */
export function WhatsAppCta({
  className,
  surface,
  titleId,
}: {
  className?: string
  surface: WhatsAppSurface
  titleId?: string
}) {
  const Wrapper = titleId ? 'section' : 'div'
  const Heading = titleId ? 'h2' : 'h3'

  return (
    <Wrapper
      aria-labelledby={titleId}
      className={cn(
        'flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 md:flex-row md:items-center md:justify-between md:gap-10 md:p-8',
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-4">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated"
        >
          <WhatsAppIcon className="size-5 text-accent" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-xs lowercase text-muted">
            comunidad / whatsapp
          </p>
          <Heading
            id={titleId}
            className="mt-2 font-sans text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-[1.75rem]"
          >
            Únete a la conversación
          </Heading>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-secondary">
            Comparte ideas, encuentra colaboradores y entérate de todo lo que
            pasa en el ecosistema tech de Sinaloa.
          </p>
        </div>
      </div>
      <WhatsAppJoinLink
        surface={surface}
        className={buttonVariants({
          variant: 'accent',
          size: 'lg',
          className: 'w-full shrink-0 sm:w-auto sm:self-start md:self-center',
        })}
      >
        <WhatsAppIcon className="size-4" />
        Grupo de WhatsApp
        <ArrowChip external />
      </WhatsAppJoinLink>
    </Wrapper>
  )
}
