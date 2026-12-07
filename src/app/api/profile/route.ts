import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  passwordChangeSchema,
  profileUpdateSchema,
} from "@/lib/validations/auth";
import {
  changePassword,
  ProfileServiceError,
  updateProfile,
} from "@/services/profile.service";
import { logActivity } from "@/services/audit.service";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      action?: "profile" | "password";
      [key: string]: unknown;
    };

    if (body.action === "password") {
      const parsed = passwordChangeSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid password data" },
          { status: 400 }
        );
      }
      await changePassword(user.id, parsed.data);
      await logActivity({ actor: user, action: "PASSWORD_CHANGE", entity: "Profile", entityId: user.id, summary: `${user.name} changed password`, request });
      return NextResponse.json({ message: "Password updated successfully" });
    }

    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    const updated = await updateProfile(user.id, parsed.data);
    await logActivity({ actor: user, action: "PROFILE_UPDATE", entity: "Profile", entityId: user.id, summary: `${user.name} updated profile details`, request });
    return NextResponse.json({ user: updated });
  } catch (error) {
    if (error instanceof ProfileServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
