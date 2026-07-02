export default function LeadDetailLoading() {
  return (
    <div className="space-y-6">
      <div className="h-4 w-28 animate-pulse rounded bg-slate-100 dark:bg-slate-800/40" />
      <div className="space-y-2">
        <div className="h-7 w-56 animate-pulse rounded bg-slate-200 dark:bg-slate-800/60" />
        <div className="h-4 w-72 animate-pulse rounded bg-slate-100 dark:bg-slate-800/40" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/40" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/40" />
        ))}
      </div>
    </div>
  );
}
