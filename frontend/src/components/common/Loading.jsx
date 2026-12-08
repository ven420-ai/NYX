import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading NYX intelligence…', size = 'md' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
      <div className="w-11 h-11 rounded-2xl bg-[#E9D8B8]/50 border border-[#E5DCCE] flex items-center justify-center mb-3">
        <Loader2 className={`${sizes[size] || sizes.md} animate-spin text-[#94734A]`} />
      </div>
      {label && <p className="text-xs font-medium text-[#807568]">{label}</p>}
    </div>
  );
}

export function SkeletonCard({ lines = 3, className = '' }) {
  return (
    <div className={`nyx-card rounded-2xl p-5 sm:p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="h-3.5 w-28 rounded-md nyx-skeleton" />
        <div className="h-8 w-8 rounded-xl nyx-skeleton" />
      </div>
      <div className="h-7 w-36 rounded-lg nyx-skeleton mb-3" />
      <div className="space-y-2">
        {Array.from({ length: Math.max(1, lines - 1) }).map((_, idx) => (
          <div
            key={idx}
            className="h-3 rounded-md nyx-skeleton"
            style={{ width: `${80 - idx * 18}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function SkeletonChart({ height = 'h-72' }) {
  return (
    <div className="nyx-card rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="space-y-2">
          <div className="h-4 w-44 rounded-md nyx-skeleton" />
          <div className="h-3 w-64 rounded-md nyx-skeleton" />
        </div>
        <div className="h-8 w-32 rounded-xl nyx-skeleton" />
      </div>
      <div className={`${height} w-full rounded-xl nyx-skeleton`} />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="nyx-card rounded-2xl p-5 sm:p-6">
      <div className="h-4 w-40 rounded-md nyx-skeleton mb-4" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="h-10 w-full rounded-xl nyx-skeleton" />
        ))}
      </div>
    </div>
  );
}

export default LoadingSpinner;
