import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAccountSchema } from "@/lib/validations";
import { apiSuccess, apiError, apiUnauthorized } from "@/lib/api-response";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const accounts = await prisma.account.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isArchived: "asc" }, { createdAt: "asc" }],
  });

  // Calculate real balance for each account
  const accountsWithBalance = await Promise.all(
    accounts.map(async (account) => {
      const [income, expense, transferIn, transferOut] = await Promise.all([
        prisma.transaction.aggregate({
          where: { accountId: account.id, type: "INCOME" },
          _sum: { amount: true },
        }),
        prisma.transaction.aggregate({
          where: { accountId: account.id, type: "EXPENSE" },
          _sum: { amount: true },
        }),
        prisma.transfer.aggregate({
          where: { toAccountId: account.id },
          _sum: { amount: true },
        }),
        prisma.transfer.aggregate({
          where: { fromAccountId: account.id },
          _sum: { amount: true },
        }),
      ]);

      const balance =
        Number(account.initialBalance) +
        Number(income._sum.amount ?? 0) -
        Number(expense._sum.amount ?? 0) +
        Number(transferIn._sum.amount ?? 0) -
        Number(transferOut._sum.amount ?? 0);

      return { ...account, balance };
    })
  );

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
