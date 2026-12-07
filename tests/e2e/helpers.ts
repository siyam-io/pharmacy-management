import { expect, type Page } from "@playwright/test";

export function uniqueTag(prefix = "E2E") {
  return `${prefix}-${Date.now().toString().slice(-6)}`;
}

export function trackPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

export async function loginAs(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
}

export async function loginAsAdmin(page: Page) {
  await loginAs(page, "admin@pharma.local", "Admin@123");
  await page.waitForURL("**/admin");
  await expect(page.getByRole("heading", { name: /Dashboard/i })).toBeVisible();
}
