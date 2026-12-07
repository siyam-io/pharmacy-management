import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations/auth";
import { setAuthCookie } from "@/lib/auth";
import { logActivity } from "@/services/audit.service";
import { AuthServiceError, loginUser } from "@/services/auth.service";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid credentials" },
        { status: 400 }
      );
    }

    const { user, token } = await loginUser(parsed.data);
    await setAuthCookie(token);
    await logActivity({
      actor: user,
      action: "AUTH_LOGIN",
      entity: "Auth",
      entityId: user.id,
      summary: `${user.name} (${user.role}) signed in`,
      request,
    });

    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Unable to sign in right now" },
      { status: 500 }
    );
  }
}
