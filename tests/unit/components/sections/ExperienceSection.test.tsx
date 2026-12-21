import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExperienceSection } from "@/components/sections/ExperienceSection";

describe("ExperienceSection", () => {
  it("publishes every role newest first and selects only the current one", () => {
    const { container } = render(<ExperienceSection />);

    expect(container.querySelector("section")).toHaveAttribute("id", "experience");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Thirteen years, one company"
    );
    expect(screen.getByRole("radio", { checked: true })).toHaveAccessibleName(
      /Software Development/
    );
    expect(screen.getByRole("article")).toHaveAccessibleName("Manager, Software Development");
    expect(
      screen.getAllByRole("heading", { level: 3, hidden: true }).map((h) => h.textContent)
    ).toEqual([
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
  ])("shows %s in the %s, %s, with its highlights", async (title, division, period) => {
    const user = userEvent.setup();
    render(<ExperienceSection />);
    const option = screen.getByRole("radio", { name: new RegExp(title) });
    await user.click(option);
    expect(screen.getByRole("radio", { checked: true })).toBe(option);
    const role = screen.getByRole("article");
    expect(role).toHaveAccessibleName(title);
    expect(role).toHaveTextContent(division);
    expect(role).toHaveTextContent(period);
    const highlights = within(role).getAllByRole("listitem");
    expect(highlights.length).toBeGreaterThanOrEqual(2);
    expect(highlights.length).toBeLessThanOrEqual(4);
  });

  it("navigates to the previous job by keyboard", async () => {
    const user = userEvent.setup();
    render(<ExperienceSection />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { checked: true })).toHaveAccessibleName(/Manager, SDET/);
    expect(screen.getByRole("article")).toHaveTextContent("Created a Python and Playwright");
  });

  it("toggles all roles and restores the selection", async () => {
    const user = userEvent.setup();
    render(<ExperienceSection />);
    await user.click(screen.getByRole("radio", { name: /Test Engineer/ }));
    const toggle = screen.getByRole("button", { name: "Show all roles", pressed: false });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("article")).toHaveLength(4);
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("article")).toHaveAccessibleName("Test Engineer");
  });

  it("keeps internal figures off the page", () => {
    const { container } = render(<ExperienceSection />);
    expect(container.textContent).not.toMatch(/\d{1,3},\d{3}|%/);
  });
});
