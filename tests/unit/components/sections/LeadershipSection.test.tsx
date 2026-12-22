import { expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LeadershipSection } from "@/components/sections/LeadershipSection";

it("filters leadership entries by category and reports the matching counts", async () => {
  const user = userEvent.setup();
  render(<LeadershipSection />);

  function expectCategory(category: string, names: string[]) {
    expect(screen.getByRole("button", { pressed: true })).toHaveAccessibleName(
      `${category} ${names.length}`
    );
    const entries = screen.getAllByRole("listitem");
    expect(entries).toHaveLength(names.length);
    names.forEach((name, index) => expect(entries[index]).toHaveTextContent(name));
  }

  expect(screen.getByRole("button", { pressed: true })).toHaveAccessibleName("All 9");
  await user.click(screen.getByRole("button", { name: "Communities 3" }));
  expectCategory("Communities", [
    "Women's Initiatives Network (WIN)",
    "SAS Managers Circle Leader",
    "Automation Tips & Tricks Community",
  ]);
  await user.tab();
  await user.keyboard("{Enter}");
  expectCategory("Programs", [
    "SAS Leader of Leaders Program",
    "SAS Rising Stars Program",
    "Cornell Leadership Essentials",
    "SAS Emerging Leaders Program",
  ]);
  await user.click(screen.getByRole("button", { name: "Meredith College 2" }));
  expectCategory("Meredith College", [
    "Meredith College Fundraising Advisory Board",
    "Meredith College Young Alumni Board",
  ]);
  await user.click(screen.getByRole("button", { name: "All 9" }));
  expect(screen.getByRole("button", { pressed: true })).toHaveAccessibleName("All 9");
  expect(screen.getAllByRole("listitem")).toHaveLength(9);
});
