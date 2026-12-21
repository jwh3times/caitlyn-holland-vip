import { afterEach, describe, it, expect, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HeroSection } from "@/components/sections/HeroSection";
import { profile } from "@/lib/profile";

describe("HeroSection", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("cycles through the descriptors on a timer, click and keyboard activation", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    const user = userEvent.setup();
    render(<HeroSection />);
    const word = screen.getByRole("button", { name: /coach/i });
    expect(word).toHaveAttribute("aria-live", "off");
    act(() => vi.advanceTimersByTime(4000));
    expect(word).toHaveAccessibleName(/community builder/i);
    await user.click(word);
    act(() => vi.advanceTimersByTime(4000));
    expect(word).toHaveAccessibleName(/bookworm/i);
    for (const next of ["maker", "Disney devotee", "people person", "lifelong learner", "coach"]) {
      await user.keyboard("{Enter}");
      expect(word).toHaveTextContent(next);
    }
    await user.tab();
    act(() => vi.advanceTimersByTime(4000));
    expect(word).toHaveAccessibleName(/community builder/i);
  });

  it("starts no timer under reduced motion and still accepts activation", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    const media = window.matchMedia;
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      ...media(query),
      matches: query === "(prefers-reduced-motion: reduce)",
    }));
    render(<HeroSection />);
    const word = screen.getByRole("button", { name: /coach/i });
    expect(vi.getTimerCount()).toBe(0);
    act(() => word.click());
    expect(word).toHaveAccessibleName(/community builder/i);
  });

  it("pairs the monogram with a summary of experience and leadership", () => {
    render(<HeroSection />);
    expect(screen.getByText("CH")).toBeVisible();
    expect(screen.getByText("Software Engineering Manager at SAS")).toBeVisible();
    expect(
      screen.getByText("Years at SAS", { selector: "dt" }).nextElementSibling
    ).toHaveTextContent("13+");
    expect(screen.getByText("Years leading teams").nextElementSibling).toHaveTextContent("5+");
    expect(screen.getByText("Leadership roles").nextElementSibling).toHaveTextContent(/^9$/);
  });

  it("renders the headline and the call-to-action links", () => {
    render(<HeroSection />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(profile.name);
    expect(
      screen.getByText(
        "I help engineering teams ship with less friction and grow the leaders behind them."
      )
    ).toBeInTheDocument();
    expect(screen.queryByText(profile.bio)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "About Me" })).toHaveAttribute("href", "#about");
    expect(screen.getByRole("link", { name: "Get in Touch" })).toHaveAttribute("href", "#contact");
  });
});
