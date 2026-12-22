import { ArrowUp } from "lucide-react";
import { profile } from "@/lib/profile";

// Computed once at module load (build time for the static export) rather than
// during render, keeping the component pure.
const currentYear = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="bg-band text-on-band py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 text-center sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-8">
        <p className="font-display text-4xl md:justify-self-start">xo, Caitlyn</p>
        <p>
          &copy; {currentYear} {profile.name}. All rights reserved.
        </p>
        <a
          href="#top"
          className="inline-flex items-center gap-2 rounded-full px-3 py-3 font-ui text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 md:justify-self-end print:hidden"
        >
          Back to top
          <ArrowUp aria-hidden="true" className="size-4" />
        </a>
      </div>
    </footer>
  );
}
