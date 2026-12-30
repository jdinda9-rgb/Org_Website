import { profile } from "../profileData";
import Section from "./Section";

export default function Experience() {
  if (profile.experience.length === 0 && profile.projects.length === 0) return null;
  return (
    <Section id="experience" title="Experience">
      <div className="grid gap-12 lg:grid-cols-5">
        {profile.experience.length > 0 && (
          <div className="lg:col-span-2">
            <h3 className="text-lg font-semibold text-gray-900">Career timeline</h3>
            <ol className="relative mt-6 border-l-2 border-brand-200 pl-6">
              {profile.experience.map((job, i) => (
                <li key={job.company} className="mb-8 last:mb-0">
                  <span
                    className={`absolute -left-[9px] mt-1.5 h-4 w-4 rounded-full ring-4 ring-white ${
                      i === 0 ? "bg-gradient-to-br from-brand-500 to-accent-500" : "bg-brand-300"
                    }`}
                    aria-hidden="true"
                  />
                  <p className="font-semibold text-gray-900">{job.company}</p>
                  <p className="text-sm text-accent-700">{job.period}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
        {profile.projects.length > 0 && (
          <div className="lg:col-span-3">
            <h3 className="text-lg font-semibold text-gray-900">Key projects</h3>
            <div className="mt-6 space-y-5">
              {profile.projects.map((p) => (
                <article key={p.client} className="rounded-xl border-l-4 border-accent-500 bg-white p-5 shadow-sm ring-1 ring-gray-100">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-semibold text-gray-900">{p.role}</h4>
                    <span className="rounded-full bg-brand-50 px-3 py-0.5 text-xs font-semibold text-brand-700">{p.client}</span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{p.description}</p>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-gray-700 marker:text-accent-500">
                    {p.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
