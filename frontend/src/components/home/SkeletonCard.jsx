import Skeleton from '../ui/Skeleton';

export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-lg shadow-slate-200/40">
      <Skeleton className="aspect-[16/10] sm:aspect-[4/3] w-full rounded-none" />
      <div className="p-6 space-y-3">
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <div className="flex justify-between items-center pt-5 mt-2">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-11 w-32 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
