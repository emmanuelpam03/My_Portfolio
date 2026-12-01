import { test, expect } from "@playwright/test";

test("public navigation and command menu are usable", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1, name: "I build useful software across the stack." })).toBeVisible();
  await expect(page.getByRole("button", { name: /Current theme/ })).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "Primary navigation" });
  for (const [label, id, heading] of [["Work", "projects", "Projects"], ["Experience", "experiences", "Experience"], ["About", "about", "About"]]) {
    await navigation.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/#${id}$`));
    await expect(page.getByRole("heading", { level: 2, name: heading, exact: true })).toBeInViewport();
  }

  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByPlaceholder("Search pages, projects, and actions...")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("mobile navigation can be opened, dismissed, and used", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: /Current theme/ })).toBeVisible();
  const openMenu = page.getByRole("button", { name: "Open menu" });
  await openMenu.click();
  const navigation = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(navigation.getByRole("link", { name: "Work" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(openMenu).toBeFocused();
  await openMenu.click();
  await navigation.getByRole("link", { name: "Photos" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Life, offline." })).toBeVisible();
  await expect(navigation).not.toBeVisible();
  await openMenu.click();
  await navigation.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/#about$/);
  await expect(page.getByRole("heading", { level: 2, name: "About", exact: true })).toBeInViewport();
});
