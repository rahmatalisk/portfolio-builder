/**
 * Testimonials.
 *  - submitTestimonial: anyone with the secret link can send one (starts "pending").
 *  - setTestimonialStatus / deleteTestimonial: the owner approves, hides or deletes.
 *  - newTestimonialLink: makes a new secret link; the old one stops working.
 */
"use server";

import { randomBytes } from "node:crypto";
import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { connectDB } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp, hashIp } from "@/lib/request";
import { requireUser } from "@/lib/session";
import { findUserById } from "@/lib/users";
import { fieldErrors, testimonialSchema } from "@/lib/validations";
import { Portfolio } from "@/models/Portfolio";
import { Testimonial } from "@/models/Testimonial";

export type TestimonialState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  values?: { name: string; role: string; message: string };
};

export async function submitTestimonial(
  token: string,
  _previous: TestimonialState,
  formData: FormData,
): Promise<TestimonialState> {
  if (formData.get("website")) return { status: "success" }; // honeypot: a bot filled the hidden field

  // Server Action arguments come from the browser and could be objects like
  // { "$ne": "" } (a MongoDB operator). Only accept a real 32-character token.
  if (typeof token !== "string" || !/^[a-f0-9]{32}$/.test(token)) {
    return { status: "error", message: "This link no longer works. Ask for a new one." };
  }

  const values = {
    name: String(formData.get("name") ?? ""),
    role: String(formData.get("role") ?? ""),
    message: String(formData.get("message") ?? ""),
  };
  const parsed = testimonialSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields.", errors: fieldErrors(parsed.error), values };
  }

  await connectDB();
  const portfolio = await Portfolio.findOne({ testimonialToken: token }).select({ userId: 1 }).lean();
  const owner = portfolio ? await findUserById(portfolio.userId) : null;
  if (!portfolio || !owner || owner.banned) {
    return { status: "error", message: "This link no longer works. Ask for a new one.", values };
  }

  // 3 testimonials per visitor per hour is plenty.
  const limit = await rateLimit(`testimonial:${hashIp(getClientIp(await headers()))}`, 3, 60 * 60);
  if (!limit.ok) return { status: "error", message: "Too many submissions. Try again later.", values };

  await Testimonial.create({ userId: portfolio.userId, ...parsed.data }); // status: "pending"
  return { status: "success" };
}

export async function setTestimonialStatus(id: string, status: "approved" | "rejected" | "pending") {
  const user = await requireUser();
  if (!isValidObjectId(id) || !["approved", "rejected", "pending"].includes(status)) return;

  await connectDB();
  await Testimonial.updateOne({ _id: id, userId: user.id }, { $set: { status } });
  revalidatePath("/dashboard", "layout");
}

export async function deleteTestimonial(id: string) {
  const user = await requireUser();
  if (!isValidObjectId(id)) return;

  await connectDB();
  await Testimonial.deleteOne({ _id: id, userId: user.id });
  revalidatePath("/dashboard", "layout");
}

export async function newTestimonialLink() {
  const user = await requireUser();
  await connectDB();
  await Portfolio.updateOne({ userId: user.id }, { $set: { testimonialToken: randomBytes(16).toString("hex") } });
  revalidatePath("/dashboard/testimonials");
}
