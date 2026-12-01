import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAccountSchema } from "@/lib/validations";
import { apiSuccess, apiError, apiUnauthorized } from "@/lib/api-response";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const userId = session.user.id;

  // Single batch: fetch accounts + all aggregations in parallel
  const [
    accounts,
    allIncomeByAccount,
    allExpenseByAccount,
    allTransferInByAccount,
    allTransferOutByAccount,
  ] = await Promise.all([
    prisma.account.findMany({
      where: { userId },
      orderBy: [{ isArchived: "asc" }, { createdAt: "asc" }],
    }),

    // 4 groupBy queries replace 4N per-account aggregate queries
    prisma.transaction.groupBy({
      by: ["accountId"],
      where: { userId, type: "INCOME" },
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ["accountId"],
      where: { userId, type: "EXPENSE" },
      _sum: { amount: true },
    }),
    prisma.transfer.groupBy({
      by: ["toAccountId"],
      where: { toAccount: { userId } },
      _sum: { amount: true },
    }),
    prisma.transfer.groupBy({
      by: ["fromAccountId"],
      where: { fromAccount: { userId } },
      _sum: { amount: true },
    }),
  ]);

  // Build O(1) lookup maps
  const incomeMap = new Map(allIncomeByAccount.map((r) => [r.accountId, Number(r._sum.amount ?? 0)]));
  const expenseMap = new Map(allExpenseByAccount.map((r) => [r.accountId, Number(r._sum.amount ?? 0)]));
  const transferInMap = new Map(allTransferInByAccount.map((r) => [r.toAccountId, Number(r._sum.amount ?? 0)]));
  const transferOutMap = new Map(allTransferOutByAccount.map((r) => [r.fromAccountId, Number(r._sum.amount ?? 0)]));

  const accountsWithBalance = accounts.map((account) => {
    const balance =
      Number(account.initialBalance) +
      (incomeMap.get(account.id) ?? 0) -
      (expenseMap.get(account.id) ?? 0) +
      (transferInMap.get(account.id) ?? 0) -
      (transferOutMap.get(account.id) ?? 0);
    return { ...account, balance };
  });

  return apiSuccess(accountsWithBalance);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  try {
    const body = await request.json();
    const parsed = createAccountSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Data tidak valid");
    }

    const { name, type, initialBalance, color, icon } = parsed.data;

    const account = await prisma.account.create({
      data: {
        userId: session.user.id,
        name,
        type,
        initialBalance: initialBalance,
        color: color ?? "#3478F6",
        icon: icon ?? "wallet",
      },
    });

    return apiSuccess(account, 201);
  } catch (error) {
    console.error("Create account error:", error);
    return apiError("Gagal membuat akun", 500);
  }
}
