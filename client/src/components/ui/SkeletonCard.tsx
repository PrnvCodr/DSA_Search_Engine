export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-border bg-surface/80 p-5 space-y-3">
      <div className="flex gap-2">
        <div className="skeleton h-5 w-20 rounded-full" />
        <div className="skeleton h-5 w-16 rounded-full" />
      </div>
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-4 w-1/2 rounded" />
      <div className="flex gap-1.5 pt-1">
        <div className="skeleton h-4 w-16 rounded-full" />
        <div className="skeleton h-4 w-20 rounded-full" />
        <div className="skeleton h-4 w-14 rounded-full" />
      </div>
      <div className="flex justify-between pt-3 border-t border-border">
        <div className="skeleton h-3 w-20 rounded" />
        <div className="skeleton h-3 w-12 rounded" />
      </div>
    </div>
  );
}
