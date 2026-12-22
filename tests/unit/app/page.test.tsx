import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import Home from "@/app/page";
import { profile } from "@/lib/profile";

vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }),
}));

describe("Home page", () => {
  it("composes the navigation, all sections, and footer", () => {
    render(<Home />);
    expect(screen.getByRole("navigation")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(profile.name);
    expect(screen.getByRole("heading", { name: "Hello, friend" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Toolbox" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Thirteen years, one company" })
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Get In Touch" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Where I raise my hand" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "The rest of my story" })).toBeVisible();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();

    expect([...document.querySelectorAll("main > section")].map((section) => section.id)).toEqual([
      "",
      "about",
      "skills",
      "experience",
      "leadership",
      "off-the-clock",
      "contact",
    ]);
  });

  it("lists the leadership record, most recent activity first", () => {
    render(<Home />);
    const record = screen.getByRole("list", { name: "Where I raise my hand" });
    const items = within(record).getAllByRole("listitem");
    expect(items).toHaveLength(9);
    expect(screen.getByText("Leadership roles").nextElementSibling).toHaveTextContent(
      String(items.length)
    );
    expect(items[0]).toHaveTextContent("Women's Initiatives Network (WIN)");
    expect(items[0]).toHaveTextContent(
      "Steering Committee Member, 2024–present · Global Conversations Leader, 2026"
    );
    expect(items[6]).toHaveTextContent("Cornell Leadership Essentials");
    expect(items[8]).toHaveTextContent("Meredith College Young Alumni Board");
    expect(items[8]).toHaveTextContent("2014–2018 · Chair, 2017–2018");
  });
});
