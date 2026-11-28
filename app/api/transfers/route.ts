import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createTransferSchema } from "@/lib/validations";
import { apiSuccess, apiError, apiUnauthorized } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  const transfers = await prisma.transfer.findMany({
    where: {
      userId: session.user.id,
      ...(startDate || endDate
        ? {
            date: {
              ...(startDate ? { gte: new Date(startDate) } : {}),
              ...(endDate ? { lte: new Date(endDate) } : {}),
            },
          }
        : {}),
    },
    include: { fromAccount: true, toAccount: true },
    orderBy: { date: "desc" },
  });

  return apiSuccess(transfers);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  try {
    const body = await request.json();
    const parsed = createTransferSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Data tidak valid");
    }

    const { fromAccountId, toAccountId, amount, description, date } = parsed.data;

    // Verify both accounts belong to user
    const [fromAccount, toAccount] = await Promise.all([
      prisma.account.findFirst({ where: { id: fromAccountId, userId: session.user.id } }),
      prisma.account.findFirst({ where: { id: toAccountId, userId: session.user.id } }),
    ]);

    if (!fromAccount) return apiError("Akun sumber tidak ditemukan", 404);
    if (!toAccount) return apiError("Akun tujuan tidak ditemukan", 404);

    const transfer = await prisma.transfer.create({
      data: {
        userId: session.user.id,
        fromAccountId,
        toAccountId,
        amount,
        description,
        date: new Date(date),
      },
      include: { fromAccount: true, toAccount: true },
    });

    return apiSuccess(transfer, 201);
  } catch (error) {
    console.error("Create transfer error:", error);
    return apiError("Gagal melakukan transfer", 500);
  }
}
