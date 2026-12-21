import { profile } from "@/lib/profile";
import { HowILead } from "./HowILead";
import { CliftonStrengths } from "./CliftonStrengths";

export function AboutSection() {
  return (
    <section id="about" className="section-surface scroll-mt-16 py-14 md:py-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-14">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="section-title mb-5 text-accent">Hello, friend</h2>
            <p className="text-lg text-muted leading-relaxed">{profile.bio}</p>
            <div className="mt-6 border-l-2 border-accent pl-4">
              <h3 className="section-label text-xs mb-1">Education</h3>
              <p className="font-semibold text-heading">Meredith College</p>
              <p className="text-sm text-muted">B.S. in Mathematics &amp; Computer Science</p>
              <p className="text-sm text-label">2014 · Magna Cum Laude</p>
            </div>
          </div>
          <HowILead />
        </div>
        <CliftonStrengths />
      </div>
    </section>
  );
}
