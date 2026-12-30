import { profile } from "../profileData";
import Section from "./Section";

function CardList({ heading, items, badge }: { heading: string; items: string[]; badge: string }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900">{heading}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-brand-100">
            <span className="rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 px-2 py-1 text-xs font-bold text-white">{badge}</span>
            <span className="text-gray-800">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Education() {
  if (profile.certifications.length === 0 && profile.education.length === 0) return null;
  return (
    <Section id="education" title="Education & Certifications" tinted>
      <div className="grid gap-10 md:grid-cols-2">
        <CardList heading="Certifications" items={profile.certifications} badge="CERT" />
        <CardList heading="Education" items={profile.education} badge="EDU" />
      </div>
    </Section>
  );
}
