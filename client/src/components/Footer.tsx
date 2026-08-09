import { HandHeart } from "lucide-react";

export default function Footer() {
  return (
    <footer id="about" className="border-t border-ink-100 bg-white mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center">
              <HandHeart size={16} />
            </span>
            <span className="font-display font-bold text-ink-900">HelpCircle</span>
          </div>
          <p className="text-sm text-ink-400 max-w-xs">
            Small help. Real impact. A community platform for everyday help, skill sharing, and giving back.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-800 mb-3">About</h4>
          <p className="text-sm text-ink-400 max-w-sm">
            Many community problems are too small for professional services but too important to ignore.
            HelpCircle creates a simple bridge between people who need small amounts of help and people
            willing to provide it.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-800 mb-3">Built for</h4>
          <p className="text-sm text-ink-400">Hack Devengers 1.0 — one-day open innovation hackathon.</p>
        </div>
      </div>
      <div className="border-t border-ink-100 py-4 text-center text-xs text-ink-400">
        © {new Date().getFullYear()} HelpCircle. Made with care for the community.
      </div>
    </footer>
  );
}
