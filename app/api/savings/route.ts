import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSavingsGoalSchema } from "@/lib/validations";
import { apiSuccess, apiError, apiUnauthorized } from "@/lib/api-response";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const goals = await prisma.savingsGoal.findMany({
    where: { userId: session.user.id },
    include: {
      contributions: { orderBy: { date: "desc" }, take: 5 },
    },
    orderBy: { createdAt: "desc" },
  });

  return apiSuccess(goals);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  try {
    const body = await request.json();
    const parsed = createSavingsGoalSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Data tidak valid");
    }

    const goal = await prisma.savingsGoal.create({
      data: {
        userId: session.user.id,
        name: parsed.data.name,
        targetAmount: parsed.data.targetAmount,
        targetDate: parsed.data.targetDate ? new Date(parsed.data.targetDate) : null,
        icon: parsed.data.icon ?? "piggy-bank",
        color: parsed.data.color ?? "#35C99A",
      },
    });

    return apiSuccess(goal, 201);
  } catch (error) {
    console.error("Create savings goal error:", error);
    return apiError("Gagal membuat target tabungan", 500);
  }
}
