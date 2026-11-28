import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

export async function uploadReceipt(
  base64Data: string,
  folder = "dompetku/receipts"
): Promise<{ publicId: string; url: string; format: string; bytes: number }> {
  const result = await cloudinary.uploader.upload(base64Data, {
    folder,
    resource_type: "image",
    allowed_formats: ["jpg", "jpeg", "png", "webp", "pdf"],
    max_bytes: 5 * 1024 * 1024, // 5MB
    transformation: [{ quality: "auto", fetch_format: "auto" }],
  });

  return {
    publicId: result.public_id,
    url: result.secure_url,
    format: result.format,
    bytes: result.bytes,
  };
}

export async function deleteReceipt(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}
