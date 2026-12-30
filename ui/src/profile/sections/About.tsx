import { profile } from "../profileData";
import ContactCards from "./ContactCards";
import Section from "./Section";

export default function About() {
  return (
    <Section id="about" title="About Me">
      <div className="grid gap-10 lg:grid-cols-3">
        <div className="space-y-4 text-gray-700 lg:col-span-2">
          <p className="text-lg font-semibold text-brand-700">{profile.title}</p>
          {profile.summary.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        {profile.highlights.length > 0 && (
          <ul className="space-y-3">
            {profile.highlights.map((h) => (
              <li key={h} className="flex gap-3 rounded-lg bg-gradient-to-r from-brand-50 to-accent-50 p-3 text-sm text-gray-800">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent-500" aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-10">
        <ContactCards />
      </div>
    </Section>
  );
}
