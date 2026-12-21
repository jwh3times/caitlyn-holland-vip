const skillGroups = [
  {
    name: "Leadership",
    skills: [
      "Coaching",
      "Strategy",
      "Vision",
      "Trust Building",
      "Collaboration",
      "Developing Leaders",
      "Public Speaking",
    ],
  },
  {
    name: "Technical",
    skills: [
      "Test Automation",
      "Quality Engineering",
      "Python",
      "Playwright",
      "Selenium",
      "REST API Testing",
      "Gherkin",
      "CI/CD Pipelines",
      "Jenkins",
      "Cloud Cost Optimization",
    ],
  },
];

export function SkillsSection() {
  return (
    <section id="skills" className="section-surface-contrast py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl md:text-5xl font-display text-center mb-12 text-heading">Skills</h2>
        <div className="space-y-10">
          {skillGroups.map((group) => {
            const headingId = `skills-${group.name.toLowerCase()}`;
            return (
              <div key={group.name}>
                <h3
                  id={headingId}
                  className="font-ui uppercase tracking-widest text-base font-semibold text-center text-heading mb-4"
                >
                  {group.name}
                </h3>
                <ul aria-labelledby={headingId} className="flex flex-wrap justify-center gap-3">
                  {group.skills.map((skill) => (
                    <li key={skill} className="bg-soft text-accent text-sm px-3 py-1 rounded-full">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
