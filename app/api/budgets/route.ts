import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createBudgetSchema } from "@/lib/validations";
import { apiSuccess, apiError, apiUnauthorized } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();
  const userId = session.user.id!;

  const { searchParams } = new URL(request.url);
  const month = parseInt(searchParams.get("month") ?? String(new Date().getMonth() + 1));
  const year = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()));

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59, 999);

  // Fetch budgets and all spent amounts in parallel — 1 groupBy replaces N aggregate queries
  const [budgets, spentByCategory] = await Promise.all([
    prisma.budget.findMany({
      where: { userId, month, year },
      include: { category: true },
    }),
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: { userId, type: "EXPENSE", date: { gte: startDate, lte: endDate } },
      _sum: { amount: true },
    }),
  ]);

  const spentMap = new Map(
    spentByCategory.map((r) => [r.categoryId, Number(r._sum.amount ?? 0)])
  );

  const budgetsWithSpent = budgets.map((budget) => {
    const spentAmount = spentMap.get(budget.categoryId) ?? 0;
    const budgetAmount = Number(budget.amount);
    return {
      ...budget,
      spent: spentAmount,
      remaining: budgetAmount - spentAmount,
      percentage: budgetAmount > 0 ? Math.round((spentAmount / budgetAmount) * 100) : 0,
    };
  });

  return apiSuccess(budgetsWithSpent);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  try {
    const body = await request.json();
    const parsed = createBudgetSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Data tidak valid");
    }

    const { categoryId, amount, month, year } = parsed.data;

    const category = await prisma.category.findFirst({
      where: { id: categoryId, userId: session.user.id, type: "EXPENSE" },
    });
    if (!category) return apiError("Kategori tidak ditemukan", 404);

    const budget = await prisma.budget.upsert({
      where: { userId_categoryId_month_year: { userId: session.user.id, categoryId, month, year } },
      create: { userId: session.user.id, categoryId, amount, month, year },
      update: { amount },
      include: { category: true },
    });

    return apiSuccess(budget, 201);
  } catch (error) {
    console.error("Create budget error:", error);
    return apiError("Gagal membuat anggaran", 500);
  }
}
