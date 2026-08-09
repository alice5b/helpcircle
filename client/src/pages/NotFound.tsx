import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <p className="text-5xl mb-4">🧭</p>
      <h1 className="font-display font-bold text-2xl text-ink-900 mb-2">Page not found</h1>
      <p className="text-ink-400 mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/" className="inline-block px-5 py-2.5 rounded-full bg-teal-600 text-white text-sm font-medium">
        Back to Home
      </Link>
    </div>
  );
}
