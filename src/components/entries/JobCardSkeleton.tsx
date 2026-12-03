/** Placeholder for one job row while the list loads (see /empleos). */
export function JobCardSkeleton() {
  return (
    <div className="flex animate-pulse items-start gap-4 px-4 py-4 md:items-center md:px-5">
      <div className="size-12 shrink-0 rounded-xl bg-elevated" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-4 w-2/3 rounded-md bg-elevated sm:w-1/2" />
        <div className="h-3.5 w-1/3 rounded-md bg-elevated sm:w-1/4" />
        <div className="h-3 w-1/2 rounded-md bg-elevated sm:w-1/3" />
      </div>
      <div className="hidden h-5 w-24 shrink-0 rounded-md bg-elevated sm:block" />
    </div>
  )
}
