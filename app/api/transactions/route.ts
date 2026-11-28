import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createTransactionSchema } from "@/lib/validations";
import { apiSuccess, apiError, apiUnauthorized } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const categoryId = searchParams.get("categoryId");
  const accountId = searchParams.get("accountId");
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const search = searchParams.get("search");
  const limit = parseInt(searchParams.get("limit") ?? "50");
  const page = parseInt(searchParams.get("page") ?? "1");

  const where: Record<string, unknown> = { userId: session.user.id };
  if (type) where.type = type;
  if (categoryId) where.categoryId = categoryId;
  if (accountId) where.accountId = accountId;
  if (startDate || endDate) {
    where.date = {
      ...(startDate ? { gte: new Date(startDate) } : {}),
      ...(endDate ? { lte: new Date(endDate) } : {}),
    };
  }
  if (search) {
    where.description = { contains: search, mode: "insensitive" };
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: {
        category: true,
        account: true,
        attachment: true,
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: limit,
      skip: (page - 1) * limit,
    }),
    prisma.transaction.count({ where }),
  ]);

  return apiSuccess({ transactions, total, page, limit });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  try {
    const body = await request.json();
    const parsed = createTransactionSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Data tidak valid");
    }

    // Verify account ownership
    const account = await prisma.account.findFirst({
      where: { id: parsed.data.accountId, userId: session.user.id },
    });
    if (!account) return apiError("Akun tidak ditemukan", 404);

    // Verify category ownership
    const category = await prisma.category.findFirst({
      where: { id: parsed.data.categoryId, userId: session.user.id },
    });
    if (!category) return apiError("Kategori tidak ditemukan", 404);

    const transaction = await prisma.transaction.create({
      data: {
        userId: session.user.id,
        accountId: parsed.data.accountId,
        categoryId: parsed.data.categoryId,
        type: parsed.data.type,
        amount: parsed.data.amount,
        description: parsed.data.description,
        notes: parsed.data.notes,
        paymentMethod: parsed.data.paymentMethod,
        date: new Date(parsed.data.date),
      },
      include: { category: true, account: true },
    });

    return apiSuccess(transaction, 201);
  } catch (error) {
    console.error("Create transaction error:", error);
    return apiError("Gagal membuat transaksi", 500);
  }
}
