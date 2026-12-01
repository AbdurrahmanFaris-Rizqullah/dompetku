import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiUnauthorized, apiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? "monthly";
  const month = parseInt(searchParams.get("month") ?? String(new Date().getMonth() + 1));
  const year = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()));

  const userId = session.user.id;

  if (type === "monthly") {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const prevStart = new Date(prevYear, prevMonth - 1, 1);
    const prevEnd = new Date(prevYear, prevMonth, 0, 23, 59, 59, 999);

    const [income, expense, prevIncome, prevExpense, categoryBreakdown, accountBreakdown, transactions] =
      await Promise.all([
        prisma.transaction.aggregate({ where: { userId, type: "INCOME", date: { gte: startDate, lte: endDate } }, _sum: { amount: true } }),
        prisma.transaction.aggregate({ where: { userId, type: "EXPENSE", date: { gte: startDate, lte: endDate } }, _sum: { amount: true } }),
        prisma.transaction.aggregate({ where: { userId, type: "INCOME", date: { gte: prevStart, lte: prevEnd } }, _sum: { amount: true } }),
        prisma.transaction.aggregate({ where: { userId, type: "EXPENSE", date: { gte: prevStart, lte: prevEnd } }, _sum: { amount: true } }),
        prisma.transaction.groupBy({
          by: ["categoryId"],
          where: { userId, type: "EXPENSE", date: { gte: startDate, lte: endDate } },
          _sum: { amount: true },
          orderBy: { _sum: { amount: "desc" } },
        }),
        prisma.transaction.groupBy({
          by: ["accountId"],
          where: { userId, date: { gte: startDate, lte: endDate } },
          _sum: { amount: true },
        }),
        prisma.transaction.findMany({
          where: { userId, date: { gte: startDate, lte: endDate } },
          include: { category: true, account: true },
          orderBy: { date: "desc" },
        }),
      ]);

    // Collect IDs, then fetch all categories and accounts in one query each
    const categoryIds = categoryBreakdown.map((cb) => cb.categoryId).filter(Boolean) as string[];
    const accountIds = accountBreakdown.map((ab) => ab.accountId);

    const [categories, accounts] = await Promise.all([
      prisma.category.findMany({ where: { id: { in: categoryIds } } }),
      prisma.account.findMany({ where: { id: { in: accountIds } } }),
    ]);

    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    const accountMap = new Map(accounts.map((a) => [a.id, a]));

    const categoryDetails = categoryBreakdown.map((cb) => ({
      category: cb.categoryId ? (categoryMap.get(cb.categoryId) ?? null) : null,
      amount: Number(cb._sum.amount ?? 0),
    }));

    const accountDetails = accountBreakdown.map((ab) => ({
      account: accountMap.get(ab.accountId) ?? null,
      amount: Number(ab._sum.amount ?? 0),
    }));

    return apiSuccess({
      type: "monthly",
      month,
      year,
      income: Number(income._sum.amount ?? 0),
      expense: Number(expense._sum.amount ?? 0),
      savings: Number(income._sum.amount ?? 0) - Number(expense._sum.amount ?? 0),
      prevIncome: Number(prevIncome._sum.amount ?? 0),
      prevExpense: Number(prevExpense._sum.amount ?? 0),
      categoryBreakdown: categoryDetails,
      accountBreakdown: accountDetails,
      transactions,
    });
  }

  if (type === "yearly") {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59, 999);

    // Replace 24 aggregate queries with a single $queryRaw grouped by month
    const [rawMonthlyData, totalIncome, totalExpense] = await Promise.all([
      prisma.$queryRaw<{ month: number; income: number; expense: number }[]>`
        SELECT
          EXTRACT(MONTH FROM date AT TIME ZONE 'Asia/Jakarta')::int AS month,
          SUM(CASE WHEN type = 'INCOME' THEN amount ELSE 0 END) AS income,
          SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END) AS expense
        FROM transactions
        WHERE "userId" = ${userId}
          AND date >= ${startDate}
          AND date <= ${endDate}
        GROUP BY EXTRACT(MONTH FROM date AT TIME ZONE 'Asia/Jakarta')
        ORDER BY month ASC
      `,
      prisma.transaction.aggregate({ where: { userId, type: "INCOME", date: { gte: startDate, lte: endDate } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: "EXPENSE", date: { gte: startDate, lte: endDate } }, _sum: { amount: true } }),
    ]);

    // Fill in months with no data as 0
    const monthlyMap = new Map(rawMonthlyData.map((r) => [r.month, r]));
    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const m = i + 1;
      const row = monthlyMap.get(m);
      return {
        month: m,
        income: row ? Number(row.income) : 0,
        expense: row ? Number(row.expense) : 0,
      };
    });

    const highestIncomeMonth = monthlyData.reduce((a, b) => (a.income > b.income ? a : b));
    const highestExpenseMonth = monthlyData.reduce((a, b) => (a.expense > b.expense ? a : b));

    return apiSuccess({
      type: "yearly",
      year,
      totalIncome: Number(totalIncome._sum.amount ?? 0),
      totalExpense: Number(totalExpense._sum.amount ?? 0),
      annualSavings: Number(totalIncome._sum.amount ?? 0) - Number(totalExpense._sum.amount ?? 0),
      monthlyData,
      highestIncomeMonth,
      highestExpenseMonth,
    });
  }

  return apiError("Tipe laporan tidak valid");
}
