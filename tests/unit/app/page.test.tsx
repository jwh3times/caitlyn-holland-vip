import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();

    expect([...document.querySelectorAll("main > section")].map((section) => section.id)).toEqual([
      "",
      "about",
      "skills",
      "experience",
      "leadership",
      "contact",
    ]);
  });

  it("filters leadership entries by category and reports the matching counts", async () => {
    const user = userEvent.setup();
    render(<Home />);
    const section = within(screen.getByRole("region", { name: "Where I raise my hand" }));
    const selected = () => section.getByRole("button", { pressed: true });
    const entries = () => section.getAllByRole("listitem");
    expect(selected()).toHaveAccessibleName("All 9");
    await user.click(section.getByRole("button", { name: "Communities 3" }));
    expect(selected()).toHaveAccessibleName("Communities 3");
    expect(entries()).toHaveLength(3);
    expect(entries()[0]).toHaveTextContent("Women's Initiatives Network");
    expect(entries()[1]).toHaveTextContent("SAS Managers Circle Leader");
    expect(entries()[2]).toHaveTextContent("Automation Tips & Tricks Community");
    await user.tab();
    await user.keyboard("{Enter}");
    expect(selected()).toHaveAccessibleName("Programs 4");
    expect(entries()).toHaveLength(4);
    expect(entries()[0]).toHaveTextContent("SAS Leader of Leaders Program");
    expect(entries()[1]).toHaveTextContent("SAS Rising Stars Program");
    expect(entries()[2]).toHaveTextContent("Cornell Leadership Essentials");
    expect(entries()[3]).toHaveTextContent("SAS Emerging Leaders Program");
    await user.click(section.getByRole("button", { name: "Meredith College 2" }));
    expect(selected()).toHaveAccessibleName("Meredith College 2");
    expect(entries()).toHaveLength(2);
    expect(entries()[0]).toHaveTextContent("Meredith College Fundraising Advisory Board");
    expect(entries()[1]).toHaveTextContent("Meredith College Young Alumni Board");
    await user.click(section.getByRole("button", { name: "All 9" }));
    expect(selected()).toHaveAccessibleName("All 9");
    expect(entries()).toHaveLength(9);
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
