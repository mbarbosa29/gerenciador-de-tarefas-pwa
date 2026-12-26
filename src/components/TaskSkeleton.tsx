export function TaskSkeleton() {
  return (
    <div
      className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900"
      aria-hidden="true"
    >
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="flex items-start gap-3 px-4 py-3.5">
          <div className="mt-1 h-5 w-5 shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
            <div className="flex gap-2 pt-0.5">
              <div className="h-4 w-14 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
              <div className="h-4 w-20 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
