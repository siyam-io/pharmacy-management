import { NextResponse } from "next/server";
import { handleSslcommerzAbort } from "@/services/sslcommerz-callback.service";

export async function POST(request: Request) {
  const formData = await request.formData();
  const raw = Object.fromEntries(formData.entries()) as Record<string, unknown>;
  const tranId = String(raw.tran_id ?? "");

  const result = await handleSslcommerzAbort(tranId, "CANCELLED", raw);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const invoice = result.invoiceNo ? `&invoice=${encodeURIComponent(result.invoiceNo)}` : "";

  return NextResponse.redirect(
    new URL(`/order-confirmation?status=cancelled${invoice}`, appUrl),
    303
  );
}
