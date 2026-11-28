import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { apiSuccess, apiError } from "@/lib/api-response";
import { DEFAULT_CATEGORIES } from "@/lib/default-data";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Data tidak valid");
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return apiError("Email sudah digunakan", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: { name, email, password: hashedPassword },
        select: { id: true, name: true, email: true },
      });

      // Seed default categories for new user
      await tx.category.createMany({
        data: DEFAULT_CATEGORIES.map((cat) => ({
          ...cat,
          userId: newUser.id,
          isDefault: true,
        })),
      });

      return newUser;
    });

    return apiSuccess({ id: user.id, name: user.name, email: user.email }, 201);
  } catch (error) {
    console.error("Register error:", error);
    return apiError("Terjadi kesalahan server", 500);
  }
}
