import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, HandHeart, PlusCircle } from "lucide-react";
import { useCurrentUser } from "../hooks/useCurrentUser";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/#how-it-works", label: "How It Works" },
  { to: "/community", label: "Community" },
  { to: "/#about", label: "About" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useCurrentUser();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-ink-50/90 backdrop-blur border-b border-ink-100">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center">
            <HandHeart className="w-4.5 h-4.5" size={18} />
          </span>
          <span className="font-display font-bold text-lg text-ink-900">HelpCircle</span>
        </Link>

        <div className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.to}
              className="text-sm font-medium text-ink-600 hover:text-teal-700 transition-colors"
            >
              {l.label}
            </a>
          ))}
          {user && (
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${isActive ? "text-teal-700" : "text-ink-600 hover:text-teal-700"}`
              }
            >
              Dashboard
            </NavLink>
          )}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => navigate("/community")}
            className="text-sm font-medium px-4 py-2 rounded-full border border-teal-600 text-teal-700 hover:bg-teal-50 transition-colors"
          >
            I Need Help
          </button>
          <button
            onClick={() => navigate("/community")}
            className="text-sm font-medium px-4 py-2 rounded-full bg-teal-600 text-white hover:bg-teal-700 transition-colors inline-flex items-center gap-1.5"
          >
            <PlusCircle size={16} /> I Can Help
          </button>
        </div>

        <button
          className="md:hidden p-2 text-ink-800"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-ink-100 bg-white px-4 py-4 flex flex-col gap-4">
          {NAV_LINKS.map((l) => (
            <a key={l.label} href={l.to} onClick={() => setOpen(false)} className="text-sm font-medium text-ink-700">
              {l.label}
            </a>
          ))}
          {user && (
            <Link to="/dashboard" onClick={() => setOpen(false)} className="text-sm font-medium text-ink-700">
              Dashboard
            </Link>
          )}
          <div className="flex flex-col gap-2 pt-2">
            <button
              onClick={() => { setOpen(false); navigate("/community"); }}
              className="w-full text-sm font-medium px-4 py-2.5 rounded-full border border-teal-600 text-teal-700"
            >
              I Need Help
            </button>
            <button
              onClick={() => { setOpen(false); navigate("/community"); }}
              className="w-full text-sm font-medium px-4 py-2.5 rounded-full bg-teal-600 text-white"
            >
              I Can Help
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
