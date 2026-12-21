import { profile } from "@/lib/profile";

const strengths = ["Learner", "Developer", "Empathy", "Achiever", "Belief"];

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

export function AboutSection() {
  return (
    <section id="about" className="section-surface py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl md:text-5xl font-display text-center mb-12 text-heading">
          About Me
        </h2>
        <div className="max-w-4xl mx-auto text-center mb-16">
          <p className="text-lg text-muted leading-relaxed">{profile.bio}</p>
        </div>
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12">
          <div className="space-y-10">
            <div>
              <h3 className="font-ui uppercase tracking-widest text-base font-semibold text-heading mb-4">
                Education
              </h3>
              <div className="border-l-2 border-accent pl-4">
                <p className="font-semibold text-heading">Meredith College</p>
                <p className="text-sm text-muted">B.S. in Mathematics &amp; Computer Science</p>
                <p className="text-sm text-label">2014 · Magna Cum Laude</p>
              </div>
            </div>
            <div>
              <h3
                id="about-strengths"
                className="font-ui uppercase tracking-widest text-base font-semibold text-heading mb-4"
              >
                CliftonStrengths
              </h3>
              <ol
                aria-labelledby="about-strengths"
                className="border-l-2 border-accent pl-8 list-decimal space-y-1 text-muted marker:text-label"
              >
                {strengths.map((strength) => (
                  <li key={strength}>{strength}</li>
                ))}
              </ol>
            </div>
          </div>
          <div>
            <h3
              id="about-leadership"
              className="font-ui uppercase tracking-widest text-base font-semibold text-heading mb-4"
            >
              Leadership &amp; Accomplishments
            </h3>
            <ul aria-labelledby="about-leadership" className="space-y-4">
              {leadership.map((entry) => (
                <li key={entry.name} className="border-l-2 border-accent pl-4">
                  <p className="font-semibold text-heading">{entry.name}</p>
                  <p className="text-sm text-label">{entry.details.join(" · ")}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
