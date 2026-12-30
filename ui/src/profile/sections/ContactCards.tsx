import { profile } from "../profileData";

/** Email and phone cards, used by About and Contact. */
export default function ContactCards() {
  const cards = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { label: "Phone", value: profile.phone, href: `tel:${profile.phone}` },
  ].filter((c) => c.value);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cards.map((c) => (
        <a
          key={c.label}
          href={c.href}
          className="group rounded-xl border border-brand-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">{c.label}</p>
          <p className="mt-1 break-all text-lg font-medium text-gray-900 group-hover:text-brand-700">{c.value}</p>
        </a>
      ))}
    </div>
  );
}
