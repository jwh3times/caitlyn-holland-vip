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

async function expectFullLeadership(page: Page) {
  const section = page.getByRole("region", { name: "Where I raise my hand" });
  await expect(section.getByRole("button")).toHaveCount(0);
  const entries = section.getByRole("listitem");
  await expect(entries).toHaveCount(9);
  for (const entry of await entries.all()) await expect(entry).toBeVisible();
}

test("reduced motion keeps interest cards still and facts keyboard accessible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const story = page.getByRole("region", { name: "The rest of my story" });
  const card = story.getByRole("listitem").first();
  await card.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const before = await card.boundingBox();
  await card.hover();
  expect(await card.boundingBox()).toEqual(before);
  const fact = story.getByRole("status");
  await expect(fact).toHaveText("I’m a “just one more chapter” kind of reader.");
  await story.getByRole("button", { name: "Tell me something fun" }).press("Enter");
  await expect(fact).toHaveText(
    "I get as much joy from making things as I do from finishing them."
  );
});

test.describe("Without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps contact links usable without a topic picker", async ({ page }) => {
    await page.goto("/");
    const contact = page.getByRole("region", { name: "Get In Touch" });
    await expect(contact.getByRole("link", { name: "Send Me an Email" })).toHaveAttribute(
      "href",
      "mailto:caitlyn@holland.vip?subject=Just%20saying%20hi"
    );
    await expect(contact.getByRole("link", { name: "LinkedIn" })).toBeVisible();
    await expect(contact.getByRole("button")).toHaveCount(0);
  });

  test("shows the fun facts without an inert control", async ({ page }) => {
    await page.goto("/");
    const story = page.getByRole("region", { name: "The rest of my story" });
    await expect(story.getByRole("button")).toHaveCount(0);
    await expect(
      story.getByText("I’m a “just one more chapter” kind of reader.").filter({ visible: true })
    ).toHaveCount(1);
    await expect(
      story.getByText("I love asking people what they could talk about for hours.")
    ).toBeVisible();
  });

  test("shows all leadership entries without filters", async ({ page }) => {
    await page.goto("/");
    await expectFullLeadership(page);
  });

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

  test("prints the full leadership record after filtering", async ({ page }) => {
    const section = page.getByRole("region", { name: "Where I raise my hand" });
    await section.getByRole("button", { name: "Meredith College 2" }).click();
    await expect(section.getByRole("listitem")).toHaveCount(2);
    await page.emulateMedia({ media: "print" });
    await expectFullLeadership(page);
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
    const sections = page.locator("main > section");
    await expect(sections).toHaveCount(7);
    await expect(
      sections.evaluateAll((items) => items.map((section) => section.id))
    ).resolves.toEqual([
      "",
      "about",
      "skills",
      "experience",
      "leadership",
      "off-the-clock",
      "contact",
    ]);
    for (const section of await sections.all()) await expect(section).toBeVisible();
  });

  test("should have working navigation links", async ({ page, isMobile }) => {
    const nav = page.getByRole("navigation");
    for (const name of ["About", "Skills", "Experience", "Leadership", "Contact"]) {
      if (isMobile) await nav.getByRole("button", { name: "Open menu" }).click();
      const link = nav.getByRole("link", { name, exact: true });
      const anchor = `#${name.toLowerCase()}`;
      await expect(link).toHaveAttribute("href", anchor);
      await link.click();
      await expect(page.locator(anchor)).toBeInViewport();
    }
  });

  test("sets the email subject from the keyboard", async ({ page }) => {
    const topics = page.getByRole("group", { name: "Email topic" });
    const choice = topics.getByRole("button", { name: "Women in tech" });
    await choice.press("Enter");
    await expect(choice).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("link", { name: "Send Me an Email" })).toHaveAttribute(
      "href",
      "mailto:caitlyn@holland.vip?subject=Women%20in%20tech"
    );
  });

  test("returns focus and scroll to the top from the footer", async ({ page }) => {
    const link = page.getByRole("link", { name: "Back to top" });
    await link.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await link.press("Enter");
    await expect(page.locator("#top")).toBeFocused();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
});
