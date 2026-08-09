import { ReactNode } from "react";
import { Inbox } from "lucide-react";

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-white rounded-xl2 border border-dashed border-ink-100">
      <div className="w-14 h-14 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
        {icon || <Inbox size={24} />}
      </div>
      <h3 className="font-display font-semibold text-ink-900 mb-1.5">{title}</h3>
      <p className="text-sm text-ink-400 max-w-sm mb-5">{description}</p>
      {action}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-xl2 border border-ink-100 p-5 animate-pulse">
      <div className="flex justify-between mb-4">
        <div className="h-3 w-24 bg-ink-100 rounded" />
        <div className="h-5 w-20 bg-ink-100 rounded-full" />
      </div>
      <div className="h-5 w-3/4 bg-ink-100 rounded mb-2" />
      <div className="h-3 w-full bg-ink-100 rounded mb-1.5" />
      <div className="h-3 w-2/3 bg-ink-100 rounded mb-4" />
      <div className="h-8 w-full bg-ink-100 rounded-full" />
    </div>
  );
}

export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
