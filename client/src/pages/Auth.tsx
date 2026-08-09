import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, UserPlus, Sparkles } from "lucide-react";
import { api } from "../services/api";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useToast } from "../hooks/useToast";
import { AppUser } from "../types";

export default function Auth() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", community: "KIET Campus" });
  const [loading, setLoading] = useState(false);
  const { setUserFromAuth, loginAsDemo } = useCurrentUser();
  const { showToast } = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const body = mode === "login" ? { email: form.email, password: form.password } : form;
      const data = await api.post<{ success: boolean; user: AppUser; token: string }>(path, body);
      setUserFromAuth(data.user, data.token);
      showToast(mode === "login" ? "Welcome back!" : "Account created — welcome to HelpCircle!");
      navigate("/dashboard");
    } catch (err: any) {
      showToast(err.message || "Something went wrong.", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo() {
    try {
      await loginAsDemo();
      showToast("Demo mode ready — welcome, Alice! 👋");
      navigate("/dashboard");
    } catch {
      showToast("Couldn't load demo data. Make sure the server is seeded.", "error");
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-16">
      <div className="bg-white border border-ink-100 rounded-xl2 shadow-card p-7">
        <h1 className="font-display font-bold text-2xl text-ink-900 mb-1">
          {mode === "login" ? "Welcome back" : "Join HelpCircle"}
        </h1>
        <p className="text-sm text-ink-400 mb-6">
          {mode === "login" ? "Log in to post requests and offer help." : "Create an account to get started."}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === "register" && (
            <div>
              <label className="text-sm font-medium text-ink-800">Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-ink-100 px-3 py-2.5 text-sm focus:border-teal-400"
                placeholder="Your name"
              />
            </div>
          )}
          <div>
            <label className="text-sm font-medium text-ink-800">Email</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-lg border border-ink-100 px-3 py-2.5 text-sm focus:border-teal-400"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-ink-800">Password</label>
            <input
              required
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1 w-full rounded-lg border border-ink-100 px-3 py-2.5 text-sm focus:border-teal-400"
              placeholder="••••••••"
            />
          </div>
          {mode === "register" && (
            <div>
              <label className="text-sm font-medium text-ink-800">Community</label>
              <input
                value={form.community}
                onChange={(e) => setForm({ ...form, community: e.target.value })}
                className="mt-1 w-full rounded-lg border border-ink-100 px-3 py-2.5 text-sm focus:border-teal-400"
                placeholder="e.g. KIET Campus"
              />
            </div>
          )}

          <button
            disabled={loading}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 text-white font-medium py-2.5 disabled:opacity-60"
          >
            {mode === "login" ? <LogIn size={16} /> : <UserPlus size={16} />}
            {loading ? "Please wait…" : mode === "login" ? "Log In" : "Create Account"}
          </button>
        </form>

        <button
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="mt-4 text-sm text-teal-700 font-medium block mx-auto"
        >
          {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
        </button>

        <div className="mt-6 pt-6 border-t border-ink-100 text-center">
          <button
            onClick={handleDemo}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-600 hover:text-amber-700"
          >
            <Sparkles size={14} /> Or just try the demo instantly
          </button>
        </div>
      </div>
    </div>
  );
}
