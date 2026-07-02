export default function LeadsLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-7 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800/60" />
        <div className="h-4 w-64 animate-pulse rounded bg-slate-100 dark:bg-slate-800/40" />
      </div>
      <div className="h-10 w-full max-w-2xl animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/40" />
      <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/40" />
    </div>
  );
}
