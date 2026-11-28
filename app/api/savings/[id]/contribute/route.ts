import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { savingsContributionSchema } from "@/lib/validations";
import { apiSuccess, apiError, apiUnauthorized, apiNotFound } from "@/lib/api-response";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const goal = await prisma.savingsGoal.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!goal) return apiNotFound("Target tabungan");

  try {
    const body = await request.json();
    const parsed = savingsContributionSchema.safeParse({ ...body, goalId: id });
    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Data tidak valid");
    }

    const result = await prisma.$transaction(async (tx) => {
      const contribution = await tx.savingsContribution.create({
        data: {
          savingsGoalId: id,
          amount: parsed.data.amount,
          notes: parsed.data.notes,
          date: new Date(parsed.data.date),
        },
      });

      const newAmount = Number(goal.currentAmount) + Number(parsed.data.amount);
      const isCompleted = newAmount >= Number(goal.targetAmount);

      const updatedGoal = await tx.savingsGoal.update({
        where: { id },
        data: {
          currentAmount: newAmount,
          isCompleted,
        },
      });

      return { contribution, goal: updatedGoal };
    });

    return apiSuccess(result, 201);
  } catch (error) {
    console.error("Contribution error:", error);
    return apiError("Gagal menambah kontribusi", 500);
  }
}
