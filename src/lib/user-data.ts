/**
 * Deletes everything our app stores for one user (not the account itself).
 * Used when a user deletes their own account, and when an admin deletes a user.
 */
import "server-only";
import { deleteUserImages } from "./cloudinary";
import { connectDB } from "./db";
import { AiUsage } from "@/models/AiUsage";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";
import { Message } from "@/models/Message";
import { Portfolio } from "@/models/Portfolio";
import { Post } from "@/models/Post";
import { Testimonial } from "@/models/Testimonial";

export async function deleteUserData(userId: string) {
  // Safety net: anything other than a plain id could match other users' data.
  if (typeof userId !== "string" || !userId) throw new Error("deleteUserData needs a user id");

  await connectDB();
  await Promise.all([
    Portfolio.deleteMany({ userId }),
    Message.deleteMany({ userId }),
    Testimonial.deleteMany({ userId }),
    Post.deleteMany({ userId }),
    AnalyticsEvent.deleteMany({ userId }),
    AiUsage.deleteMany({ userId }),
    deleteUserImages(userId), // uploaded photos and screenshots on Cloudinary
  ]);
}
