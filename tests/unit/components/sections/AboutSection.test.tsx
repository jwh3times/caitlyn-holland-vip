import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { AboutSection } from "@/components/sections/AboutSection";
import { profile } from "@/lib/profile";

describe("AboutSection", () => {
  it("keeps the profile, education, strengths, and leadership record in About", () => {
    const { container } = render(<AboutSection />);
    expect(container.querySelector("section")).toHaveAttribute("id", "about");
    expect(screen.getByRole("heading", { name: "About Me" })).toBeInTheDocument();
    expect(screen.getByText(profile.bio)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Education" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "CliftonStrengths" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Leadership & Accomplishments" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Certifications" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Skills" })).not.toBeInTheDocument();
    expect(screen.queryByText("Software Engineering Manager")).not.toBeInTheDocument();
  });

  it("states the degree as the resume does", () => {
    render(<AboutSection />);
    expect(screen.getByText("B.S. in Mathematics & Computer Science")).toBeInTheDocument();
    expect(screen.getByText("2014 · Magna Cum Laude")).toBeInTheDocument();
  });

  it("ranks the five CliftonStrengths in order", () => {
    render(<AboutSection />);
    const strengths = screen.getByRole("list", { name: "CliftonStrengths" });
    expect(
      within(strengths)
        .getAllByRole("listitem")
        .map((item) => item.textContent)
    ).toEqual(["Learner", "Developer", "Empathy", "Achiever", "Belief"]);
  });

  it("lists the leadership record, most recent activity first", () => {
    render(<AboutSection />);
    const record = screen.getByRole("list", { name: "Leadership & Accomplishments" });
    const items = within(record).getAllByRole("listitem");
    expect(items).toHaveLength(9);
    expect(items[0]).toHaveTextContent("Women's Initiatives Network (WIN)");
    expect(items[0]).toHaveTextContent(
      "Steering Committee Member, 2024–present · Global Conversations Leader, 2026"
    );
    expect(items[6]).toHaveTextContent("Cornell Leadership Essentials");
    expect(items[8]).toHaveTextContent("Meredith College Young Alumni Board");
    expect(items[8]).toHaveTextContent("2014–2018 · Chair, 2017–2018");
  });
});
