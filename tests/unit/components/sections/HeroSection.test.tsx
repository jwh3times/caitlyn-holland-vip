import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { HeroSection } from "@/components/sections/HeroSection";
import { profile } from "@/lib/profile";

describe("HeroSection", () => {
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
