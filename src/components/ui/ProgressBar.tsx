import { cn } from "@/lib/utils";

export function ProgressBar({
  current,
  total,
  className,
}: {
  current: number;
  total: number;
  className?: string;
}) {
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">
          Step {current} of {total}
        </span>
        <span className="text-slate-500">{percent}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-brand-600 via-brand-500 to-accent-500 shadow-[0_0_12px_rgba(124,58,237,0.55)] transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        >
          <span className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-white/30 blur-sm" />
        </div>
      </div>
    </div>
  );
}
