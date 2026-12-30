import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { profile } from "./profileData";

const sections = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

export default function PublicHeader() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);

  const authButton = loading ? null : user ? (
    <Link to="/documents" className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow hover:bg-brand-50">
      Dashboard
    </Link>
  ) : (
    <Link to="/login" className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow hover:bg-brand-50">
      Login
    </Link>
  );

  return (
    <header className="sticky top-0 z-20 bg-gradient-to-r from-brand-700 to-accent-700 text-white shadow-md">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <a href="#top" className="text-lg font-bold tracking-tight">
          {profile.name}
        </a>
        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Sections">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded px-3 py-1.5 text-sm text-white/90 hover:bg-white/15 hover:text-white">
              {s.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-2">
          {authButton}
          <button
            type="button"
            className="rounded p-2 hover:bg-white/15 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-sections"
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-sections" className="border-t border-white/20 px-4 pb-3 md:hidden" aria-label="Sections">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} onClick={() => setOpen(false)} className="block rounded px-2 py-2 text-white/90 hover:bg-white/15">
              {s.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
