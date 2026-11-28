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

  // Previous month range
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const startOfPrevMonth = getStartOfMonth(prevMonth);
  const endOfPrevMonth = getEndOfMonth(prevMonth);

  const [
    accounts,
    currentIncome,
    currentExpense,
    prevIncome,
    prevExpense,
    recentTransactions,
    categoryExpenses,
    dailyData,
  ] = await Promise.all([
    // All accounts
    prisma.account.findMany({
      where: { userId, isArchived: false },
    }),

    // This month income
    prisma.transaction.aggregate({
      where: { userId, type: "INCOME", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),

    // This month expense
    prisma.transaction.aggregate({
      where: { userId, type: "EXPENSE", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),

    // Previous month income
    prisma.transaction.aggregate({
      where: { userId, type: "INCOME", date: { gte: startOfPrevMonth, lte: endOfPrevMonth } },
      _sum: { amount: true },
    }),

    // Previous month expense
    prisma.transaction.aggregate({
      where: { userId, type: "EXPENSE", date: { gte: startOfPrevMonth, lte: endOfPrevMonth } },
      _sum: { amount: true },
    }),

    // Recent transactions
    prisma.transaction.findMany({
      where: { userId },
      include: { category: true, account: true },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 10,
    }),

    // Category breakdown for this month
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: { userId, type: "EXPENSE", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
      take: 6,
    }),

    // Daily data for this month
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
  ]);

  // Calculate total balance from all accounts
  const accountsWithBalance = await Promise.all(
    accounts.map(async (account) => {
      const [income, expense, transferIn, transferOut] = await Promise.all([
        prisma.transaction.aggregate({ where: { accountId: account.id, type: "INCOME" }, _sum: { amount: true } }),
        prisma.transaction.aggregate({ where: { accountId: account.id, type: "EXPENSE" }, _sum: { amount: true } }),
        prisma.transfer.aggregate({ where: { toAccountId: account.id }, _sum: { amount: true } }),
        prisma.transfer.aggregate({ where: { fromAccountId: account.id }, _sum: { amount: true } }),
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

  const totalBalance = accountsWithBalance.reduce((sum, a) => sum + a.balance, 0);

  // Category details
  const categoryDetails = await Promise.all(
    categoryExpenses.map(async (ce) => {
      const cat = await prisma.category.findUnique({ where: { id: ce.categoryId } });
      return { category: cat, amount: Number(ce._sum.amount ?? 0) };
    })
  );

  const thisMonthIncome = Number(currentIncome._sum.amount ?? 0);
  const thisMonthExpense = Number(currentExpense._sum.amount ?? 0);
  const prevMonthIncome = Number(prevIncome._sum.amount ?? 0);
  const prevMonthExpense = Number(prevExpense._sum.amount ?? 0);

  return apiSuccess({
    totalBalance,
    thisMonthIncome,
    thisMonthExpense,
    prevMonthIncome,
    prevMonthExpense,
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
