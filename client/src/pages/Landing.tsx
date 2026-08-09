import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, MessageCircle, HandHeart, PartyPopper, ArrowRight } from "lucide-react";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useToast } from "../hooks/useToast";
import { StatusBadge, UrgencyBadge } from "../components/Badges";

const STEPS = [
  { n: "01", title: "Ask", desc: "Tell the community what you need — big or small.", icon: <MessageCircle size={20} /> },
  { n: "02", title: "Connect", desc: "Someone nearby who can help responds to you.", icon: <HandHeart size={20} /> },
  { n: "03", title: "Help", desc: "Connect directly and solve the small problem together.", icon: <Sparkles size={20} /> },
  { n: "04", title: "Give Back", desc: "Mark it resolved and help build a stronger community.", icon: <PartyPopper size={20} /> },
];

const STATS = [
  { value: "1,240+", label: "Requests Posted" },
  { value: "890+", label: "People Helped" },
  { value: "320+", label: "Active Helpers" },
  { value: "76%", label: "Requests Resolved" },
];

export default function Landing() {
  const navigate = useNavigate();
  const { loginAsDemo } = useCurrentUser();
  const { showToast } = useToast();

  async function handleTryDemo() {
    try {
      await loginAsDemo();
      showToast("Demo mode ready — welcome, Alice! 👋");
      navigate("/community");
    } catch {
      showToast("Couldn't load demo data. Make sure the server is seeded (npm run seed).", "error");
    }
  }

  return (
    <div>
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-100 px-3 py-1 rounded-full mb-5">
            <Sparkles size={12} /> A community help platform
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-ink-900 leading-[1.08] mb-5">
            Small help.
            <br />
            <span className="text-teal-600">Real impact.</span>
          </h1>
          <p className="text-lg text-ink-400 max-w-md mb-8">
            HelpCircle connects people who need a little help with people who are willing to give it —
            no task too small to ask for.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate("/create-request")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-teal-600 text-white font-medium hover:bg-teal-700 transition-colors"
            >
              I Need Help <ArrowRight size={16} />
            </button>
            <button
              onClick={() => navigate("/community")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-ink-100 bg-white text-ink-800 font-medium hover:border-teal-300 transition-colors"
            >
              I Can Help
            </button>
          </div>
          <button
            onClick={handleTryDemo}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-amber-600 hover:text-amber-700"
          >
            ✨ Try Demo — explore instantly, no signup
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="relative"
        >
          <div className="absolute -top-6 -right-6 w-28 h-28 bg-amber-200/50 rounded-full blur-2xl" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-teal-200/50 rounded-full blur-2xl" />
          <div className="relative bg-white rounded-xl2 border border-ink-100 shadow-soft p-6 max-w-sm mx-auto">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-ink-400">📚 Study & Learning</span>
              <StatusBadge status="HELP_OFFERED" />
            </div>
            <h3 className="font-display font-semibold text-ink-900 text-lg mb-1.5">Need help with Python</h3>
            <p className="text-sm text-ink-400 mb-4">
              "I have an exam tomorrow and I'm stuck on recursion."
            </p>
            <div className="flex items-center justify-between mb-4">
              <UrgencyBadge urgency="medium" />
              <span className="text-xs text-ink-400 font-medium">2 people can help</span>
            </div>
            <button className="w-full text-sm font-medium rounded-full bg-teal-600 text-white py-2.5">
              I Can Help
            </button>
          </div>
        </motion.div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-white border-y border-ink-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="text-center max-w-lg mx-auto mb-12">
            <h2 className="font-display font-bold text-3xl text-ink-900 mb-3">How It Works</h2>
            <p className="text-ink-400">Four simple steps take a request from "I need help" to "resolved."</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s) => (
              <div key={s.n} className="relative bg-ink-50 rounded-xl2 border border-ink-100 p-6">
                <span className="text-3xl font-display font-extrabold text-teal-100 leading-none">{s.n}</span>
                <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center -mt-5 mb-3 shadow-soft">
                  {s.icon}
                </div>
                <h3 className="font-display font-semibold text-ink-900 mb-1.5">{s.title}</h3>
                <p className="text-sm text-ink-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community impact */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center max-w-lg mx-auto mb-12">
          <h2 className="font-display font-bold text-3xl text-ink-900 mb-3">Community Impact</h2>
          <p className="text-ink-400">Demo numbers from communities already using HelpCircle-style circles.</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {STATS.map((s) => (
            <div key={s.label} className="text-center bg-white rounded-xl2 border border-ink-100 shadow-card py-8 px-4">
              <div className="font-display font-extrabold text-3xl sm:text-4xl text-teal-600 mb-1">{s.value}</div>
              <div className="text-sm text-ink-400">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="bg-teal-600 rounded-xl2 px-8 py-12 text-center relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-teal-500/40 rounded-full blur-2xl" />
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mb-3 relative">
            Got 15 minutes to spare?
          </h2>
          <p className="text-teal-50 max-w-md mx-auto mb-6 relative">
            Someone nearby probably needs exactly the small thing you're good at.
          </p>
          <button
            onClick={() => navigate("/community")}
            className="relative inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-teal-700 font-medium hover:bg-amber-50 transition-colors"
          >
            Browse Requests <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
