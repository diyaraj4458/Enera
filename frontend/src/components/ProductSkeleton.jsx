export const ProductCardSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 animate-pulse">
    <div className="aspect-[4/3] w-full rounded-xl bg-slate-200" />
    <div className="mt-4 space-y-2.5">
      <div className="h-3 w-20 rounded bg-slate-200" />
      <div className="h-4 w-4/5 rounded bg-slate-200" />
      <div className="h-3 w-24 rounded bg-slate-200" />
      <div className="flex items-center justify-between pt-2">
        <div className="h-5 w-24 rounded bg-slate-200" />
        <div className="h-9 w-24 rounded-xl bg-slate-200" />
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
    {Array.from({ length: count }).map((_, idx) => (
      <ProductCardSkeleton key={idx} />
    ))}
  </div>
);
