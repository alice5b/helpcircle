import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { MapPin, Clock, Users, Sparkles, Star, HandHeart } from "lucide-react";
import { api } from "../services/api";
import { HelpRequest } from "../types";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useToast } from "../hooks/useToast";
import { CATEGORY_ICON, timeAgo } from "../utils/helpers";
import { StatusBadge, UrgencyBadge } from "../components/Badges";
import { EmptyState } from "../components/States";

interface MatchedHelper {
  id: string;
  name: string;
  avatarEmoji: string;
  skills: string[];
  matchedSkills: string[];
  score: number;
}

export default function RequestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loginAsDemo } = useCurrentUser();
  const { showToast } = useToast();

  const [request, setRequest] = useState<HelpRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState<MatchedHelper[]>([]);
  const [offered, setOffered] = useState(false);
  const [busy, setBusy] = useState(false);

  async function load() {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.get<{ success: boolean; request: HelpRequest }>(`/requests/${id}`);
      setRequest(data.request);
      if (user && data.request.helpers.some((h) => h.user === user._id)) setOffered(true);

      // Fetch AI-suggested helpers based on the request's tags/skills.
      try {
        const m = await api.post<{ success: boolean; matches: MatchedHelper[] }>("/ai/match", {
          tags: data.request.tags,
          suggestedSkills: data.request.aiSuggestedSkills,
          community: data.request.community,
        });
        setMatches(m.matches.filter((mm) => mm.id !== data.request.createdBy));
      } catch {
        setMatches([]);
      }
    } catch (err: any) {
      showToast(err.message || "Could not load this request.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleOfferHelp() {
    if (!request) return;
    setBusy(true);
    try {
      let activeUser = user;
      let userId = user?._id;
      let name = user?.name;
      if (!activeUser) {
        await loginAsDemo();
        userId = localStorage.getItem("helpcircle_user_id") || undefined;
        const fresh = userId ? await api.get<{ success: boolean; user: { name: string } }>(`/users/${userId}`) : null;
        name = fresh?.user.name;
      }
      if (!userId || !name) throw new Error("Please log in to offer help.");

      const data = await api.post<{ success: boolean; request: HelpRequest }>(`/requests/${request._id}/help`, {
        userId,
        name,
      });
      setRequest(data.request);
      setOffered(true);
      showToast("You've offered to help! The requester will be able to accept your offer.");
    } catch (err: any) {
      showToast(err.message || "Could not offer help.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleAccept(helperId: string) {
    if (!request) return;
    setBusy(true);
    try {
      const data = await api.put<{ success: boolean; request: HelpRequest }>(`/requests/${request._id}/accept`, {
        userId: helperId,
      });
      setRequest(data.request);
      showToast("Helper accepted!");
    } catch (err: any) {
      showToast(err.message || "Could not accept helper.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleResolve() {
    if (!request) return;
    setBusy(true);
    try {
      const data = await api.put<{ success: boolean; request: HelpRequest }>(`/requests/${request._id}/resolve`, {});
      setRequest(data.request);
      showToast("Marked as resolved. Thanks for closing the loop! ✅");
    } catch (err: any) {
      showToast(err.message || "Could not resolve request.", "error");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-ink-400">Loading request…</div>;
  }

  if (!request) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <EmptyState title="Request not found" description="This request may have been removed." />
      </div>
    );
  }

  const isOwner = user?._id === request.createdBy;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <button onClick={() => navigate(-1)} className="text-sm text-ink-400 hover:text-teal-700 mb-5">
        ← Back
      </button>

      <div className="bg-white border border-ink-100 rounded-xl2 shadow-card p-6 sm:p-8">
        <div className="flex items-center justify-between mb-4">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-400">
            <span className="text-lg">{CATEGORY_ICON[request.category]}</span> {request.category}
          </span>
          <StatusBadge status={request.status} />
        </div>

        <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-900 mb-3">{request.title}</h1>
        <p className="text-ink-600 leading-relaxed mb-6">{request.description}</p>

        {request.imageUrl && (
          <img src={request.imageUrl} alt="" className="rounded-lg mb-6 max-h-72 w-full object-cover" />
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          {request.tags.map((t) => (
            <span key={t} className="text-xs font-medium bg-ink-50 text-ink-600 px-2.5 py-1 rounded-full">
              #{t}
            </span>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-sm text-ink-600 mb-6">
          <div className="flex items-center gap-2"><Link to={`/profile/${request.createdBy}`} className="hover:text-teal-700">👤 {request.createdByName}</Link></div>
          <div className="flex items-center gap-2"><MapPin size={14} className="text-ink-400" /> {request.community}</div>
          <div className="flex items-center gap-2"><Clock size={14} className="text-ink-400" /> Needed: {request.neededBy}</div>
          <div className="flex items-center gap-2"><Users size={14} className="text-ink-400" /> {request.helpers.length} people offered</div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <UrgencyBadge urgency={request.urgency} />
          <span className="text-xs text-ink-400">Posted {timeAgo(request.createdAt)}</span>
        </div>

        {!isOwner && request.status !== "RESOLVED" && (
          <button
            onClick={handleOfferHelp}
            disabled={busy || offered}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 text-white font-medium py-3 disabled:opacity-60"
          >
            <HandHeart size={17} /> {offered ? "You've offered to help ✓" : "🙋 I Can Help"}
          </button>
        )}

        {request.status === "RESOLVED" && (
          <div className="text-center text-sm font-medium text-emerald-700 bg-emerald-50 rounded-full py-3">
            ✅ This request has been resolved. Thanks to everyone who helped!
          </div>
        )}
      </div>

      {/* Helpers list (visible to owner to accept) */}
      {request.helpers.length > 0 && (
        <div className="bg-white border border-ink-100 rounded-xl2 shadow-card p-6 mt-6">
          <h2 className="font-display font-semibold text-lg text-ink-900 mb-4">People who offered to help</h2>
          <div className="flex flex-col gap-3">
            {request.helpers.map((h) => (
              <div key={h.user} className="flex items-center justify-between bg-ink-50 rounded-lg px-4 py-3">
                <span className="text-sm font-medium text-ink-800">
                  {h.name} {h.accepted && <span className="text-purple-600 text-xs font-semibold ml-1">Accepted</span>}
                </span>
                {isOwner && !h.accepted && request.status !== "RESOLVED" && (
                  <button
                    onClick={() => handleAccept(h.user)}
                    disabled={busy}
                    className="text-xs font-medium px-3 py-1.5 rounded-full bg-teal-600 text-white disabled:opacity-60"
                  >
                    Accept
                  </button>
                )}
              </div>
            ))}
          </div>
          {isOwner && request.status === "ACCEPTED" && (
            <button
              onClick={handleResolve}
              disabled={busy}
              className="mt-5 w-full rounded-full border border-emerald-500 text-emerald-700 font-medium py-2.5 hover:bg-emerald-50 disabled:opacity-60"
            >
              Mark as Resolved
            </button>
          )}
        </div>
      )}

      {/* AI suggested helpers */}
      {matches.length > 0 && (
        <div className="bg-white border border-ink-100 rounded-xl2 shadow-card p-6 mt-6">
          <h2 className="font-display font-semibold text-lg text-ink-900 mb-1 inline-flex items-center gap-1.5">
            <Sparkles size={17} className="text-amber-500" /> Suggested Helpers
          </h2>
          <p className="text-xs text-ink-400 mb-4">People who may be able to help, based on skills — not a judgment of trust or safety.</p>
          <div className="grid sm:grid-cols-2 gap-3">
            {matches.map((m) => (
              <Link
                key={m.id}
                to={`/profile/${m.id}`}
                className="flex items-center gap-3 bg-ink-50 rounded-lg px-4 py-3 hover:bg-teal-50 transition-colors"
              >
                <span className="text-xl">{m.avatarEmoji}</span>
                <div>
                  <p className="text-sm font-medium text-ink-800">{m.name}</p>
                  <p className="text-xs text-ink-400">{m.matchedSkills.slice(0, 2).join(", ") || m.skills[0]}</p>
                </div>
                <span className="ml-auto inline-flex items-center gap-0.5 text-xs text-amber-600 font-medium">
                  <Star size={11} fill="currentColor" /> 4.{5 + (m.score % 4)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
