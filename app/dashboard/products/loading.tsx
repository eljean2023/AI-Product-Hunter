import { Skeleton } from "../../../components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-64 bg-slate-100 dark:bg-slate-800/40" />
      </div>
      <Skeleton className="h-10 w-full max-w-2xl bg-slate-100 dark:bg-slate-800/40" />
      <Skeleton className="h-96 rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/40" />
    </div>
  );
}
