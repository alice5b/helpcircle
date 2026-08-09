import { Category, RequestStatus, Urgency } from "../types";

export const CATEGORY_ICON: Record<Category, string> = {
  "Study & Learning": "📚",
  Technology: "💻",
  Household: "🏠",
  Accessibility: "♿",
  "Borrow / Give Away": "🎁",
  Errands: "🏃",
  Other: "✨",
};

export const CATEGORIES: Category[] = [
  "Study & Learning",
  "Technology",
  "Household",
  "Accessibility",
  "Borrow / Give Away",
  "Errands",
  "Other",
];

export const NEEDED_BY_OPTIONS = ["Today", "Tomorrow", "This Week", "Flexible"] as const;

export const URGENCY_STYLES: Record<Urgency, { label: string; classes: string; dot: string }> = {
  high: { label: "High priority", classes: "bg-red-50 text-red-700 border-red-200", dot: "🔴" },
  medium: { label: "Medium priority", classes: "bg-amber-50 text-amber-700 border-amber-200", dot: "🟡" },
  low: { label: "Low priority", classes: "bg-teal-50 text-teal-700 border-teal-200", dot: "🟢" },
};

export const STATUS_STYLES: Record<RequestStatus, { label: string; classes: string; icon: string }> = {
  OPEN: { label: "Open", classes: "bg-teal-50 text-teal-700 border-teal-200", icon: "🟢" },
  HELP_OFFERED: { label: "Helper Found", classes: "bg-blue-50 text-blue-700 border-blue-200", icon: "🔵" },
  ACCEPTED: { label: "Accepted", classes: "bg-purple-50 text-purple-700 border-purple-200", icon: "🟣" },
  RESOLVED: { label: "Resolved", classes: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: "✅" },
};

export function timeAgo(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
