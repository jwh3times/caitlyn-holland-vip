import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ContactSection } from "@/components/sections/ContactSection";

describe("ContactSection", () => {
  it("defaults to a friendly greeting and keeps the LinkedIn link", () => {
    render(<ContactSection />);
    expect(screen.getByRole("button", { pressed: true })).toHaveAccessibleName("Just saying hi");
    expect(screen.getByRole("link", { name: "Send Me an Email" })).toHaveAttribute(
      "href",
      "mailto:caitlyn@holland.vip?subject=Just%20saying%20hi"
    );
    const linkedin = screen.getByRole("link", { name: "LinkedIn" });
    expect(linkedin.getAttribute("href")).toContain("linkedin.com");
    expect(linkedin).toHaveAttribute("target", "_blank");
    expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("selects one topic at a time and sets the email subject for every choice", async () => {
    const user = userEvent.setup();
    render(<ContactSection />);
    const topics = within(screen.getByRole("group", { name: "Email topic" }));
    const email = screen.getByRole("link", { name: "Send Me an Email" });
    for (const topic of [
      "Mentoring",
      "Speaking",
      "Women in tech",
      "Engineering enablement",
      "Just saying hi",
    ]) {
      const choice = topics.getByRole("button", { name: topic, pressed: false });
      await user.click(choice);
      expect(topics.getByRole("button", { pressed: true })).toBe(choice);
      const url = new URL(email.getAttribute("href")!);
      expect(url.protocol).toBe("mailto:");
      expect(url.pathname).toBe("caitlyn@holland.vip");
      expect(url.searchParams.get("subject")).toBe(topic);
    }
  });
});
