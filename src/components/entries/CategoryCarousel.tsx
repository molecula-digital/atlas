'use client'

import { useMemo } from 'react'
import AutoScroll from 'embla-carousel-auto-scroll'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/Carousel'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { ENTRY_TYPE_ICON_CLASS } from '@/lib/entry-type-style'
import type { AtlasEntryType } from '@/config'
import { cn } from '@/lib/utils'

export interface CategoryData {
  type: string
  label: string
  description: string
  icon: string
  slug: string
  count: number
}

export default function CategoryCarousel({
  categories,
}: {
  categories: CategoryData[]
}) {
  const plugins = useMemo(
    () => [
      AutoScroll({
        speed: 0.3,
        stopOnInteraction: true,
        stopOnMouseEnter: false,
      }),
    ],
    [],
  )

  return (
    <Carousel
      opts={{ align: 'start', loop: true }}
      plugins={plugins}
      className="w-full"
    >
      <CarouselContent className="-ml-3">
        {categories.map((category) => {
          const Icon = ENTRY_TYPE_ICON_MAP[category.icon]
          return (
            <CarouselItem
              key={category.type}
              className="pl-3 basis-[75%] xs:basis-[50%] sm:basis-[45%] md:basis-[35%] lg:basis-[30%]"
            >
              <a
                href={`/${category.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-background">
                    {Icon && (
                      <Icon
                        className={cn(
                          'size-5',
                          ENTRY_TYPE_ICON_CLASS[
                            category.type as AtlasEntryType
                          ] ?? 'text-accent',
                        )}
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-muted">
                    ({category.count})
                  </span>
                </div>
                <h3 className="text-base font-semibold tracking-[-0.01em] text-primary">
                  {category.label}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm leading-5 text-secondary">
                  {category.description}
                </p>
              </a>
            </CarouselItem>
          )
        })}
      </CarouselContent>
      <div className="flex items-center justify-center gap-2 mt-4">
        <CarouselPrevious
          className="static translate-y-0 min-h-11 min-w-11"
          size="icon-sm"
        />
        <CarouselNext
          className="static translate-y-0 min-h-11 min-w-11"
          size="icon-sm"
        />
      </div>
    </Carousel>
  )
}
