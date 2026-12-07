import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SAFE_USER_SELECT, signToken } from "@/lib/auth";
import type { LoginInput, RegisterInput } from "@/lib/validations/auth";
import type { SafeUser } from "@/types/auth";

export class AuthServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
  }
}

export async function loginUser(
  input: LoginInput
): Promise<{ user: SafeUser; token: string }> {
  const email = input.email.toLowerCase();
  const userRecord = await prisma.user.findUnique({ where: { email } });

  if (!userRecord) {
    throw new AuthServiceError("Invalid email or password", 401);
  }

  if (!userRecord.isActive) {
    throw new AuthServiceError("Your account has been deactivated", 403);
  }

  const isValid = await bcrypt.compare(input.password, userRecord.passwordHash);
  if (!isValid) {
    throw new AuthServiceError("Invalid email or password", 401);
  }

  const token = await signToken({
    sub: userRecord.id,
    email: userRecord.email,
    role: userRecord.role,
  });

  const { passwordHash: _removed, ...safeUser } = userRecord;
  void _removed;
  return { user: safeUser, token };
}

export async function registerCustomer(
  input: RegisterInput
): Promise<{ user: SafeUser; token: string }> {
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    throw new AuthServiceError("An account with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email,
      phone: input.phone || null,
      address: input.address || null,
      passwordHash,
      role: Role.CUSTOMER,
      isActive: true,
    },
    select: SAFE_USER_SELECT,
  });

  const token = await signToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  return { user, token };
}
