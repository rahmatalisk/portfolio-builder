/**
 * Inbox actions: mark a message read / unread, delete it.
 * The filter always includes `userId`, so users can only touch their OWN messages.
 */
"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Message } from "@/models/Message";

export async function setMessageRead(id: string, read: boolean) {
  const user = await requireUser();
  if (!isValidObjectId(id)) return;

  await connectDB();
  await Message.updateOne({ _id: id, userId: user.id }, { $set: { read: read === true } });
  revalidatePath("/dashboard", "layout"); // refresh the list and the unread badge
}

export async function deleteMessage(id: string) {
  const user = await requireUser();
  if (!isValidObjectId(id)) return;

  await connectDB();
  await Message.deleteOne({ _id: id, userId: user.id });
  revalidatePath("/dashboard", "layout");
}
