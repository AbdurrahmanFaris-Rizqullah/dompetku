import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiUnauthorized, apiNotFound } from "@/lib/api-response";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const transfer = await prisma.transfer.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!transfer) return apiNotFound("Transfer");

  await prisma.transfer.delete({ where: { id } });
  return apiSuccess({ message: "Transfer berhasil dihapus" });
}
