# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public-navigation.spec.ts >> public navigation and command menu are usable
- Location: tests/e2e/public-navigation.spec.ts:3:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('dialog')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('dialog') with timeout 5000ms
  - waiting for getByRole('dialog')

```

```yaml
- banner:
  - link "E/P.":
    - /url: /
  - navigation "Primary navigation":
    - link "Home":
      - /url: /
    - link "Projects":
      - /url: /projects
    - link "Experiences":
      - /url: /experiences
    - link "Photos":
      - /url: /photos
    - link "About":
      - /url: /about
  - button "Open search": Search ⌘K
  - button "Choose theme"
- main:
  - paragraph: Index / 01
  - heading "Projects." [level=1]
  - paragraph: Applications, experiments, and lessons from turning ideas into software.
  - button "All" [pressed]
  - button "Full-Stack"
  - button "AI"
  - button "Frontend"
  - button "Backend"
  - button "E-Commerce"
  - button "Real-Time"
  - button "Other"
  - text: No projects in this category yet.
- contentinfo:
  - paragraph: Have something in mind?
  - link "Let's talk":
    - /url: "mailto:"
  - navigation "Footer navigation":
    - link "Projects":
      - /url: /projects
    - link "Experiences":
      - /url: /experiences
    - link "Photos":
      - /url: /photos
    - link "About":
      - /url: /about
    - link "GitHub":
      - /url: https://github.com/emmanuelpam03
  - paragraph: © 2026 Emmanuel Pam
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test";
  2  | 
  3  | test("public navigation and command menu are usable", async ({ page }) => {
  4  |   await page.goto("/");
  5  |   await expect(page.getByRole("heading", { name: /I build/i })).toBeVisible();
  6  |   await page.getByRole("link", { name: "Projects", exact: true }).first().click();
  7  |   await expect(page).toHaveURL(/\/projects$/);
  8  |   await expect(page.getByRole("heading", { name: /Projects/i })).toBeVisible();
  9  | 
  10 |   await page.keyboard.press("Control+k");
> 11 |   await expect(page.getByRole("dialog")).toBeVisible();
     |                                          ^ Error: expect(locator).toBeVisible() failed
  12 |   await expect(page.getByPlaceholder("Search pages, projects, and actions...")).toBeFocused();
  13 |   await page.keyboard.press("Escape");
  14 |   await expect(page.getByRole("dialog")).not.toBeVisible();
  15 | });
  16 | 
```