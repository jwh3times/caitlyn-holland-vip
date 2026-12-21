import { test, expect } from "@playwright/test";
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

test.describe("Without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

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
