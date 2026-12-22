import { expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OffTheClockSection } from "@/components/sections/OffTheClockSection";

it("introduces four interests in Caitlyn’s own voice", () => {
  render(<OffTheClockSection />);
  const cards = screen.getAllByRole("listitem");
  expect(cards).toHaveLength(4);
  const interests = [
    ["Avid reader", "I love the moment a book pulls me in"],
    ["Maker & crafter", "I like turning an idea into something I can hold"],
    ["Parks & Potions", "I love Disney and Harry Potter"],
    ["People person", "I want to hear what you’re excited about"],
  ] as const;
  interests.forEach(([name, phrase], index) => {
    expect(within(cards[index]!).getByRole("heading", { name })).toBeVisible();
    expect(cards[index]).toHaveTextContent(phrase);
  });
});

it("cycles through fun facts politely by click and keyboard", async () => {
  const user = userEvent.setup();
  render(<OffTheClockSection />);
  const status = screen.getByRole("status");
  const button = screen.getByRole("button", { name: "Tell me something fun" });
  expect(status).toHaveAttribute("aria-live", "polite");
  const first = "I’m a “just one more chapter” kind of reader.";
  expect(status).toHaveTextContent(first);
  await user.click(button);
  expect(status).toHaveTextContent(
    "I get as much joy from making things as I do from finishing them."
  );
  await user.keyboard("{Enter}");
  expect(status).toHaveTextContent(
    "I’d happily talk Disney and Harry Potter in the same conversation."
  );
  await user.keyboard(" ");
  expect(status).toHaveTextContent("I love asking people what they could talk about for hours.");
  await user.click(button);
  expect(status).toHaveTextContent(first);
});
