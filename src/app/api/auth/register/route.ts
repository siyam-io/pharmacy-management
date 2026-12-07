import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validations/auth";
import { setAuthCookie } from "@/lib/auth";
import { logActivity } from "@/services/audit.service";
import { AuthServiceError, registerCustomer } from "@/services/auth.service";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration data" },
        { status: 400 }
      );
    }

    const { user, token } = await registerCustomer(parsed.data);
    await setAuthCookie(token);
    await logActivity({
      actor: user,
      action: "AUTH_REGISTER",
      entity: "Auth",
      entityId: user.id,
      summary: `New customer registered: ${user.name} (${user.email})`,
      request,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Unable to register account" },
      { status: 500 }
    );
  }
}
