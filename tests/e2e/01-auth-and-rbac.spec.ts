import { expect, test } from "@playwright/test";
import { loginAs, loginAsAdmin, trackPageErrors, uniqueTag } from "./helpers";

test.describe("01 - Auth, Profile & RBAC", () => {
  test("unauthenticated /admin redirects to /login", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForURL(/\/login/);
    await expect(page.getByRole("heading", { name: /Sign in/i })).toBeVisible();
  });

  test("admin login loads dashboard with zero errors and profile updates persist", async ({ page }) => {
    const errors = trackPageErrors(page);
    await loginAsAdmin(page);

    await page.goto("/admin/profile");
    await expect(page.getByRole("heading", { name: "My Profile" })).toBeVisible();

    const phoneInput = page.getByLabel("Phone");
    const originalPhone = await phoneInput.inputValue();
    const testPhone = "+8801700998877";

    await phoneInput.fill(testPhone);
    await page.getByRole("button", { name: "Save Profile" }).click();
    await expect(page.getByText("Profile updated")).toBeVisible();

    await page.reload();
    await expect(page.getByLabel("Phone")).toHaveValue(testPhone);

    // Restore original phone
    await page.getByLabel("Phone").fill(originalPhone);
    await page.getByRole("button", { name: "Save Profile" }).click();
    await expect(page.getByText("Profile updated")).toBeVisible();

    // Password validation check (mismatched confirm)
    await page.getByLabel("Current Password").fill("Admin@123");
    await page.getByLabel("New Password", { exact: true }).fill("NewPass@123");
    await page.getByLabel("Confirm New Password").fill("Different@123");
    await page.getByRole("button", { name: "Update Password" }).click();
    await expect(page.getByText(/do not match|match/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("customer registration, login, and RBAC blocks /admin and /api/admin/*", async ({ page, request }) => {
    const tag = uniqueTag("CUST").toLowerCase();
    const email = `${tag}@example.com`;
    const password = "User@1234";

    await page.goto("/register");
    await page.getByLabel("Full Name").fill(`Test ${tag}`);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    const confirm = page.getByLabel(/Confirm Password/i);
    if (await confirm.count()) {
      await confirm.fill(password);
    }
    await page.getByRole("button", { name: /Create Account|Register|Sign Up/i }).click();
    await page.waitForURL((url) => !url.pathname.includes("/register"));

    // Verify customer cannot access /admin or /api/admin/*
    await page.goto("/admin");
    await expect(page).not.toHaveURL(/\/admin$/);

    const apiRes = await page.request.get("/api/admin/medicines");
    expect(apiRes.status()).toBe(403);

    // Cleanup test customer as admin via API
    await page.request.post("/api/auth/logout");
    await loginAs(page, "admin@pharma.local", "Admin@123");
    await page.waitForURL("**/admin");

    const listRes = await page.request.get(`/api/admin/customers?search=${encodeURIComponent(email)}`);
    expect(listRes.ok()).toBeTruthy();
    const listData = (await listRes.json()) as { items: Array<{ id: string; email: string }> };
    const found = listData.items.find((c) => c.email === email);
    if (found) {
      const delRes = await page.request.delete(`/api/admin/customers/${found.id}`);
      expect(delRes.ok()).toBeTruthy();
    }
    void request;
  });

  test("staff sees personal performance dashboard & cannot access sensitive routes; customer sees /dashboard", async ({ page }) => {
    await loginAs(page, "staff@pharma.local", "Staff@123");
    await page.waitForURL("**/admin");
    await expect(page.getByText(/Staff Performance/i)).toBeVisible();
    await expect(page.getByText(/Today's Sales/i)).toBeVisible();

    // Sensitive admin APIs blocked for STAFF
    expect((await page.request.get("/api/admin/dashboard")).status()).toBe(403);
    expect((await page.request.get("/api/admin/reports")).status()).toBe(403);
    expect((await page.request.get("/api/admin/expenses")).status()).toBe(403);
    expect((await page.request.get("/api/admin/purchases")).status()).toBe(403);

    // Sensitive pages redirect back to /admin
    await page.goto("/admin/reports");
    await expect(page).toHaveURL(/\/admin$/);

    // Customer login redirects to /dashboard
    await page.request.post("/api/auth/logout");
    await loginAs(page, "customer@pharma.local", "Customer@123");
    await page.waitForURL("**/dashboard");
    await expect(page.getByText(/Total Orders/i)).toBeVisible();
    await expect(page.getByText(/Total Spent/i)).toBeVisible();
  });
});
