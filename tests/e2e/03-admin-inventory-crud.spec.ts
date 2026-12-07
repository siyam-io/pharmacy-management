import { expect, test } from "@playwright/test";
import { loginAsAdmin, uniqueTag } from "./helpers";

test.describe("03 - Admin Inventory CRUD (Categories, Medicines, Batches, Purchases)", () => {
  test("categories create, edit, delete", async ({ page }) => {
    const tag = uniqueTag("CAT");
    await loginAsAdmin(page);
    await page.goto("/admin/categories");

    await page.getByRole("button", { name: /Add Category/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByLabel("Category Name").fill(tag);
    await page.getByLabel("Description").fill("E2E test category");
    await expect(page.getByLabel("Category Name")).toHaveValue(tag);
    await page.getByRole("button", { name: "Create Category" }).click();

    const row = page.locator("tr", { hasText: tag });
    await expect(row).toBeVisible();

    await row.getByRole("button", { name: "Edit" }).click();
    const updatedName = `${tag}-UPD`;
    await page.getByLabel("Category Name").fill(updatedName);
    await page.getByRole("button", { name: /Save Changes|Create Category/i }).click();
    await expect(page.locator("tr", { hasText: updatedName })).toBeVisible();

    await page.locator("tr", { hasText: updatedName }).getByRole("button", { name: "Delete" }).click();
    await expect(page.locator("tr", { hasText: updatedName })).toHaveCount(0);
  });

  test("medicine create STRIP, search, edit, instant stock increase, and cleanup", async ({ page }) => {
    test.setTimeout(90000);
    const tag = uniqueTag("MED");
    await loginAsAdmin(page);
    await page.goto("/admin/medicines/new");

    await page.getByLabel("Medicine Name").fill(`TestMed ${tag}`);
    await page.getByLabel("Generic Name").fill("Paracetamol Test");
    await page.getByLabel("Manufacturer").fill("E2E Pharma");
    await page.getByLabel("SKU").fill(`SKU-${tag}`);
    await page.getByLabel("Unit Type").selectOption("STRIP");
    await page.getByLabel("Pieces per Strip").fill("10");
    await page.getByLabel("Selling Price (BDT)").fill("100");
    await page.getByRole("button", { name: /Save Medicine|Create Medicine/i }).click();

    await page.waitForURL("**/admin/medicines");
    await page.getByPlaceholder(/Search name, generic/i).fill(tag);

    const row = page.locator("tr", { hasText: `TestMed ${tag}` });
    await expect(row).toBeVisible();

    // Instant Stock Increase (+20 pieces)
    await row.getByRole("button", { name: "+ Stock" }).click();
    await page.getByLabel(/Add By/i).selectOption("PIECE");
    await page.getByLabel(/Quantity/i).fill("20");
    await page.getByRole("button", { name: /Add Stock/i }).click();
    await expect(row).toContainText("20");

    // Edit medicine
    await row.getByRole("link", { name: "Edit" }).click();
    await page.waitForURL("**/edit");
    await expect(page.getByRole("heading", { name: /Edit TestMed/i })).toBeVisible();
    await page.getByRole("textbox", { name: "Manufacturer" }).fill("E2E Pharma Updated");
    await page.getByRole("button", { name: "Save Medicine" }).click();
    await page.waitForURL("**/admin/medicines");

    // Cleanup: delete batch via API then delete medicine via UI
    const medRes = await page.request.get(`/api/admin/medicines?search=${encodeURIComponent(tag)}`);
    const medData = (await medRes.json()) as { items: Array<{ id: string }> };
    const medId = medData.items[0]?.id;
    if (medId) {
      const batchRes = await page.request.get(`/api/admin/batches?search=${encodeURIComponent(tag)}`);
      const batchData = (await batchRes.json()) as { items: Array<{ id: string; medicineId: string }> };
      for (const b of batchData.items.filter((x) => x.medicineId === medId)) {
        await page.request.delete(`/api/admin/batches/${b.id}`);
      }
      await page.request.delete(`/api/admin/medicines/${medId}`);
    }
  });

  test("stock & batches create, filter, instant +/- update, edit, delete", async ({ page }) => {
    const tag = uniqueTag("BAT");
    await loginAsAdmin(page);
    await page.goto("/admin/stock");

    await page.getByRole("button", { name: /Add Batch/i }).click();
    await page.getByLabel("Batch Number").fill(tag);
    await page.getByLabel("Expiry Date").fill("2027-12-31");
    await page.getByLabel("Quantity").fill("25");
    await page.getByLabel("Purchase Price (BDT)").fill("15");
    await page.getByRole("button", { name: /Save Batch|Add Batch/i }).last().click();
    await expect(page.getByText(/Batch added/i)).toBeVisible();

    await page.getByPlaceholder(/Search batch/i).fill(tag);
    const row = page.locator("tr", { hasText: tag });
    await expect(row).toBeVisible();
    await expect(row).toContainText("25");

    // Inline + button
    await row.getByRole("button", { name: "Increase stock" }).click();
    await expect(row).toContainText("26");

    // Edit batch
    await row.getByRole("button", { name: "Edit" }).click();
    await page.getByLabel("Quantity").fill("30");
    await page.getByRole("button", { name: /Save Changes|Save Batch/i }).click();
    await expect(row).toContainText("30");

    // Filter checks
    await page.getByRole("button", { name: /Expiring/i }).click();
    await page.getByRole("button", { name: /^Expired$/i }).click();
    await page.getByRole("button", { name: /^Healthy$/i }).click();
    await expect(row).toBeVisible();

    // Delete test batch
    await row.getByRole("button", { name: "Delete" }).click();
    await expect(page.locator("tr", { hasText: tag })).toHaveCount(0);
  });

  test("purchases create, edit, and delete with batch rollback", async ({ page }) => {
    const tag = uniqueTag("PUR");
    await loginAsAdmin(page);
    await page.goto("/admin/purchases");

    await page.getByRole("button", { name: /New Purchase/i }).click();
    await page.getByLabel("Note (Optional)").fill(`PO-${tag}`);
    await page.getByLabel("Batch #").fill(`PB-${tag}`);
    await page.getByLabel("Expiry").fill("2027-12-31");
    await page.getByLabel("Qty").fill("12");
    await page.getByLabel("Cost").fill("10");
    const createPromise = page.waitForResponse(
      (r) => r.url().includes("/api/admin/purchases") && r.request().method() === "POST"
    );
    await page.getByRole("button", { name: /Complete Purchase/i }).click();
    const createRes = await createPromise;
    expect(createRes.ok()).toBeTruthy();
    const createdBody = (await createRes.json()) as { purchase?: { invoiceNo?: string } };
    const invoiceNo = createdBody.purchase?.invoiceNo ?? "";
    expect(invoiceNo).toBeTruthy();

    await page.getByPlaceholder(/Search invoice/i).fill(invoiceNo);
    const row = page.locator("tr", { hasText: invoiceNo });
    await expect(row).toBeVisible();

    // Edit purchase
    await row.getByRole("button", { name: "Edit" }).click();
    await page.getByLabel("Note").fill("Updated E2E note");
    await page.getByRole("button", { name: /Save Changes/i }).click();
    await expect(page.getByText(/Purchase updated/i)).toBeVisible();

    // Delete the newly created purchase
    const delPromise = page.waitForResponse(
      (r) => r.url().includes("/api/admin/purchases/") && r.request().method() === "DELETE"
    );
    await row.getByRole("button", { name: "Delete" }).click();
    const delRes = await delPromise;
    expect(delRes.ok()).toBeTruthy();
    await expect(page.locator("tr", { hasText: invoiceNo })).toHaveCount(0);
  });
});
