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
        <h2 className="section-title text-center mb-10">Toolbox</h2>
        <div className="divide-y divide-current/15 rounded-3xl bg-card px-6 text-accent sm:px-10">
          {skillGroups.map((group) => {
            const headingId = `skills-${group.name.toLowerCase()}`;
            return (
              <div key={group.name} className="grid gap-4 py-7 sm:grid-cols-[9rem_1fr]">
                <h3 id={headingId} className="section-label sm:pt-2">
                  {group.name}
                </h3>
                <ul aria-labelledby={headingId} className="flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <li key={skill} className="bg-soft text-accent px-4 py-1.5 rounded-full">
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
