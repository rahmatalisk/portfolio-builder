/**
 * Image uploads with Cloudinary (free plan).
 * The secret keys stay on the server; the browser never sees them.
 */
import "server-only";
import { v2 as cloudinary } from "cloudinary";

export const cloudinaryReady = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
);

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true, // always return https:// links
});

/** Deletes every image a user uploaded (their folder). Used when an account is deleted. */
export async function deleteUserImages(userId: string) {
  if (!cloudinaryReady) return;
  try {
    await cloudinary.api.delete_resources_by_prefix(`portfolio-builder/${userId}/`);
    await cloudinary.api.delete_folder(`portfolio-builder/${userId}`);
  } catch (error) {
    // Not fatal: the account is still deleted. Log it so it can be cleaned up by hand.
    console.error("[cloudinary] could not delete images of", userId, error);
  }
}

/** Uploads an image file and returns its public https URL. */
export async function uploadImage(file: File, folder: string) {
  // Turn the file into a "data URI" (text) that Cloudinary accepts.
  const bytes = Buffer.from(await file.arrayBuffer());
  const dataUri = `data:${file.type};base64,${bytes.toString("base64")}`;

  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "image",
    // Shrink huge photos so pages load fast (keeps the aspect ratio).
    transformation: [{ width: 1600, height: 1600, crop: "limit" }],
  });

  return result.secure_url;
}
