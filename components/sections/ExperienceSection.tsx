const experience = [
  {
    title: "Manager, Software Development",
    division: "Applications Division",
    period: "Nov 2024 – Present",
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
    period: "Apr 2021 – Nov 2024",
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
    period: "May 2018 – Apr 2021",
    highlights: [
      "Designed and led reusable REST API, UI, email-verification and regression automation using Python, Selenium, Gherkin and the page-object pattern.",
      "Developed quality strategies, closed coverage gaps, and communicated progress and risks to management.",
      "Led the prioritization and delivery of summer and year-round intern projects.",
    ],
  },
  {
    title: "Test Engineer",
    division: "Customer Intelligence",
    period: "May 2014 – Apr 2018",
    highlights: [
      "Designed and implemented automated testing to improve product and release confidence.",
      "Reduced manual testing effort by expanding automation coverage and improving test execution efficiency.",
      "Partnered with product management and development to validate functionality, usability and customer requirements.",
    ],
  },
];

export function ExperienceSection() {
  return (
    <section id="experience" className="section-surface py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl md:text-5xl font-display text-center mb-12 text-heading">
          Experience &mdash; SAS{" "}
          <span className="text-muted font-ui font-medium text-xl">(13+ years)</span>
        </h2>
        <div className="space-y-8">
          {experience.map((role, index) => {
            const headingId = `experience-role-${index}`;
            return (
              <article
                key={`${role.title}-${role.period}`}
                aria-labelledby={headingId}
                className="border-l-2 border-accent pl-4"
              >
                <h3 id={headingId} className="font-semibold text-heading leading-snug">
                  {role.title}
                </h3>
                <p className="text-sm text-label mb-2">
                  {role.division} · {role.period}
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-muted leading-relaxed">
                  {role.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
