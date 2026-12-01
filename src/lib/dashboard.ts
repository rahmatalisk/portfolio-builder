/**
 * Small queries shared by the dashboard and admin layouts.
 */
import "server-only";
import { connectDB } from "./db";
import { Message } from "@/models/Message";
import { Testimonial } from "@/models/Testimonial";

/** Number of unread contact messages. */
export async function countUnreadMessages(userId: string) {
  await connectDB();
  return Message.countDocuments({ userId, read: false });
}

/** Red counters in the sidebar: unread messages, testimonials to approve. */
export async function getNavBadges(userId: string) {
  await connectDB();
  const [messages, testimonials] = await Promise.all([
    Message.countDocuments({ userId, read: false }),
    Testimonial.countDocuments({ userId, status: "pending" }),
  ]);
  return { messages, testimonials };
}
