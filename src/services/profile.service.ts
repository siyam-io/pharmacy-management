import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SAFE_USER_SELECT } from "@/lib/auth";
import type {
  PasswordChangeInput,
  ProfileUpdateInput,
} from "@/lib/validations/auth";
import type { SafeUser } from "@/types/auth";

export class ProfileServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
  }
}

export async function updateProfile(
  userId: string,
  input: ProfileUpdateInput
): Promise<SafeUser> {
  return prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      phone: input.phone || null,
      address: input.address || null,
    },
    select: SAFE_USER_SELECT,
  });
}

export async function changePassword(
  userId: string,
  input: PasswordChangeInput
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });

  if (!user) {
    throw new ProfileServiceError("User not found", 404);
  }

  const matches = await bcrypt.compare(
    input.currentPassword,
    user.passwordHash
  );

  if (!matches) {
    throw new ProfileServiceError("Current password is incorrect", 400);
  }

  const passwordHash = await bcrypt.hash(input.newPassword, 12);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}
