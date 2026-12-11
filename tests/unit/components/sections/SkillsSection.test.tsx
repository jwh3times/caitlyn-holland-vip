import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { SkillsSection } from "@/components/sections/SkillsSection";

const skillsIn = (group: string) =>
  within(screen.getByRole("list", { name: group }))
    .getAllByRole("listitem")
    .map((item) => item.textContent);

describe("SkillsSection", () => {
  it("groups the skills into Leadership and Technical", () => {
    const { container } = render(<SkillsSection />);

    expect(container.querySelector("section")).toHaveAttribute("id", "skills");
    expect(screen.getByRole("heading", { level: 2, name: "Skills" })).toBeInTheDocument();
    expect(skillsIn("Leadership")).toEqual([
      "Coaching",
      "Strategy",
      "Vision",
      "Trust Building",
      "Collaboration",
      "Developing Leaders",
      "Public Speaking",
    ]);
    expect(skillsIn("Technical")).toEqual([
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
    ]);
  });

  it("drops the skills the resume no longer claims", () => {
    render(<SkillsSection />);
    for (const dropped of ["Java", "SAS Programming", "Information Security"]) {
      expect(screen.queryByText(dropped)).not.toBeInTheDocument();
    }
  });
});
