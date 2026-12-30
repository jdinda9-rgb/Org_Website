import { profile } from "../profileData";
import ContactCards from "./ContactCards";

export default function Contact() {
  return (
    <section id="contact" className="scroll-mt-16 bg-gradient-to-br from-brand-700 to-accent-700 py-16 text-white">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-2xl font-bold sm:text-3xl">Get in touch</h2>
        <p className="mt-2 max-w-2xl text-white/85">
          Open to conversations about data platforms, GenAI and Agentic AI architecture.
        </p>
        <div className="mt-8">
          <ContactCards />
        </div>
        <a
          href={profile.resumeUrl}
          download
          className="mt-8 inline-block rounded-full bg-white px-5 py-2.5 font-semibold text-brand-700 shadow-lg hover:bg-brand-50"
        >
          Download resume
        </a>
      </div>
    </section>
  );
}
