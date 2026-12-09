'use client'

import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button-variants'
import { captureCalendarMonthChanged } from '@/lib/analytics'
import { cn } from '@/lib/utils'

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

export function CalendarMonthHeader({
  year,
  month,
  summary,
  isCurrentMonth,
  loading,
  onPrev,
  onNext,
  onToday,
  onRefresh,
}: {
  year: number
  month: number
  summary: string
  isCurrentMonth: boolean
  loading: boolean
  onPrev: () => void
  onNext: () => void
  onToday: () => void
  onRefresh: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-5">
      <div className="min-w-0">
        <h3 className="font-sans text-xl font-semibold leading-tight tracking-[-0.03em] text-primary md:text-2xl">
          {MONTH_NAMES[month]}{' '}
          <span className="font-mono text-sm font-normal tracking-normal text-muted">
            {year}
          </span>
        </h3>
        <p className="mt-1 font-mono text-xs lowercase text-muted">{summary}</p>
      </div>

      <div className="flex items-center gap-1.5">
        {!isCurrentMonth && (
          <button
            type="button"
            onClick={onToday}
            className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            aria-label="Saltar a mes actual"
          >
            Hoy
          </button>
        )}
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className={buttonVariants({
            variant: 'ghost',
            size: 'icon-sm',
            className: 'text-muted',
          })}
          aria-label="Actualizar eventos"
          title="Actualizar eventos"
        >
          <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
        </button>
        <button
          type="button"
          onClick={() => {
            captureCalendarMonthChanged('prev')
            onPrev()
          }}
          className={buttonVariants({ variant: 'outline', size: 'icon-sm' })}
          aria-label="Mes anterior"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            captureCalendarMonthChanged('next')
            onNext()
          }}
          className={buttonVariants({ variant: 'outline', size: 'icon-sm' })}
          aria-label="Mes siguiente"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
