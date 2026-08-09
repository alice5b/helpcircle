import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, SlidersHorizontal, PlusCircle } from "lucide-react";
import { api } from "../services/api";
import { HelpRequest } from "../types";
import RequestCard from "../components/RequestCard";
import { GridSkeleton } from "../components/States";
import { EmptyState } from "../components/States";
import { CATEGORIES } from "../utils/helpers";
import { useToast } from "../hooks/useToast";

const STATUS_OPTIONS = ["All", "OPEN", "HELP_OFFERED", "ACCEPTED", "RESOLVED"];

export default function Community() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState<"newest" | "urgency">("newest");
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (category !== "All") params.set("category", category);
      if (status !== "All") params.set("status", status);
      if (sort === "urgency") params.set("sort", "urgency");
      const data = await api.get<{ success: boolean; requests: HelpRequest[] }>(`/requests?${params.toString()}`);
      setRequests(data.requests);
    } catch (err: any) {
      showToast(err.message || "Could not load requests.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 250); // small debounce for search typing
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, status, sort]);

  const openCount = useMemo(() => requests.filter((r) => r.status !== "RESOLVED").length, [requests]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-900">Community Feed</h1>
          <p className="text-sm text-ink-400 mt-1">{loading ? "Loading requests…" : `${openCount} open requests near you`}</p>
        </div>
        <button
          onClick={() => navigate("/create-request")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 transition-colors"
        >
          <PlusCircle size={16} /> Post a Request
        </button>
      </div>

      <div className="bg-white border border-ink-100 rounded-xl2 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search requests…"
              className="w-full rounded-full border border-ink-100 pl-9 pr-4 py-2.5 text-sm focus:border-teal-400"
            />
          </div>
          <button
            onClick={() => setShowFilters((s) => !s)}
            className="sm:hidden inline-flex items-center justify-center gap-2 rounded-full border border-ink-100 px-4 py-2.5 text-sm font-medium text-ink-700"
          >
            <SlidersHorizontal size={15} /> Filters
          </button>
          <div className="hidden sm:flex gap-2">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-full border border-ink-100 px-3 py-2.5 text-sm text-ink-700 bg-white">
              <option>All</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-full border border-ink-100 px-3 py-2.5 text-sm text-ink-700 bg-white">
              {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="rounded-full border border-ink-100 px-3 py-2.5 text-sm text-ink-700 bg-white">
              <option value="newest">Newest</option>
              <option value="urgency">Most Urgent</option>
            </select>
          </div>
        </div>

        {showFilters && (
          <div className="sm:hidden flex flex-col gap-2 mt-3">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-full border border-ink-100 px-3 py-2.5 text-sm bg-white">
              <option>All</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-full border border-ink-100 px-3 py-2.5 text-sm bg-white">
              {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="rounded-full border border-ink-100 px-3 py-2.5 text-sm bg-white">
              <option value="newest">Newest</option>
              <option value="urgency">Most Urgent</option>
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <GridSkeleton />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No requests found"
          description="Try adjusting your filters, or be the first to post a request in this community."
          action={
            <button
              onClick={() => navigate("/create-request")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-teal-600 text-white text-sm font-medium"
            >
              <PlusCircle size={16} /> Post a Request
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {requests.map((r) => (
            <RequestCard key={r._id} request={r} />
          ))}
        </div>
      )}
    </div>
  );
}
