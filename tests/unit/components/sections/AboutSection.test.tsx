import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AboutSection } from "@/components/sections/AboutSection";
import { profile } from "@/lib/profile";

describe("AboutSection", () => {
  it("keeps the profile, education, strengths, and leadership record in About", () => {
    const { container } = render(<AboutSection />);
    expect(container.querySelector("section")).toHaveAttribute("id", "about");
    expect(screen.getByRole("heading", { name: "Hello, friend" })).toBeInTheDocument();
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

  it("selects one way I lead by mouse or keyboard and shows its explanation", async () => {
    const user = userEvent.setup();
    render(<AboutSection />);
    const group = within(screen.getByRole("group", { name: "How I lead" }));
    expect(group.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Collaboration",
      "Trust building",
      "Coaching",
      "Vision",
      "Strategy",
    ]);
    const panel = screen.getByRole("status");
    expect(group.getByRole("button", { pressed: true })).toHaveAccessibleName("Collaboration");
    expect(panel).toHaveTextContent("I bring the people who use a tool");
    await user.click(group.getByRole("button", { name: "Trust building" }));
    expect(group.getByRole("button", { pressed: true })).toHaveAccessibleName("Trust building");
    expect(panel).toHaveTextContent("I follow through");
    await user.tab();
    await user.keyboard("{Enter}");
    expect(group.getByRole("button", { pressed: true })).toHaveAccessibleName("Coaching");
    expect(panel).toHaveTextContent("I ask questions");
  });

  it("ranks the five CliftonStrengths in order", () => {
    render(<AboutSection />);
    const strengths = screen.getByRole("list", { name: "CliftonStrengths" });
    const cards = within(strengths).getAllByRole("button", { pressed: false });
    expect(cards).toHaveLength(5);
    const faces = [
      ["Learner", "I try out a new idea by putting it to work."],
      ["Developer", "I notice small signs of growth and name them out loud."],
      ["Empathy", "I listen for what’s hard to say."],
      ["Achiever", "I like ending the day with something finished."],
      ["Belief", "I let my values guide the choices I make."],
    ] as const;
    faces.forEach(([name, meaning], index) => {
      expect(cards[index]).toHaveAccessibleName(`${index + 1} ${name}`);
      expect(cards[index]).toHaveTextContent(meaning);
    });
  });

  it("flips individual strengths and exposes the meaning until flipped back", async () => {
    const user = userEvent.setup();
    render(<AboutSection />);
    const learner = screen.getByRole("button", { name: "1 Learner" });
    const developer = screen.getByRole("button", { name: "2 Developer" });
    await user.click(learner);
    expect(learner).toHaveAttribute("aria-pressed", "true");
    expect(learner).toHaveAccessibleName("1 Learner I try out a new idea by putting it to work.");
    expect(developer).toHaveAttribute("aria-pressed", "false");
    await user.tab();
    await user.keyboard(" ");
    expect(developer).toHaveAttribute("aria-pressed", "true");
    expect(learner).toHaveAttribute("aria-pressed", "true");
    await user.click(learner);
    expect(learner).toHaveAttribute("aria-pressed", "false");
    expect(learner).toHaveAccessibleName("1 Learner");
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
