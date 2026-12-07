import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validations/checkout";
import { logActivity } from "@/services/audit.service";
import { createOnlineOrder } from "@/services/checkout.service";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checkout details" },
        { status: 400 }
      );
    }

    const blockedUser = await prisma.user.findUnique({
      where: { email: parsed.data.customerEmail.toLowerCase() },
      select: { isActive: true },
    });
    if (blockedUser && !blockedUser.isActive) {
      return NextResponse.json(
        { error: "This customer account is blocked from placing orders" },
        { status: 403 }
      );
    }

    const user = await getCurrentUser();
    const result = await createOnlineOrder(parsed.data, user?.id);
    await logActivity({
      actor: user ?? { name: parsed.data.customerName, email: parsed.data.customerEmail, role: "GUEST" },
      action: "ORDER_CREATE",
      entity: "Order",
      entityId: result.invoiceNo,
      summary: `Online order ${result.invoiceNo} (${parsed.data.paymentMethod}) placed by ${parsed.data.customerName}`,
      request,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Checkout failed. Please try again." }, { status: 500 });
  }
}
