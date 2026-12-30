import { profile } from "../profileData";

export default function Hero() {
  const initials = profile.name
    .split(" ")
    .map((p) => p[0])
    .join("");
  return (
    <section id="top" className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-accent-600 text-white">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent-400/30 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-brand-400/30 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-8 px-4 py-20 md:flex-row md:items-center md:py-28">
        <div
          className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-white/15 text-4xl font-bold ring-4 ring-white/30"
          aria-hidden="true"
        >
          {initials}
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent-200">Hello, I'm</p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">{profile.name}</h1>
          <p className="mt-2 text-xl font-medium text-brand-100 sm:text-2xl">{profile.title}</p>
          <p className="mt-4 max-w-2xl text-white/85">{profile.tagline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={profile.resumeUrl}
              download
              className="rounded-full bg-white px-5 py-2.5 font-semibold text-brand-700 shadow-lg hover:bg-brand-50"
            >
              Download resume
            </a>
            <a href="#contact" className="rounded-full border border-white/60 px-5 py-2.5 font-semibold text-white hover:bg-white/10">
              Contact me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
