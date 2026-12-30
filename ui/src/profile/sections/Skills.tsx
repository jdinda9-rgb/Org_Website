import { profile } from "../profileData";
import Section from "./Section";

// Rotating tag colors keep the section colorful while staying in the theme family.
const tagColors = [
  "bg-brand-100 text-brand-800",
  "bg-accent-100 text-accent-800",
  "bg-sky-100 text-sky-800",
  "bg-fuchsia-100 text-fuchsia-800",
  "bg-emerald-100 text-emerald-800",
];

export default function Skills() {
  if (profile.skills.length === 0) return null;
  return (
    <Section id="skills" title="Skills" tinted>
      <div className="grid gap-6 md:grid-cols-2">
        {profile.skills.map((group, i) => (
          <div key={group.area} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-brand-100">
            <h3 className="font-semibold text-gray-900">{group.area}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li key={item} className={`rounded-full px-3 py-1 text-sm font-medium ${tagColors[i % tagColors.length]}`}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
