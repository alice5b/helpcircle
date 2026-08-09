import { Link } from "react-router-dom";
import { MapPin, Clock, Users } from "lucide-react";
import { HelpRequest } from "../types";
import { CATEGORY_ICON, timeAgo } from "../utils/helpers";
import { StatusBadge, UrgencyBadge } from "./Badges";

export default function RequestCard({ request }: { request: HelpRequest }) {
  return (
    <Link
      to={`/request/${request._id}`}
      className="group flex flex-col bg-white rounded-xl2 border border-ink-100 shadow-card hover:-translate-y-0.5 hover:shadow-soft transition-all duration-200 p-5"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-400">
          <span className="text-base">{CATEGORY_ICON[request.category]}</span>
          {request.category}
        </span>
        <StatusBadge status={request.status} />
      </div>

      <h3 className="font-display font-semibold text-ink-900 text-lg leading-snug mb-1.5 group-hover:text-teal-700 transition-colors">
        {request.title}
      </h3>
      <p className="text-sm text-ink-400 line-clamp-2 mb-4">{request.description}</p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-400 mb-4">
        <span className="inline-flex items-center gap-1">👤 {request.createdByName}</span>
        <span className="inline-flex items-center gap-1">
          <MapPin size={12} /> {request.community}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock size={12} /> {request.neededBy}
        </span>
      </div>

      <div className="mt-auto flex items-center justify-between">
        <UrgencyBadge urgency={request.urgency} />
        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-600">
          <Users size={13} />
          {request.helpers.length} offered
        </span>
      </div>

      <span className="mt-4 text-center text-sm font-medium rounded-full border border-teal-600 text-teal-700 py-2 group-hover:bg-teal-600 group-hover:text-white transition-colors">
        I Can Help
      </span>
    </Link>
  );
}
