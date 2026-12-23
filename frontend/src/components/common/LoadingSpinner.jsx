export function LoadingSpinner({ label = 'Loading...', fullPage = false }) {
  const inner = (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-slate-200 border-t-brand-600" />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );

  if (fullPage) {
    return <div className="flex min-h-[60vh] items-center justify-center">{inner}</div>;
  }

  return inner;
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-3 animate-pulse"
        >
          <div className="aspect-square w-full rounded-xl bg-slate-200/80" />
          <div className="mt-3 space-y-2.5">
            <div className="h-3 w-1/3 rounded bg-slate-200/80" />
            <div className="h-4 w-5/6 rounded bg-slate-200/80" />
            <div className="h-4 w-1/2 rounded bg-slate-200/80" />
            <div className="h-9 w-full rounded-xl bg-slate-200/80" />
          </div>
        </div>
      ))}
    </div>
  );
}
