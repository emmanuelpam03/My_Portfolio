import { test, expect } from "@playwright/test";

test("public navigation and command menu are usable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /I build/i })).toBeVisible();
  await page.getByRole("link", { name: "Projects", exact: true }).first().click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByRole("heading", { name: /Projects/i })).toBeVisible();

  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByPlaceholder("Search pages, projects, and actions...")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});
