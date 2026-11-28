import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiUnauthorized, apiNotFound } from "@/lib/api-response";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const goal = await prisma.savingsGoal.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!goal) return apiNotFound("Target tabungan");

  try {
    const body = await request.json();
    const updated = await prisma.savingsGoal.update({
      where: { id },
      data: {
        name: body.name,
        targetAmount: body.targetAmount,
        targetDate: body.targetDate ? new Date(body.targetDate) : undefined,
        icon: body.icon,
        color: body.color,
        isCompleted: body.isCompleted,
      },
    });
    return apiSuccess(updated);
  } catch (error) {
    return apiError("Gagal memperbarui target tabungan", 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const goal = await prisma.savingsGoal.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!goal) return apiNotFound("Target tabungan");

  await prisma.savingsGoal.delete({ where: { id } });
  return apiSuccess({ message: "Target tabungan berhasil dihapus" });
}
