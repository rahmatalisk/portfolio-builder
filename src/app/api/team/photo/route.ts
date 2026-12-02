/**
 * POST /api/team/photo  (multipart form)
 * Sets or removes the profile photo of one team member ("Meet Group A").
 *
 * Fields: member (name), file (the image) or remove=1, code (team access code; admins do not need it).
 * The photo is saved on the member's card straight away and the new link is returned as { url }.
 *
 * This is a route and not a Server Action because Server Actions only accept 1 MB by
 * default, and photos can be up to 2 MB.
 */
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cloudinaryReady, uploadImage } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { checkTeamAccess } from "@/lib/team-access";
import { PHOTO_MAX_BYTES, PHOTO_TYPES, TEAM } from "@/lib/team";
import { TeamProfile } from "@/models/TeamProfile";

export async function POST(request: Request) {
  // formData() throws if the request is not a form upload.
  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Choose a photo to upload." }, { status: 400 });

  // 1. Admin, or the team access code (checked on the server, with a limit on tries).
  const access = await checkTeamAccess(String(form.get("code") ?? ""));
  if (!access.allowed) return NextResponse.json({ error: access.message }, { status: access.status });

  // 2. The member must already exist (one of the 8, or one an admin added).
  const member = String(form.get("member") ?? "").trim();
  await connectDB();
  if (!TEAM.some((m) => m.name === member) && !(await TeamProfile.exists({ member }))) {
    return NextResponse.json({ error: "Pick your name from the list first." }, { status: 400 });
  }

  // 3. Removing the photo needs no upload.
  if (form.get("remove") === "1") {
    await TeamProfile.updateOne({ member }, { $set: { photo: "" } }, { upsert: true });
    revalidatePath("/");
    return NextResponse.json({ url: "" });
  }

  // 4. Check the file.
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a photo to upload." }, { status: 400 });
  if (!PHOTO_TYPES.includes(file.type)) return NextResponse.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 400 });
  if (file.size > PHOTO_MAX_BYTES) return NextResponse.json({ error: "The photo must be 2 MB or smaller." }, { status: 400 });

  if (!cloudinaryReady) {
    return NextResponse.json({ error: "Image upload is not set up yet. Add the CLOUDINARY_* keys to .env.local." }, { status: 503 });
  }

  // 5. Upload to Cloudinary and keep the link on the member's card.
  try {
    const url = await uploadImage(file, "portfolio-builder/team");
    await TeamProfile.updateOne({ member }, { $set: { photo: url } }, { upsert: true });
    revalidatePath("/");
    return NextResponse.json({ url });
  } catch (error) {
    console.error("[team photo] upload error:", error);
    return NextResponse.json({ error: "Upload failed. Try another photo." }, { status: 500 });
  }
}
