export function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl p-6 space-y-4">
      <div className="h-5 skeleton bg-white/5 rounded-md w-3/4" />
      <div className="h-4 skeleton bg-white/5 rounded-md w-1/2" />
      <div className="h-4 skeleton bg-white/5 rounded-md w-full mt-4" />
      <div className="flex gap-3 pt-3">
        <div className="h-7 skeleton bg-white/5 rounded-full w-20" />
        <div className="h-7 skeleton bg-white/5 rounded-full w-24" />
      </div>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-5 py-4">
      <div className="w-10 h-10 skeleton bg-white/5 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="h-4 skeleton bg-white/5 rounded-md w-1/3" />
        <div className="h-3 skeleton bg-white/5 rounded-md w-1/4" />
      </div>
      <div className="h-8 skeleton bg-white/5 rounded-lg w-20" />
    </div>
  );
}

export function SkeletonStat() {
  return (
    <div className="glass-card rounded-2xl p-6 space-y-4">
      <div className="flex justify-between">
        <div className="h-4 skeleton bg-white/5 rounded-md w-1/2" />
        <div className="w-10 h-10 skeleton bg-white/5 rounded-xl" />
      </div>
      <div className="h-10 skeleton bg-white/5 rounded-lg w-1/3 mt-2" />
    </div>
  );
}
