import { RequestStatus, Urgency } from "../types";
import { STATUS_STYLES, URGENCY_STYLES } from "../utils/helpers";

export function StatusBadge({ status }: { status: RequestStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${s.classes}`}>
      <span>{s.icon}</span>
      {s.label}
    </span>
  );
}

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  const s = URGENCY_STYLES[urgency];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${s.classes}`}>
      <span>{s.dot}</span>
      {s.label}
    </span>
  );
}
