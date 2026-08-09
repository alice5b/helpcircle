import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ImagePlus, CheckCircle2, Loader2 } from "lucide-react";
import { api } from "../services/api";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useToast } from "../hooks/useToast";
import { CATEGORIES, NEEDED_BY_OPTIONS } from "../utils/helpers";
import { Category, HelpRequest } from "../types";

export default function CreateRequest() {
  const { user, loginAsDemo } = useCurrentUser();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [description, setDescription] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [neededBy, setNeededBy] = useState<(typeof NEEDED_BY_OPTIONS)[number]>("Flexible");
  const [community, setCommunity] = useState(user?.community || "KIET Campus");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [improving, setImproving] = useState(false);
  const [improvedSuggestion, setImprovedSuggestion] = useState<string>("");
  const [created, setCreated] = useState<HelpRequest | null>(null);

  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleImprove() {
    if (!description.trim()) {
      showToast("Write a short description first.", "info");
      return;
    }
    setImproving(true);
    try {
      const data = await api.post<{ success: boolean; improved: string }>("/ai/improve-request", { description });
      setImprovedSuggestion(data.improved);
    } catch {
      showToast("Couldn't fetch a suggestion right now — you can still post as-is.", "info");
    } finally {
      setImproving(false);
    }
  }

  async function ensureUser() {
    if (user) return user;
    await loginAsDemo();
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!description.trim()) {
      showToast("Please describe what you need help with.", "error");
      return;
    }

    setSubmitting(true);
    try {
      let activeName = user?.name;
      if (!user) {
        await loginAsDemo();
        const id = localStorage.getItem("helpcircle_user_id");
        if (!id) throw new Error("Please log in or try the demo to post a request.");
        const fresh = await api.get<{ success: boolean; user: { name: string } }>(`/users/${id}`);
        activeName = fresh.user.name;
      }

      const payload = {
        title,
        description,
        category: category || undefined,
        neededBy,
        community,
        imageUrl: imagePreview,
        createdBy: localStorage.getItem("helpcircle_user_id"),
        createdByName: activeName || "Demo User",
      };

      const data = await api.post<{ success: boolean; request: HelpRequest }>("/requests", payload);
      setCreated(data.request);
      showToast("Request posted successfully! 🎉");
    } catch (err: any) {
      showToast(err.message || "Could not post your request.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={30} />
        </div>
        <h1 className="font-display font-bold text-2xl text-ink-900 mb-2">🎉 Request Posted!</h1>
        <p className="text-ink-400 mb-8">Your request is now visible to the HelpCircle community.</p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => navigate(`/request/${created._id}`)}
            className="px-5 py-2.5 rounded-full bg-teal-600 text-white text-sm font-medium"
          >
            View My Request
          </button>
          <button
            onClick={() => navigate("/community")}
            className="px-5 py-2.5 rounded-full border border-ink-100 text-sm font-medium text-ink-700"
          >
            Back to Feed
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-900 mb-1">Post a Request</h1>
      <p className="text-ink-400 mb-8">Tell the community what you need — our AI will help sort and tag it.</p>

      <form onSubmit={handleSubmit} className="bg-white border border-ink-100 rounded-xl2 shadow-card p-6 flex flex-col gap-6">
        <div>
          <label className="text-sm font-semibold text-ink-800">Short title (optional)</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Need help with Python recursion"
            className="mt-1.5 w-full rounded-lg border border-ink-100 px-3.5 py-2.5 text-sm focus:border-teal-400"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-ink-800">What do you need help with?</label>
          <textarea
            required
            value={description}
            onChange={(e) => { setDescription(e.target.value); setImprovedSuggestion(""); }}
            rows={4}
            placeholder="Tell the community what you need..."
            className="mt-1.5 w-full rounded-lg border border-ink-100 px-3.5 py-2.5 text-sm focus:border-teal-400 resize-none"
          />
          <button
            type="button"
            onClick={handleImprove}
            disabled={improving}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 hover:text-amber-700 disabled:opacity-60"
          >
            {improving ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            Make my request clearer ✨
          </button>

          {improvedSuggestion && (
            <div className="mt-3 bg-amber-50 border border-amber-100 rounded-lg p-3.5 text-sm text-ink-800">
              <p className="font-medium text-amber-700 mb-1">Suggested version</p>
              <p className="mb-2.5">{improvedSuggestion}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setDescription(improvedSuggestion); setImprovedSuggestion(""); }}
                  className="text-xs font-medium px-3 py-1.5 rounded-full bg-amber-500 text-white"
                >
                  Use this
                </button>
                <button
                  type="button"
                  onClick={() => setImprovedSuggestion("")}
                  className="text-xs font-medium px-3 py-1.5 rounded-full border border-amber-200 text-amber-700"
                >
                  Keep mine
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-ink-800">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="mt-1.5 w-full rounded-lg border border-ink-100 px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="">Let AI decide</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold text-ink-800">When do you need help?</label>
            <select
              value={neededBy}
              onChange={(e) => setNeededBy(e.target.value as any)}
              className="mt-1.5 w-full rounded-lg border border-ink-100 px-3.5 py-2.5 text-sm bg-white"
            >
              {NEEDED_BY_OPTIONS.map((n) => <option key={n}>{n}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-ink-800">Location / Community</label>
          <input
            value={community}
            onChange={(e) => setCommunity(e.target.value)}
            placeholder="e.g. KIET Campus"
            className="mt-1.5 w-full rounded-lg border border-ink-100 px-3.5 py-2.5 text-sm focus:border-teal-400"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-ink-800">Optional image</label>
          <label className="mt-1.5 flex items-center gap-3 border border-dashed border-ink-100 rounded-lg px-3.5 py-3 cursor-pointer hover:border-teal-300">
            <ImagePlus size={18} className="text-ink-400" />
            <span className="text-sm text-ink-400">{imagePreview ? "Image attached ✓" : "Click to attach an image"}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
          </label>
          {imagePreview && (
            <img src={imagePreview} alt="Preview" className="mt-3 rounded-lg max-h-40 object-cover" />
          )}
        </div>

        <button
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 text-white font-medium py-3 disabled:opacity-60"
        >
          {submitting && <Loader2 size={16} className="animate-spin" />}
          {submitting ? "Posting…" : "Post Request"}
        </button>
        {!user && (
          <p className="text-xs text-ink-400 text-center -mt-3">
            You'll post as a demo user unless you <a href="/auth" className="text-teal-700 font-medium">log in</a> first.
          </p>
        )}
      </form>
    </div>
  );
}
