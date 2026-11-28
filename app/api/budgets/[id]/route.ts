import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiUnauthorized, apiNotFound } from "@/lib/api-response";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const budget = await prisma.budget.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!budget) return apiNotFound("Anggaran");

  await prisma.budget.delete({ where: { id } });
  return apiSuccess({ message: "Anggaran berhasil dihapus" });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const budget = await prisma.budget.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!budget) return apiNotFound("Anggaran");

  try {
    const { amount } = await request.json();
    const updated = await prisma.budget.update({
      where: { id },
      data: { amount: String(amount) },
      include: { category: true },
    });
    return apiSuccess(updated);
  } catch (error) {
    return apiError("Gagal memperbarui anggaran", 500);
  }
}
