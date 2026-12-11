import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ExperienceSection } from "@/components/sections/ExperienceSection";

describe("ExperienceSection", () => {
  it("publishes every role in the Experience section, newest first", () => {
    const { container } = render(<ExperienceSection />);

    expect(container.querySelector("section")).toHaveAttribute("id", "experience");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Experience — SAS (13+ years)"
    );
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Manager, Software Development",
      "Manager, SDET",
      "Team Lead & SDET",
      "Test Engineer",
    ]);
  });

  it.each([
    ["Manager, Software Development", "Applications Division", "Nov 2024 – Present"],
    ["Manager, SDET", "Visualization Division", "Apr 2021 – Nov 2024"],
    ["Team Lead & SDET", "Customer Intelligence", "May 2018 – Apr 2021"],
    ["Test Engineer", "Customer Intelligence", "May 2014 – Apr 2018"],
  ])("shows %s in the %s, %s, with its highlights", (title, division, period) => {
    render(<ExperienceSection />);
    const role = screen.getByRole("article", { name: title });
    expect(role).toHaveTextContent(division);
    expect(role).toHaveTextContent(period);
    const highlights = within(role).getAllByRole("listitem");
    expect(highlights.length).toBeGreaterThanOrEqual(2);
    expect(highlights.length).toBeLessThanOrEqual(4);
  });

  it("keeps internal figures off the page", () => {
    const { container } = render(<ExperienceSection />);
    expect(container.textContent).not.toMatch(/\d{1,3},\d{3}|%/);
  });
});
