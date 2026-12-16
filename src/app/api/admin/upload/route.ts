import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/cloudinary";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const MEDICINE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const BRANDING_MIME_TYPES = new Set([
  ...MEDICINE_MIME_TYPES,
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

export async function POST(request: Request) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const formData = await request.formData();
    const file = formData.get("file");
    const rawFolder =
      searchParams.get("folder") ??
      (typeof formData.get("folder") === "string"
        ? (formData.get("folder") as string)
        : "medicines");
    const isBranding = rawFolder === "branding";
    const folder =
      rawFolder === "branding"
        ? "pharmacy/branding"
        : rawFolder === "categories"
          ? "pharmacy/categories"
          : "pharmacy/medicines";
    const allowedMimes = isBranding ? BRANDING_MIME_TYPES : MEDICINE_MIME_TYPES;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required" }, { status: 400 });
    }
    if (!allowedMimes.has(file.type)) {
      return NextResponse.json(
        { error: isBranding ? "Allowed formats: PNG, JPG, WEBP, SVG, ICO" : "Only JPG, PNG, and WEBP images are allowed" },
        { status: 400 }
      );
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "Image must be 2MB or smaller" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const secureUrl = await uploadImageToCloudinary(buffer, folder);
    return NextResponse.json({ url: secureUrl }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
  }
}
