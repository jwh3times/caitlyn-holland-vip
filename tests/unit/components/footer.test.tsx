import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/footer";
import { profile } from "@/lib/profile";

describe("Footer", () => {
  it("signs off with Caitlyn’s name, the current copyright and a back-to-top link", () => {
    render(<Footer />);
    expect(screen.getByText("xo, Caitlyn")).toBeVisible();
    expect(screen.getByRole("link", { name: "Back to top" })).toHaveAttribute("href", "#top");
    const year = new Date().getFullYear().toString();
    expect(screen.getByText(new RegExp(`${year} ${profile.name}`))).toBeInTheDocument();
  });
});
