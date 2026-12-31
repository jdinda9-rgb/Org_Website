import ChatWidget from "../profile/chat/ChatWidget";
import PublicHeader from "../profile/PublicHeader";
import { profile } from "../profile/profileData";
import About from "../profile/sections/About";
import Contact from "../profile/sections/Contact";
import Education from "../profile/sections/Education";
import Experience from "../profile/sections/Experience";
import Hero from "../profile/sections/Hero";
import Skills from "../profile/sections/Skills";

/** Public profile page at "/". No login needed. */
export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <PublicHeader />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Education />
        <Contact />
      </main>
      <footer className="bg-gray-900 py-6 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} {profile.name} · {profile.title}
      </footer>
      <ChatWidget />
    </div>
  );
}
