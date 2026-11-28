import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiUnauthorized, apiError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? "monthly"; // monthly | yearly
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

    const [income, expense, prevIncome, prevExpense, categoryBreakdown, accountBreakdown, transactions] = await Promise.all([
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

    const categoryDetails = await Promise.all(
      categoryBreakdown.map(async (cb) => {
        const cat = await prisma.category.findUnique({ where: { id: cb.categoryId } });
        return { category: cat, amount: Number(cb._sum.amount ?? 0) };
      })
    );

    const accountDetails = await Promise.all(
      accountBreakdown.map(async (ab) => {
        const acc = await prisma.account.findUnique({ where: { id: ab.accountId } });
        return { account: acc, amount: Number(ab._sum.amount ?? 0) };
      })
    );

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

    const monthlyData = await Promise.all(
      Array.from({ length: 12 }, (_, i) => {
        const monthStart = new Date(year, i, 1);
        const monthEnd = new Date(year, i + 1, 0, 23, 59, 59, 999);
        return Promise.all([
          prisma.transaction.aggregate({ where: { userId, type: "INCOME", date: { gte: monthStart, lte: monthEnd } }, _sum: { amount: true } }),
          prisma.transaction.aggregate({ where: { userId, type: "EXPENSE", date: { gte: monthStart, lte: monthEnd } }, _sum: { amount: true } }),
        ]).then(([inc, exp]) => ({
          month: i + 1,
          income: Number(inc._sum.amount ?? 0),
          expense: Number(exp._sum.amount ?? 0),
        }));
      })
    );

    const [totalIncome, totalExpense] = await Promise.all([
      prisma.transaction.aggregate({ where: { userId, type: "INCOME", date: { gte: startDate, lte: endDate } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: "EXPENSE", date: { gte: startDate, lte: endDate } }, _sum: { amount: true } }),
    ]);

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
