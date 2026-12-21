import { profile } from "@/lib/profile";
import { HowILead } from "./HowILead";
import { CliftonStrengths } from "./CliftonStrengths";

const leadership = [
  {
    name: "Women's Initiatives Network (WIN)",
    details: ["Steering Committee Member, 2024–present", "Global Conversations Leader, 2026"],
  },
  { name: "SAS Managers Circle Leader", details: ["2025–2026"] },
  { name: "Automation Tips & Tricks Community", details: ["Co-founder and leader, 2021–2026"] },
  { name: "Meredith College Fundraising Advisory Board", details: ["2023–present"] },
  { name: "SAS Leader of Leaders Program", details: ["2024"] },
  { name: "SAS Rising Stars Program", details: ["2024"] },
  { name: "Cornell Leadership Essentials", details: ["2018"] },
  { name: "SAS Emerging Leaders Program", details: ["2016–2017"] },
  { name: "Meredith College Young Alumni Board", details: ["2014–2018", "Chair, 2017–2018"] },
];

export const leadershipCount = leadership.length;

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
        <div>
          <h3 id="about-leadership" className="section-label mb-4">
            Leadership &amp; Accomplishments
          </h3>
          <ul
            aria-labelledby="about-leadership"
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {leadership.map((entry) => (
              <li key={entry.name} className="border-l-2 border-accent pl-4">
                <p className="font-semibold text-heading">{entry.name}</p>
                <p className="text-sm text-label">{entry.details.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
