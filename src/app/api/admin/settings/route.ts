import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { systemSettingsSchema } from "@/lib/validations/settings";
import {
  getSystemSettings,
  updateSystemSettings,
} from "@/services/settings.service";

const NO_STORE = { headers: { "Cache-Control": "no-store" } };

export async function GET() {
  const auth = await requireRole([Role.ADMIN]);
  if (auth.error) return auth.error;

  const settings = await getSystemSettings();
  return NextResponse.json({ settings }, NO_STORE);
}

async function handleUpdate(request: Request) {
  const auth = await requireRole([Role.ADMIN]);
  if (auth.error) return auth.error;

  try {
    const body: unknown = await request.json();
    const parsed = systemSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid settings" },
        { status: 400 }
      );
    }

    const settings = await updateSystemSettings(parsed.data);
    revalidateTag("system-settings", { expire: 0 });
    revalidatePath("/", "layout");
    revalidatePath("/admin", "layout");
    revalidatePath("/admin/settings");
    revalidatePath("/checkout");
    revalidatePath("/contact");
    return NextResponse.json({ settings }, NO_STORE);
  } catch (error) {
    console.error("[PATCH /api/admin/settings]", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  return handleUpdate(request);
}

export async function PATCH(request: Request) {
  return handleUpdate(request);
}
