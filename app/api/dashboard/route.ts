import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiUnauthorized } from "@/lib/api-response";
import { getStartOfMonth, getEndOfMonth } from "@/lib/utils";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const userId = session.user.id;
  const now = new Date();
  const startOfMonth = getStartOfMonth(now);
  const endOfMonth = getEndOfMonth(now);

  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const startOfPrevMonth = getStartOfMonth(prevMonth);
  const endOfPrevMonth = getEndOfMonth(prevMonth);

  // Single parallel batch — no N+1
  const [
    accounts,
    currentIncome,
    currentExpense,
    prevIncome,
    prevExpense,
    recentTransactions,
    categoryExpenses,
    dailyData,
    // Aggregate all account balances in one query each instead of per-account
    allIncomeByAccount,
    allExpenseByAccount,
    allTransferInByAccount,
    allTransferOutByAccount,
  ] = await Promise.all([
    prisma.account.findMany({
      where: { userId, isArchived: false },
    }),

    prisma.transaction.aggregate({
      where: { userId, type: "INCOME", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),

    prisma.transaction.aggregate({
      where: { userId, type: "EXPENSE", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),

    prisma.transaction.aggregate({
      where: { userId, type: "INCOME", date: { gte: startOfPrevMonth, lte: endOfPrevMonth } },
      _sum: { amount: true },
    }),

    prisma.transaction.aggregate({
      where: { userId, type: "EXPENSE", date: { gte: startOfPrevMonth, lte: endOfPrevMonth } },
      _sum: { amount: true },
    }),

    prisma.transaction.findMany({
      where: { userId },
      include: { category: true, account: true },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 10,
    }),

    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: { userId, type: "EXPENSE", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
      take: 6,
    }),

    prisma.$queryRaw<{ day: string; income: number; expense: number }[]>`
      SELECT 
        DATE_TRUNC('day', date AT TIME ZONE 'Asia/Jakarta') as day,
        SUM(CASE WHEN type = 'INCOME' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END) as expense
      FROM transactions
      WHERE "userId" = ${userId}
        AND date >= ${startOfMonth}
        AND date <= ${endOfMonth}
      GROUP BY DATE_TRUNC('day', date AT TIME ZONE 'Asia/Jakarta')
      ORDER BY day ASC
    `,

    // All income grouped by accountId — replaces per-account queries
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
      where: {
        toAccount: { userId },
      },
      _sum: { amount: true },
    }),

    prisma.transfer.groupBy({
      by: ["fromAccountId"],
      where: {
        fromAccount: { userId },
      },
      _sum: { amount: true },
    }),
  ]);

  // Build lookup maps for O(1) access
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

  const totalBalance = accountsWithBalance.reduce((sum, a) => sum + a.balance, 0);

  // Fetch all needed categories in one query
  const categoryIds = categoryExpenses.map((ce) => ce.categoryId).filter(Boolean) as string[];
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryIds } },
  });
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const categoryDetails = categoryExpenses.map((ce) => ({
    category: ce.categoryId ? (categoryMap.get(ce.categoryId) ?? null) : null,
    amount: Number(ce._sum.amount ?? 0),
  }));

  return apiSuccess({
    totalBalance,
    thisMonthIncome: Number(currentIncome._sum.amount ?? 0),
    thisMonthExpense: Number(currentExpense._sum.amount ?? 0),
    prevMonthIncome: Number(prevIncome._sum.amount ?? 0),
    prevMonthExpense: Number(prevExpense._sum.amount ?? 0),
    accounts: accountsWithBalance,
    recentTransactions,
    categoryExpenses: categoryDetails,
    dailyData: dailyData.map((d) => ({
      day: d.day,
      income: Number(d.income),
      expense: Number(d.expense),
    })),
  });
}
