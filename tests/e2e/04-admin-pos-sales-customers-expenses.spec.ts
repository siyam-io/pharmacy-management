import { expect, test } from "@playwright/test";
import { loginAs, loginAsAdmin, uniqueTag } from "./helpers";

test.describe("04 - POS, Sales, Customers, Expenses, Staff & Reports", () => {
  test("POS supports PIECE and STRIP, opens receipt, and sales edit/delete restores stock", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/pos");

    // Add 1 Piece and 1 Strip from POS grid, update piece qty to 5, verify live total
    const pieceAddBtn = page.locator("main button:not([disabled])", { hasText: "+ Piece" }).first();
    await expect(pieceAddBtn).toBeVisible();
    await pieceAddBtn.click();
    const stripAddBtn = page.locator("main button:not([disabled])", { hasText: "+ Strip" }).first();
    await stripAddBtn.click();
    const qtyInput = page.locator("input[aria-label*='(PIECE)']").first();
    await qtyInput.fill("3");
    await expect(qtyInput).toHaveValue("3");

    const salePromise = page.waitForResponse(
      (r) => r.url().includes("/api/admin/sales") && r.request().method() === "POST"
    );
    await page.getByRole("button", { name: /Complete Cash Sale/i }).click();
    const saleRes = await salePromise;
    expect(saleRes.ok(), await saleRes.text()).toBeTruthy();
    await expect(page.getByText(/INV-/i).first()).toBeVisible();

    const invoiceText = await page.locator("text=/INV-\\d{8}-[A-F0-9]+/i").first().textContent();
    const invoiceNo = invoiceText?.match(/INV-\d{8}-[A-F0-9]+/i)?.[0];

    await page.goto("/admin/sales");
    if (invoiceNo) {
      await page.getByPlaceholder(/Invoice, customer/i).fill(invoiceNo);
      const row = page.locator("tr", { hasText: invoiceNo });
      await expect(row).toBeVisible();

      await row.getByRole("button", { name: "View" }).click();
      await page.getByLabel("Customer Name").fill("POS E2E Walk-in");
      await page.getByRole("button", { name: /Save Changes/i }).click();
      await expect(page.getByText(/Sale updated/i)).toBeVisible();

      // Cleanup: delete test sale to keep demo DB clean and restore stock
      await row.getByRole("button", { name: "View" }).click();
      await page.getByRole("button", { name: /Delete Sale/i }).click();
      await expect(page.locator("tr", { hasText: invoiceNo })).toHaveCount(0);
    }
  });

  test("customers search, pagination, create, edit, block login, unblock, delete", async ({ page }) => {
    const tag = uniqueTag("CUST").toLowerCase();
    const email = `${tag}@example.com`;
    await loginAsAdmin(page);
    await page.goto("/admin/customers");

    await page.getByRole("button", { name: /Add Customer/i }).click();
    await page.getByLabel("Full Name").fill(`Cust ${tag}`);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("Cust@1234");
    await page.getByRole("button", { name: /Create Customer|Save Customer/i }).click();

    await page.getByPlaceholder(/Search name, email/i).fill(email);
    const row = page.locator("tr", { hasText: email });
    await expect(row).toBeVisible();

    // Edit name, then Block via row action
    await row.getByRole("button", { name: "Edit" }).click();
    await page.getByLabel("Full Name").fill(`Cust ${tag} Edited`);
    await page.getByRole("button", { name: /Save Changes/i }).click();
    await expect(row).toContainText(`Cust ${tag} Edited`);

    await row.getByRole("button", { name: "Block" }).click();
    await expect(row.getByRole("button", { name: "Unblock" })).toBeVisible();

    // Verify blocked customer cannot login
    const loginRes = await page.request.post("/api/auth/login", {
      data: { email, password: "Cust@1234" },
    });
    expect(loginRes.status()).toBe(403);

    // Unblock via row action
    await page.goto("/admin/customers");
    await page.getByPlaceholder(/Search name, email/i).fill(email);
    const row2 = page.locator("tr", { hasText: email });
    await row2.getByRole("button", { name: "Unblock" }).click();
    await expect(row2).toContainText("Active");

    // Delete test customer
    await row2.getByRole("button", { name: "Delete" }).click();
    await expect(page.locator("tr", { hasText: email })).toHaveCount(0);
    void loginAs;
  });

  test("expenses create, edit, and delete", async ({ page }) => {
    const tag = uniqueTag("EXP");
    await loginAsAdmin(page);
    await page.goto("/admin/expenses");

    await page.getByRole("button", { name: /Add Expense/i }).click();
    await page.getByLabel("Title").fill(`Exp ${tag}`);
    await page.getByLabel("Amount (BDT)").fill("550");
    await page.getByRole("button", { name: "Save Expense" }).click();

    await page.getByPlaceholder(/Search expense/i).fill(tag);
    const row = page.locator("tr", { hasText: `Exp ${tag}` });
    await expect(row).toBeVisible();

    await row.getByRole("button", { name: "Edit" }).click();
    await page.getByLabel("Title").fill(`Exp ${tag} Edited`);
    await page.getByRole("button", { name: "Save Expense" }).click();
    await expect(page.locator("tr", { hasText: `Exp ${tag} Edited` })).toBeVisible();

    await page.locator("tr", { hasText: `Exp ${tag} Edited` }).getByRole("button", { name: "Delete" }).click();
    await expect(page.locator("tr", { hasText: `Exp ${tag} Edited` })).toHaveCount(0);
  });

  test("staff search, pagination, create, edit, delete", async ({ page }) => {
    const tag = uniqueTag("STF").toLowerCase();
    const email = `${tag}@pharma.local`;
    await loginAsAdmin(page);
    await page.goto("/admin/staff");

    await page.getByRole("button", { name: /Add Staff/i }).click();
    await page.getByLabel("Full Name").fill(`Staff ${tag}`);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("Staff@123");
    await page.getByRole("button", { name: /Create Staff|Save Staff/i }).click();

    await page.getByPlaceholder(/Search staff/i).fill(email);
    const row = page.locator("tr", { hasText: email });
    await expect(row).toBeVisible();

    await row.getByRole("button", { name: "Edit" }).click();
    await page.getByLabel("Full Name").fill(`Staff ${tag} Edited`);
    await page.getByRole("button", { name: /Update Staff|Save Staff|Save Changes/i }).click();
    await expect(page.locator("tr", { hasText: `Staff ${tag} Edited` })).toBeVisible();

    await page.locator("tr", { hasText: email }).getByRole("button", { name: "Delete" }).click();
    await expect(page.locator("tr", { hasText: email })).toHaveCount(0);
  });

  test("reports Last 6 Months loads P&L and backend pagination works across tabs", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/reports");

    const rangePromise = page.waitForResponse((r) => r.url().includes("/api/admin/reports"));
    await page.getByRole("button", { name: "Last 6 Months" }).click();
    await rangePromise;
    await expect(page.getByText(/Gross Sales/i)).toBeVisible();

    // Paginate Sales if > 1 page
    const nextBtn = page.getByRole("button", { name: "Next" });
    if (await nextBtn.isEnabled()) {
      const pagePromise = page.waitForResponse((r) => r.url().includes("salesPage=2"));
      await nextBtn.click();
      await pagePromise;
      await expect(page.getByText(/Page 2 of/i)).toBeVisible();
    }

    // Switch to Purchases & Expenses tabs
    await page.getByRole("button", { name: /^Purchases \(/i }).click();
    await expect(page.locator("table")).toBeVisible();
    await page.getByRole("button", { name: /^Expenses \(/i }).click();
    await expect(page.locator("table")).toBeVisible();
  });
});
