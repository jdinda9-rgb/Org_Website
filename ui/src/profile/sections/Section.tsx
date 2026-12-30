import type { ReactNode } from "react";

interface Props {
  id: string;
  title: string;
  children: ReactNode;
  tinted?: boolean;
}

/** Shared section wrapper: anchor id, offset for the sticky header, and a gradient title underline. */
export default function Section({ id, title, children, tinted = false }: Props) {
  return (
    <section id={id} className={`scroll-mt-16 py-16 ${tinted ? "bg-brand-50/60" : "bg-white"}`}>
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h2>
        <div className="mt-2 h-1 w-16 rounded-full bg-gradient-to-r from-brand-500 to-accent-500" />
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
