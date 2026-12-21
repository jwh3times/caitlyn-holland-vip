import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

test.describe("Accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await page.setExtraHTTPHeaders({ "Cache-Control": "no-cache" });
  });

  test("homepage has no WCAG 2.1 A/AA violations", async ({ page }) => {
    await page.goto("/");

    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

    expect(results.violations).toEqual([]);
  });

  test("open mobile disclosure has no WCAG 2.1 A/AA violations", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();

    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

    expect(results.violations).toEqual([]);
  });

  test("a flipped strength, selected leadership practice and earlier role pass WCAG 2.1 A/AA", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Vision" }).click();
    await expect(page.getByRole("status").filter({ hasText: "I ask the team" })).toBeVisible();
    const card = page.getByRole("button", { name: "Empathy" });
    await card.press("Enter");
    await expect(card).toHaveAttribute("aria-pressed", "true");
    await expect(card).toHaveAccessibleName("3 Empathy I listen for what’s hard to say.");
    await page.locator("#experience").getByText("2021", { exact: true }).click();
    await expect(page.getByRole("article", { name: "Manager, SDET" })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
    expect(results.violations).toEqual([]);
  });

  test("dark theme has no WCAG 2.1 A/AA violations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Activate dark mode" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

    expect(results.violations).toEqual([]);
  });
});
