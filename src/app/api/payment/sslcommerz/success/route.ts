import { NextResponse } from "next/server";
import { handleSslcommerzSuccess } from "@/services/sslcommerz-callback.service";

export async function POST(request: Request) {
  const formData = await request.formData();
  const raw = Object.fromEntries(formData.entries()) as Record<string, unknown>;
  const tranId = String(raw.tran_id ?? "");
  const valId = String(raw.val_id ?? "");

  const result = await handleSslcommerzSuccess(tranId, valId, raw);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const status = result.ok ? "success" : "failed";
  const invoice = result.invoiceNo ? `&invoice=${encodeURIComponent(result.invoiceNo)}` : "";

  return NextResponse.redirect(
    new URL(`/order-confirmation?status=${status}${invoice}`, appUrl),
    303
  );
}
