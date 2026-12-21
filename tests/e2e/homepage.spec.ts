import { test, expect, type Page } from "@playwright/test";
import { profile } from "../../lib/profile";

test("reduced motion keeps the hero word still until activation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("/");
  const word = page.getByRole("button", { name: /next word/i });
  await expect(word).toHaveText(/coach/);
  await page.clock.fastForward(30_000);
  await expect(word).toHaveText(/coach/);
  await word.press("Space");
  await expect(word).toHaveText(/community builder/);
  await page.clock.fastForward(30_000);
  await expect(word).toHaveText(/community builder/);
});

async function expectFullExperience(page: Page) {
  const section = page.getByRole("region", { name: "Thirteen years, one company" });
  await expect(section).toBeVisible();
  await expect(section.getByRole("radio")).toHaveCount(0);
  await expect(section.getByRole("button")).toHaveCount(0);
  for (const [title, period, count] of [
    ["Manager, Software Development", "Applications Division · Nov 2024 – Present", 4],
    ["Manager, SDET", "Visualization Division · Apr 2021 – Nov 2024", 4],
    ["Team Lead & SDET", "Customer Intelligence · May 2018 – Apr 2021", 3],
    ["Test Engineer", "Customer Intelligence · May 2014 – Apr 2018", 3],
  ] as const) {
    const role = section.getByRole("article", { name: title });
    await expect(role.getByRole("heading", { name: title })).toBeVisible();
    await expect(role.getByText(period)).toBeVisible();
    await expect(role.getByRole("listitem")).toHaveCount(count);
    for (const item of await role.getByRole("listitem").all()) {
      await expect(item).toBeVisible();
    }
  }
}

test.describe("Without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("exposes the complete SAS history without controls", async ({ page }) => {
    await page.goto("/");
    await expectFullExperience(page);
  });

  test("shows every hero descriptor without an inert button", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByText(
        "coach · community builder · bookworm · maker · Disney devotee · people person · lifelong learner"
      )
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /next word/i })).toBeHidden();
  });
});

test.describe("Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("prints every role regardless of the selected year", async ({ page }) => {
    await page.locator("#experience").getByText("2018", { exact: true }).click();
    await expect(page.getByRole("radio", { name: /Team Lead/ })).toBeChecked();
    await page.emulateMedia({ media: "print" });
    await expectFullExperience(page);
  });

  test("should load the homepage with correct title", async ({ page }) => {
    await expect(page).toHaveTitle(new RegExp(profile.name));
  });

  test("should display the hero section with name", async ({ page }) => {
    const heroName = page.locator("h1");
    await expect(heroName).toContainText(profile.name);
  });

  test("fits a 375px viewport without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const toggle = page.getByRole("button", { name: /^Activate (light|dark) mode$/ });
    await expect(toggle).toBeVisible();
    const target = await toggle.boundingBox();
    expect(target?.height).toBeGreaterThanOrEqual(44);
    expect(target?.width).toBeGreaterThanOrEqual(44);
    const width = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.documentElement.scrollWidth;
    });
    expect(width).toBeLessThanOrEqual(375);
  });

  test("should display all main sections", async ({ page }) => {
    await expect(page.locator("#about")).toBeVisible();
    await expect(page.locator("#skills")).toBeVisible();
    await expect(page.locator("#experience")).toBeVisible();
    await expect(page.locator("#contact")).toBeVisible();

    await expect(page.locator("main > section")).toHaveCount(5);
    await expect(
      page.locator("main > section").evaluateAll((sections) => sections.map(({ id }) => id))
    ).resolves.toEqual(["", "about", "skills", "experience", "contact"]);
  });

  test("should have working navigation links", async ({ page, isMobile }) => {
    if (isMobile) {
      const menuButton = page.locator('button[aria-label="Open menu"]');
      if (await menuButton.isVisible()) {
        await menuButton.click();
      }
    }

    await page.locator('nav a[href="#about"]:visible').first().click();
    await expect(page.locator("#about")).toBeInViewport();

    if (isMobile) {
      await page.locator('button[aria-label="Open menu"]').click();
    }
    await page.locator('nav a[href="#skills"]:visible').first().click();
    await expect(page.locator("#skills")).toBeInViewport();

    if (isMobile) {
      await page.locator('button[aria-label="Open menu"]').click();
    }
    await page.locator('nav a[href="#experience"]:visible').first().click();
    await expect(page.locator("#experience")).toBeInViewport();

    if (isMobile) {
      const menuButton = page.locator('button[aria-label="Open menu"]');
      if (await menuButton.isVisible()) {
        await menuButton.click();
      }
    }

    await page.locator('nav a[href="#contact"]:visible').first().click();
    await expect(page.locator("#contact")).toBeInViewport();
  });

  test("should have a working email link in contact section", async ({ page }) => {
    const emailLink = page.locator('a[href="mailto:caitlyn@holland.vip"]');
    await expect(emailLink).toBeVisible();
  });
});
