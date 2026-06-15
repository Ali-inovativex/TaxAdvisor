import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "info";

const variants: Record<BadgeVariant, string> = {
  default: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200",
  success: "bg-accent-100 text-accent-700 ring-1 ring-inset ring-accent-200",
  warning: "bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-200",
  info: "bg-brand-100 text-brand-700 ring-1 ring-inset ring-brand-200",
};

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
