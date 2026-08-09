import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PlusCircle, Sparkles, HandHeart } from "lucide-react";
import { api } from "../services/api";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { DashboardStats, HelpRequest } from "../types";
import { StatusBadge } from "../components/Badges";
import { EmptyState, GridSkeleton } from "../components/States";
import { CATEGORY_ICON } from "../utils/helpers";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { user, loading: userLoading, loginAsDemo } = useCurrentUser();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [myRequests, setMyRequests] = useState<HelpRequest[]>([]);
  const [helping, setHelping] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!user) return;
    setLoading(true);
    try {
      const data = await api.get<{
        success: boolean;
        stats: DashboardStats;
        myRequests: HelpRequest[];
        helping: HelpRequest[];
      }>(`/users/${user._id}/dashboard`);
      setStats(data.stats);
      setMyRequests(data.myRequests);
      setHelping(data.helping);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!userLoading && !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <EmptyState
          icon={<Sparkles size={22} />}
          title="You're not signed in"
          description="Log in or try the demo to see your personal dashboard, requests, and community impact."
          action={
            <div className="flex gap-2">
              <button onClick={() => navigate("/auth")} className="px-5 py-2.5 rounded-full bg-teal-600 text-white text-sm font-medium">
                Log In
              </button>
              <button
                onClick={async () => { await loginAsDemo(); }}
                className="px-5 py-2.5 rounded-full border border-amber-300 text-amber-700 text-sm font-medium"
              >
                Try Demo
              </button>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-900">
            {greeting()}, {user?.name} {user?.avatarEmoji || "👋"}
          </h1>
          <p className="text-sm text-ink-400 mt-1">Here's your HelpCircle activity.</p>
        </div>
        <button
          onClick={() => navigate("/create-request")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-teal-600 text-white text-sm font-medium"
        >
          <PlusCircle size={16} /> New Request
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Requests Posted", value: stats?.requestsPosted ?? "—" },
          { label: "Requests Resolved", value: stats?.requestsResolved ?? "—" },
          { label: "Help Given", value: stats?.helpGiven ?? "—" },
          { label: "Community Impact", value: stats ? `⭐ ${stats.communityImpact}` : "—" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-ink-100 rounded-xl2 shadow-card p-5 text-center">
            <div className="font-display font-extrabold text-2xl text-teal-600 mb-1">{s.value}</div>
            <div className="text-xs text-ink-400">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <section>
          <h2 className="font-display font-semibold text-lg text-ink-900 mb-4">My Requests</h2>
          {loading ? (
            <GridSkeleton count={2} />
          ) : myRequests.length === 0 ? (
            <EmptyState title="No requests yet" description="Post your first request and the community will see it right away." />
          ) : (
            <div className="flex flex-col gap-3">
              {myRequests.map((r) => (
                <Link key={r._id} to={`/request/${r._id}`} className="flex items-center justify-between bg-white border border-ink-100 rounded-xl2 px-4 py-3.5 hover:border-teal-300 transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span>{CATEGORY_ICON[r.category]}</span>
                    <span className="text-sm font-medium text-ink-800 truncate">{r.title}</span>
                  </div>
                  <StatusBadge status={r.status} />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="font-display font-semibold text-lg text-ink-900 mb-4 inline-flex items-center gap-1.5">
            <HandHeart size={18} className="text-teal-600" /> Help I've Offered
          </h2>
          {loading ? (
            <GridSkeleton count={2} />
          ) : helping.length === 0 ? (
            <EmptyState title="No offers yet" description="Browse the community feed to find someone you can help." />
          ) : (
            <div className="flex flex-col gap-3">
              {helping.map((r) => (
                <Link key={r._id} to={`/request/${r._id}`} className="flex items-center justify-between bg-white border border-ink-100 rounded-xl2 px-4 py-3.5 hover:border-teal-300 transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span>{CATEGORY_ICON[r.category]}</span>
                    <span className="text-sm font-medium text-ink-800 truncate">{r.title}</span>
                  </div>
                  <StatusBadge status={r.status} />
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
