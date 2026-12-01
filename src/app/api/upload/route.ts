/**
 * POST /api/upload  (form field "file")
 * Uploads a profile or project image to Cloudinary and returns { url }.
 */
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { cloudinaryReady, uploadImage } from "@/lib/cloudinary";
import { rateLimit } from "@/lib/rate-limit";

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: Request) {
  // 1. Only logged-in users may upload.
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return NextResponse.json({ error: "Log in to upload images." }, { status: 401 });

  if (!cloudinaryReady) {
    return NextResponse.json(
      { error: "Image upload is not set up yet. Add the CLOUDINARY_* keys to .env.local." },
      { status: 503 },
    );
  }

  // 2. At most 30 uploads per hour per user.
  const limit = await rateLimit(`upload:${session.user.id}`, 30, 60 * 60);
  if (!limit.ok) return NextResponse.json({ error: "Too many uploads. Try again in an hour." }, { status: 429 });

  // 3. Check the file. (formData() throws if the request is not a form upload.)
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Use a JPG, PNG, WebP or GIF image." }, { status: 400 });
  }
  if (file.size > MAX_SIZE) return NextResponse.json({ error: "Image must be 2 MB or smaller." }, { status: 400 });

  // 4. Upload into a folder per user.
  try {
    const url = await uploadImage(file, `portfolio-builder/${session.user.id}`);
    return NextResponse.json({ url });
  } catch (error) {
    console.error("[upload] Cloudinary error:", error);
    return NextResponse.json({ error: "Upload failed. Try another image." }, { status: 500 });
  }
}
