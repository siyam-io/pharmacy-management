import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers";

test.describe("02 - Admin Navigation & Dynamic Settings", () => {
  test("sidebar highlights only Add Medicine on /admin/medicines/new", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/medicines/new");

    const addLink = page.locator("aside nav a[href='/admin/medicines/new']").first();
    const listLink = page.locator("aside nav a[href='/admin/medicines']").first();

    await expect(addLink).toHaveClass(/text-primary/);
    await expect(listLink).not.toHaveClass(/bg-primary\/10/);
  });

  test("settings operatingHours & COD charges persist and reflect on storefront", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/settings");

    const hoursInput = page.getByLabel("Operating Hours");
    const insideInput = page.getByLabel("COD Charge — Inside Dhaka (BDT)");
    const outsideInput = page.getByLabel("COD Charge — Outside Dhaka (BDT)");

    const origHours = (await hoursInput.inputValue()) || "Sat - Thu, 9:00 AM - 10:00 PM";
    const origInside = (await insideInput.inputValue()) || "60";
    const origOutside = (await outsideInput.inputValue()) || "120";

    const testHours = "Daily, 8:00 AM - 11:00 PM";
    await hoursInput.fill(testHours);
    await insideInput.fill("75");
    await outsideInput.fill("140");
    await page.getByRole("button", { name: "Save Settings" }).click();
    await expect(page.getByText("System settings saved")).toBeVisible();

    await page.reload();
    await expect(page.getByLabel("Operating Hours")).toHaveValue(testHours);
    await expect(page.getByLabel("COD Charge — Inside Dhaka (BDT)")).toHaveValue("75");
    await expect(page.getByLabel("COD Charge — Outside Dhaka (BDT)")).toHaveValue("140");

    // Verify storefront reflects updated operatingHours
    await page.goto("/contact");
    await expect(page.getByText(testHours).first()).toBeVisible();

    // Restore original settings
    await page.goto("/admin/settings");
    await page.getByLabel("Operating Hours").fill(origHours);
    await page.getByLabel("COD Charge — Inside Dhaka (BDT)").fill(origInside);
    await page.getByLabel("COD Charge — Outside Dhaka (BDT)").fill(origOutside);
    await page.getByRole("button", { name: "Save Settings" }).click();
    await expect(page.getByText("System settings saved")).toBeVisible();
  });
});
