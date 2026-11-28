import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateAccountSchema } from "@/lib/validations";
import { apiSuccess, apiError, apiUnauthorized, apiNotFound, apiForbidden } from "@/lib/api-response";

async function getAccountOwned(id: string, userId: string) {
  return prisma.account.findFirst({ where: { id, userId } });
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const account = await getAccountOwned(id, session.user.id);
  if (!account) return apiNotFound("Akun");

  const [income, expense, transferIn, transferOut, transactions] = await Promise.all([
    prisma.transaction.aggregate({ where: { accountId: id, type: "INCOME" }, _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { accountId: id, type: "EXPENSE" }, _sum: { amount: true } }),
    prisma.transfer.aggregate({ where: { toAccountId: id }, _sum: { amount: true } }),
    prisma.transfer.aggregate({ where: { fromAccountId: id }, _sum: { amount: true } }),
    prisma.transaction.findMany({
      where: { accountId: id },
      include: { category: true },
      orderBy: { date: "desc" },
      take: 20,
    }),
  ]);

  const balance =
    Number(account.initialBalance) +
    Number(income._sum.amount ?? 0) -
    Number(expense._sum.amount ?? 0) +
    Number(transferIn._sum.amount ?? 0) -
    Number(transferOut._sum.amount ?? 0);

  return apiSuccess({ ...account, balance, recentTransactions: transactions });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const account = await getAccountOwned(id, session.user.id);
  if (!account) return apiNotFound("Akun");

  try {
    const body = await request.json();
    const parsed = updateAccountSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Data tidak valid");
    }

    const updated = await prisma.account.update({
      where: { id },
      data: parsed.data,
    });

    return apiSuccess(updated);
  } catch (error) {
    console.error("Update account error:", error);
    return apiError("Gagal memperbarui akun", 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const account = await getAccountOwned(id, session.user.id);
  if (!account) return apiNotFound("Akun");

  // Check for existing transactions
  const txCount = await prisma.transaction.count({ where: { accountId: id } });
  const transferCount = await prisma.transfer.count({
    where: { OR: [{ fromAccountId: id }, { toAccountId: id }] },
  });

  if (txCount > 0 || transferCount > 0) {
    return apiError("Akun tidak dapat dihapus karena memiliki riwayat transaksi. Arsipkan akun ini.", 409);
  }

  await prisma.account.delete({ where: { id } });
  return apiSuccess({ message: "Akun berhasil dihapus" });
}
