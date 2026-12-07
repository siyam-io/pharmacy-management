import { NextResponse } from "next/server";
import {
  handleSslcommerzAbort,
  handleSslcommerzSuccess,
} from "@/services/sslcommerz-callback.service";

export async function POST(request: Request) {
  const formData = await request.formData();
  const raw = Object.fromEntries(formData.entries()) as Record<string, unknown>;
  const tranId = String(raw.tran_id ?? "");
  const valId = String(raw.val_id ?? "");
  const status = String(raw.status ?? "");

  if (status === "VALID" || status === "VALIDATED") {
    await handleSslcommerzSuccess(tranId, valId, raw);
  } else if (status === "FAILED" || status === "CANCELLED") {
    await handleSslcommerzAbort(tranId, status, raw);
  }

  return NextResponse.json({ received: true });
}
