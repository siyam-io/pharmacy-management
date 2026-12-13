import { expect, test } from "@playwright/test";
import { loginAsAdmin, trackPageErrors } from "./helpers";

test.describe("05 - Storefront Customer Shopping Flow & Stock Rollback", () => {
  test("all public storefront & policy pages render 200 with zero errors", async ({ page }) => {
    const errors = trackPageErrors(page);
    const paths = [
      "/",
      "/about",
      "/shop",
      "/services",
      "/contact",
      "/faq",
      "/health-blog",
      "/delivery-policy",
      "/return-policy",
      "/privacy-policy",
      "/terms",
    ];
    for (const p of paths) {
      const res = await page.goto(p);
      expect(res?.status(), `Failed route ${p}`).toBe(200);
    }
    expect(errors).toEqual([]);
  });

  test("shop piece vs strip cart, COD zone switching, checkout, and admin verification", async ({ page }) => {
    await page.goto("/shop");

    // Pick first IN-STOCK card that supports Piece/Strip toggle
    const card = page
      .locator("main div.rounded-lg")
      .filter({ has: page.getByRole("button", { name: /^Strip \(/i }) })
      .filter({ has: page.locator("button:not([disabled])", { hasText: "Add to Cart" }) })
      .first();
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: /^Piece$/i }).click();
    await card.getByRole("button", { name: /Add to Cart/i }).click();

    const closeCartBtn = page.getByRole("button", { name: "Close cart" });
    if (await closeCartBtn.isVisible().catch(() => false)) {
      await closeCartBtn.click();
    }

    await card.getByRole("button", { name: /^Strip \(/i }).click();
    await card.getByRole("button", { name: /Add to Cart/i }).click();

    // Open cart drawer if not already open & verify both Piece and Strip entries
    if (!(await page.getByText(/Your Cart \(2\)/i).isVisible().catch(() => false))) {
      await page.getByRole("button", { name: /Open shopping cart/i }).click();
    }
    await expect(page.getByText(/Your Cart \(2\)/i)).toBeVisible();
    await page.getByRole("link", { name: "Proceed to Checkout" }).click();
    await page.waitForURL("**/checkout");

    // Switch Inside Dhaka vs Outside Dhaka and verify charge changes
    const zoneSelect = page.getByLabel("Delivery Area");
    await zoneSelect.selectOption("INSIDE_DHAKA");
    await expect(page.getByText("COD Delivery Charge")).toBeVisible();
    await zoneSelect.selectOption("OUTSIDE_DHAKA");

    await page.getByLabel("Full Name").fill("E2E Store Customer");
    await page.getByLabel("Phone Number").fill("01711223344");
    await page.getByLabel("Email").fill("e2estore@example.com");
    await page.getByLabel("Shipping Address").fill("House 10, Road 5, Dhaka");
    await page.getByRole("button", { name: /Place Order/i }).click();

    await page.waitForURL(/\/order-confirmation/);
    const invoice = new URL(page.url()).searchParams.get("invoice");
    expect(invoice).toBeTruthy();

    // Verify ONLINE order in admin sales and delete to clean up & restore stock
    await loginAsAdmin(page);
    const salesRes = await page.request.get(`/api/admin/sales?search=${encodeURIComponent(invoice!)}`);
    expect(salesRes.ok()).toBeTruthy();
    const salesData = (await salesRes.json()) as {
      items: Array<{
        id: string;
        invoiceNo: string;
        deliveryZone: string | null;
        deliveryCharge: number;
        items: Array<{ unitMode: string; piecesDeducted: number }>;
      }>;
    };
    const order = salesData.items.find((s) => s.invoiceNo === invoice);
    expect(order).toBeTruthy();
    expect(order?.deliveryZone).toBe("OUTSIDE_DHAKA");
    expect(order?.deliveryCharge).toBeGreaterThan(0);
    expect(order?.items.some((i) => i.unitMode === "PIECE" && i.piecesDeducted === 1)).toBeTruthy();
    expect(order?.items.some((i) => i.unitMode === "STRIP" && i.piecesDeducted >= 1)).toBeTruthy();

    if (order) {
      const delRes = await page.request.delete(`/api/admin/sales/${order.id}`);
      expect(delRes.ok()).toBeTruthy();
    }
  });

  test("SSLCommerz cancel callback restores stock idempotently", async ({ page }) => {
    // Get a strip medicine from store API
    const medRes = await page.request.get("/api/store/medicines?pageSize=20");
    expect(medRes.ok()).toBeTruthy();
    const medData = (await medRes.json()) as {
      items: Array<{ id: string; name: string; availableStock: number; unitType: string; piecesPerStrip: number }>;
    };
    const med = medData.items.find((m) => !m.name.startsWith("TestMed") && m.availableStock >= 20);
    expect(med).toBeTruthy();
    const stockBefore = med!.availableStock;

    // Initiate SSLCommerz checkout
    const checkoutRes = await page.request.post("/api/store/checkout", {
      data: {
        customerName: "SSL Cancel Test",
        customerEmail: "sslcancel@example.com",
        customerPhone: "01799887766",
        shippingAddress: "Dhaka, Bangladesh",
        paymentMethod: "SSLCOMMERZ",
        deliveryZone: "INSIDE_DHAKA",
        items: [{ medicineId: med!.id, unitMode: "PIECE", quantity: 2 }],
      },
    });

    if (checkoutRes.status() === 502) {
      // Sandbox gateway unavailable in local test env: verify immediate rollback kept stock unchanged
      const medAfterFail = await page.request.get(`/api/store/medicines?pageSize=50`);
      const afterItem = ((await medAfterFail.json()) as { items: Array<{ id: string; availableStock: number }> }).items.find(
        (m) => m.id === med!.id
      );
      expect(afterItem?.availableStock).toBe(stockBefore);
      return;
    }

    expect(checkoutRes.ok()).toBeTruthy();
    const checkoutData = (await checkoutRes.json()) as { invoiceNo: string };

    // Verify stock deducted by 2
    const medDuring = await page.request.get(`/api/store/medicines?pageSize=50`);
    const duringItem = ((await medDuring.json()) as { items: Array<{ id: string; availableStock: number }> }).items.find(
      (m) => m.id === med!.id
    );
    expect(duringItem?.availableStock).toBe(stockBefore - 2);

    // Fetch transactionId from admin sales and trigger SSLCommerz cancel callback twice (idempotent check)
    await loginAsAdmin(page);
    const salesRes = await page.request.get(`/api/admin/sales?search=${encodeURIComponent(checkoutData.invoiceNo)}`);
    const salesData = (await salesRes.json()) as { items: Array<{ id: string; transactionId?: string | null }> };
    const order = salesData.items[0];
    expect(order?.transactionId).toBeTruthy();

    await page.request.post("/api/payment/sslcommerz/cancel", { form: { tran_id: order!.transactionId! } });
    await page.request.post("/api/payment/sslcommerz/cancel", { form: { tran_id: order!.transactionId! } });

    const medAfter = await page.request.get(`/api/store/medicines?pageSize=50`);
    const afterItem = ((await medAfter.json()) as { items: Array<{ id: string; availableStock: number }> }).items.find(
      (m) => m.id === med!.id
    );
    expect(afterItem?.availableStock).toBe(stockBefore);

    if (order?.id) {
      await page.request.delete(`/api/admin/sales/${order.id}`);
    }
  });

  test("shop backend filtering, price range, sorting, and mobile filter sheet", async ({ page }) => {
    const sortedRes = await page.request.get("/api/store/medicines?minPrice=10&maxPrice=200&sort=price_asc&inStock=true");
    expect(sortedRes.ok()).toBeTruthy();
    const sortedData = (await sortedRes.json()) as { items: Array<{ sellingPrice: number; availableStock: number }> };
    for (let i = 0; i < sortedData.items.length; i++) {
      expect(sortedData.items[i].sellingPrice).toBeGreaterThanOrEqual(10);
      expect(sortedData.items[i].sellingPrice).toBeLessThanOrEqual(200);
      expect(sortedData.items[i].availableStock).toBeGreaterThan(0);
      if (i > 0) {
        expect(sortedData.items[i].sellingPrice).toBeGreaterThanOrEqual(sortedData.items[i - 1].sellingPrice);
      }
    }

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/shop");
    await page.getByRole("button", { name: /Filters/i }).click();
    await expect(page.getByText("Filter Medicines")).toBeVisible();
    await page.getByPlaceholder("Min").fill("10");
    await page.getByPlaceholder("Max").fill("200");
    await page.getByRole("button", { name: "Apply Filters" }).click();
    await expect(page).toHaveURL(/minPrice=10/);
    await page.getByLabel("Sort medicines").selectOption("price_desc");
    await expect(page).toHaveURL(/sort=price_desc/);
  });
});
