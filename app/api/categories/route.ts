import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createCategorySchema } from "@/lib/validations";
import { apiSuccess, apiError, apiUnauthorized } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  const categories = await prisma.category.findMany({
    where: {
      userId: session.user.id,
      ...(type ? { type: type as "INCOME" | "EXPENSE" } : {}),
    },
    orderBy: [{ isDefault: "desc" }, { name: "asc" }],
  });

  return apiSuccess(categories);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  try {
    const body = await request.json();
    const parsed = createCategorySchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Data tidak valid");
    }

    const category = await prisma.category.create({
      data: {
        userId: session.user.id,
        ...parsed.data,
        icon: parsed.data.icon ?? "tag",
        color: parsed.data.color ?? "#3478F6",
      },
    });

    return apiSuccess(category, 201);
  } catch (error) {
    console.error("Create category error:", error);
    return apiError("Gagal membuat kategori", 500);
  }
}
