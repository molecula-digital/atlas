/** Placeholder in the shape of an EntryCard (banner + body). */
export function EntryCardSkeleton() {
  return (
    <div className="flex h-full animate-pulse flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="h-24 bg-elevated" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="h-4 w-3/4 rounded-full bg-elevated" />
        <div className="h-3 w-full rounded-full bg-elevated" />
        <div className="mt-2 h-3 w-1/3 rounded-full bg-elevated" />
      </div>
    </div>
  )
}
