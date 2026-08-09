import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { X, Plus, Pencil, Check } from "lucide-react";
import { api } from "../services/api";
import { AppUser } from "../types";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useToast } from "../hooks/useToast";

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser, refreshUser } = useCurrentUser();
  const { showToast } = useToast();

  const [profile, setProfile] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [skillDraft, setSkillDraft] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const isOwnProfile = currentUser?._id === id;

  async function load() {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.get<{ success: boolean; user: AppUser }>(`/users/${id}`);
      setProfile(data.user);
      setSkills(data.user.skills || []);
    } catch (err: any) {
      showToast(err.message || "Could not load profile.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function addSkill() {
    const s = skillDraft.trim();
    if (s && !skills.includes(s)) setSkills([...skills, s]);
    setSkillDraft("");
  }

  function removeSkill(s: string) {
    setSkills(skills.filter((x) => x !== s));
  }

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    try {
      const data = await api.put<{ success: boolean; user: AppUser }>(`/users/${profile._id}`, {
        ...profile,
        skills,
      });
      setProfile(data.user);
      setEditing(false);
      showToast("Profile updated!");
      refreshUser();
    } catch (err: any) {
      showToast(err.message || "Could not save profile.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="max-w-2xl mx-auto px-4 py-16 text-center text-ink-400">Loading profile…</div>;
  if (!profile) return <div className="max-w-2xl mx-auto px-4 py-16 text-center text-ink-400">Profile not found.</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white border border-ink-100 rounded-xl2 shadow-card p-7">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <span className="w-16 h-16 rounded-full bg-teal-50 text-3xl flex items-center justify-center">{profile.avatarEmoji}</span>
            <div>
              <h1 className="font-display font-bold text-xl text-ink-900">{profile.name}</h1>
              <p className="text-sm text-ink-400">Community: {profile.community}</p>
            </div>
          </div>
          {isOwnProfile && (
            <button
              onClick={() => (editing ? handleSave() : setEditing(true))}
              disabled={saving}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 border border-teal-200 rounded-full px-3.5 py-1.5 hover:bg-teal-50"
            >
              {editing ? <Check size={14} /> : <Pencil size={14} />}
              {editing ? (saving ? "Saving…" : "Save") : "Edit"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-ink-50 rounded-lg py-4 text-center">
            <div className="font-display font-bold text-xl text-teal-600">{profile.helpGiven}</div>
            <div className="text-xs text-ink-400">People Helped</div>
          </div>
          <div className="bg-ink-50 rounded-lg py-4 text-center">
            <div className="font-display font-bold text-xl text-teal-600">{profile.requestsResolved}</div>
            <div className="text-xs text-ink-400">Requests Resolved</div>
          </div>
        </div>

        <h2 className="text-sm font-semibold text-ink-800 mb-2.5">Skills I can help with</h2>
        <div className="flex flex-wrap gap-2 mb-3">
          {skills.length === 0 && !editing && <p className="text-sm text-ink-400">No skills added yet.</p>}
          {skills.map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5 text-sm font-medium bg-teal-50 text-teal-700 px-3 py-1.5 rounded-full">
              {s}
              {editing && (
                <button onClick={() => removeSkill(s)} aria-label={`Remove ${s}`}>
                  <X size={13} />
                </button>
              )}
            </span>
          ))}
        </div>
        {editing && (
          <div className="flex gap-2">
            <input
              value={skillDraft}
              onChange={(e) => setSkillDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              placeholder="Add a skill…"
              className="flex-1 rounded-lg border border-ink-100 px-3 py-2 text-sm"
            />
            <button onClick={addSkill} className="inline-flex items-center gap-1 text-sm font-medium px-3 py-2 rounded-lg border border-ink-100 text-ink-700">
              <Plus size={14} /> Add
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
