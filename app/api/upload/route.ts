import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uploadReceipt, deleteReceipt } from "@/lib/cloudinary";
import { apiSuccess, apiError, apiUnauthorized, apiNotFound } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  try {
    const body = await request.json();
    const { transactionId, imageData } = body;

    if (!transactionId || !imageData) {
      return apiError("transactionId dan imageData wajib diisi");
    }

    // Verify transaction ownership
    const transaction = await prisma.transaction.findFirst({
      where: { id: transactionId, userId: session.user.id },
      include: { attachment: true },
    });
    if (!transaction) return apiNotFound("Transaksi");

    // Validate base64 image
    if (!imageData.startsWith("data:image/") && !imageData.startsWith("data:application/pdf")) {
      return apiError("Format file tidak didukung. Gunakan JPG, PNG, WebP, atau PDF.");
    }

    // Check file size (~5MB limit encoded)
    const sizeInBytes = (imageData.length * 3) / 4;
    if (sizeInBytes > 5 * 1024 * 1024) {
      return apiError("Ukuran file maksimal 5MB");
    }

    // Delete old attachment if exists
    if (transaction.attachment) {
      await deleteReceipt(transaction.attachment.publicId).catch(console.error);
      await prisma.attachment.delete({ where: { transactionId } });
    }

    // Upload to Cloudinary
    const uploaded = await uploadReceipt(imageData);

    const attachment = await prisma.attachment.create({
      data: {
        transactionId,
        publicId: uploaded.publicId,
        url: uploaded.url,
        format: uploaded.format,
        bytes: uploaded.bytes,
      },
    });

    return apiSuccess(attachment, 201);
  } catch (error) {
    console.error("Upload error:", error);
    return apiError("Gagal mengunggah file", 500);
  }
}

export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return apiUnauthorized();

  const { searchParams } = new URL(request.url);
  const transactionId = searchParams.get("transactionId");
  if (!transactionId) return apiError("transactionId wajib diisi");

  const transaction = await prisma.transaction.findFirst({
    where: { id: transactionId, userId: session.user.id },
    include: { attachment: true },
  });
  if (!transaction) return apiNotFound("Transaksi");
  if (!transaction.attachment) return apiError("Tidak ada lampiran pada transaksi ini");

  await deleteReceipt(transaction.attachment.publicId).catch(console.error);
  await prisma.attachment.delete({ where: { transactionId } });

  return apiSuccess({ message: "Lampiran berhasil dihapus" });
}
