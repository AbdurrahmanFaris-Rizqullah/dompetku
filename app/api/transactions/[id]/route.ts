import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateTransactionSchema } from "@/lib/validations";
import { apiSuccess, apiError, apiUnauthorized, apiNotFound } from "@/lib/api-response";
import { deleteReceipt } from "@/lib/cloudinary";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const transaction = await prisma.transaction.findFirst({
    where: { id, userId: session.user.id },
    include: { category: true, account: true, attachment: true },
  });

  if (!transaction) return apiNotFound("Transaksi");
  return apiSuccess(transaction);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const existing = await prisma.transaction.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) return apiNotFound("Transaksi");

  try {
    const body = await request.json();
    const parsed = updateTransactionSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.errors[0]?.message ?? "Data tidak valid");
    }

    // Verify account and category ownership in parallel when changed
    const [account, category] = await Promise.all([
      parsed.data.accountId
        ? prisma.account.findFirst({ where: { id: parsed.data.accountId, userId: session.user.id } })
        : Promise.resolve(true),
      parsed.data.categoryId
        ? prisma.category.findFirst({ where: { id: parsed.data.categoryId, userId: session.user.id } })
        : Promise.resolve(true),
    ]);
    if (!account) return apiError("Akun tidak ditemukan", 404);
    if (!category) return apiError("Kategori tidak ditemukan", 404);

    const updated = await prisma.transaction.update({
      where: { id },
      data: {
        ...parsed.data,
        ...(parsed.data.date ? { date: new Date(parsed.data.date) } : {}),
      },
      include: { category: true, account: true, attachment: true },
    });

    return apiSuccess(updated);
  } catch (error) {
    console.error("Update transaction error:", error);
    return apiError("Gagal memperbarui transaksi", 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { id } = await params;
  const transaction = await prisma.transaction.findFirst({
    where: { id, userId: session.user.id },
    include: { attachment: true },
  });
  if (!transaction) return apiNotFound("Transaksi");

  await prisma.$transaction(async (tx) => {
    if (transaction.attachment) {
      await deleteReceipt(transaction.attachment.publicId).catch(console.error);
      await tx.attachment.delete({ where: { transactionId: id } });
    }
    await tx.transaction.delete({ where: { id } });
  });

  return apiSuccess({ message: "Transaksi berhasil dihapus" });
}
