import { LeadershipFilters, type LeadershipEntry } from "./LeadershipFilters";

const leadership: LeadershipEntry[] = [
  {
    category: "Communities",
    name: "Women's Initiatives Network (WIN)",
    details: ["Steering Committee Member, 2024–present", "Global Conversations Leader, 2026"],
  },
  { category: "Communities", name: "SAS Managers Circle Leader", details: ["2025–2026"] },
  {
    category: "Communities",
    name: "Automation Tips & Tricks Community",
    details: ["Co-founder and leader, 2021–2026"],
  },
  {
    category: "Meredith College",
    name: "Meredith College Fundraising Advisory Board",
    details: ["2023–present"],
  },
  { category: "Programs", name: "SAS Leader of Leaders Program", details: ["2024"] },
  { category: "Programs", name: "SAS Rising Stars Program", details: ["2024"] },
  { category: "Programs", name: "Cornell Leadership Essentials", details: ["2018"] },
  { category: "Programs", name: "SAS Emerging Leaders Program", details: ["2016–2017"] },
  {
    category: "Meredith College",
    name: "Meredith College Young Alumni Board",
    details: ["2014–2018", "Chair, 2017–2018"],
  },
];

export const leadershipCount = leadership.length;

export function LeadershipSection() {
  return (
    <section
      id="leadership"
      aria-labelledby="leadership-title"
      className="section-surface-contrast scroll-mt-16 py-16 md:py-20"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <h2 id="leadership-title" className="section-title text-center mb-8">
          Where I raise my hand
        </h2>
        <LeadershipFilters entries={leadership} />
      </div>
    </section>
  );
}
