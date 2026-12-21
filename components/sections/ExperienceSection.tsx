import { ExperienceTimeline } from "./ExperienceTimeline";

const monthLabel = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function monthIndex(date: Date) {
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

const buildDate = new Date();

const experience = [
  {
    title: "Manager, Software Development",
    division: "Applications Division",
    start: new Date("2024-11"),
    highlights: [
      "Lead a growing team that reduces software delivery friction through reusable tooling, automation, reporting, cloud optimization and quality engineering.",
      "Set strategy and multi-quarter priorities for Engineering Enablement initiatives projected to return thousands of engineering hours a year across the division.",
      "Established quarterly cloud governance reviews across departments, driving ownership, cleanup, best practices and cost reduction.",
      "Grow division-wide visibility through an Engineering Enablement community of practice, newsletters, town halls and leadership briefings.",
    ],
  },
  {
    title: "Manager, SDET",
    division: "Visualization Division",
    start: new Date("2021-04"),
    end: new Date("2024-11"),
    highlights: [
      "Led a distributed DevOps and integrated quality team, developing engineers from interns to senior engineers through coaching, delegation and career development.",
      "Owned sprint planning, prioritization and capacity, balancing hotfixes, product requests and strategic projects while keeping the workload sustainable.",
      "Created a Python and Playwright UI automation framework adopted across divisions, with shared coding standards and testing practices.",
      "Co-founded the cross-divisional Automation Tips & Tricks community to scale automation practices beyond the team.",
    ],
  },
  {
    title: "Team Lead & SDET",
    division: "Customer Intelligence",
    start: new Date("2018-05"),
    end: new Date("2021-04"),
    highlights: [
      "Designed and led reusable REST API, UI, email-verification and regression automation using Python, Selenium, Gherkin and the page-object pattern.",
      "Developed quality strategies, closed coverage gaps, and communicated progress and risks to management.",
      "Led the prioritization and delivery of summer and year-round intern projects.",
    ],
  },
  {
    title: "Test Engineer",
    division: "Customer Intelligence",
    start: new Date("2014-05"),
    end: new Date("2018-04"),
    highlights: [
      "Designed and implemented automated testing to improve product and release confidence.",
      "Reduced manual testing effort by expanding automation coverage and improving test execution efficiency.",
      "Partnered with product management and development to validate functionality, usability and customer requirements.",
    ],
  },
];

export function ExperienceSection() {
  const roles = experience.map(({ title, division, start, end, highlights }) => {
    const year = start.getUTCFullYear();
    const headingId = `experience-role-${year}`;
    return {
      title,
      year,
      months: monthIndex(end ?? buildDate) - monthIndex(start),
      details: (
        <article aria-labelledby={headingId} className="rounded-3xl bg-card p-6 sm:p-9">
          <h3 id={headingId} className="font-ui text-xl font-semibold text-heading">
            {title}
          </h3>
          <p className="mt-1 text-balance text-accent font-medium">
            {division} · {monthLabel.format(start)} – {end ? monthLabel.format(end) : "Present"}
          </p>
          <ul className="mt-5 list-disc pl-5 space-y-2 text-muted leading-relaxed marker:text-accent">
            {highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </article>
      ),
    };
  });

  return (
    <section id="experience" aria-labelledby="experience-title" className="section-surface py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-label text-center mb-3">Experience at SAS</p>
        <h2 id="experience-title" className="section-title text-center text-balance mb-10">
          Thirteen years, one company
        </h2>
        <ExperienceTimeline roles={roles} />
      </div>
    </section>
  );
}
