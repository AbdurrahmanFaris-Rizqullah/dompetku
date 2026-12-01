import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiUnauthorized } from "@/lib/api-response";
import { formatRupiah, formatDate } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: session.user.id,
      ...(startDate || endDate
        ? {
            date: {
              ...(startDate ? { gte: new Date(startDate) } : {}),
              ...(endDate ? { lte: new Date(endDate) } : {}),
            },
          }
        : {}),
    },
    include: { category: true, account: true },
    orderBy: { date: "desc" },
    take: 5000, // reasonable cap to prevent memory spike on large datasets
  });

  const headers = ["Tanggal", "Deskripsi", "Kategori", "Akun", "Jenis", "Metode Pembayaran", "Jumlah"];
  const rows = transactions.map((tx) => [
    formatDate(tx.date),
    tx.description,
    tx.category.name,
    tx.account.name,
    tx.type === "INCOME" ? "Pemasukan" : "Pengeluaran",
    tx.paymentMethod.replace(/_/g, " "),
    formatRupiah(Number(tx.amount)),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const BOM = "\uFEFF";
  return new NextResponse(BOM + csvContent, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dompetku-export-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}
