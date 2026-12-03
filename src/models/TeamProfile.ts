/**
 * TeamProfile model – what was saved on /dashboard/team/edit for one member of Group A.
 * One document per member; `member` is the name (one of the 8 in lib/team.ts,
 * or a member an admin added).
 */
import { Schema, deleteModel, model, models, type InferSchemaType, type Model } from "mongoose";

const TeamProfileSchema = new Schema(
  {
    member: { type: String, required: true, unique: true },
    studentId: { type: String, default: "" },
    phone: { type: String, default: "" },
    photo: { type: String, default: "" }, // https link to the profile photo (Cloudinary)
  },
  { timestamps: true },
);

export type TeamProfileDoc = InferSchemaType<typeof TeamProfileSchema>;

// In development this file is reloaded on every save, but Mongoose keeps the model it
// built the FIRST time. After the schema changes, the old model would silently drop the
// new fields (the profile photo was uploaded but never saved because of this).
// So in development we always build the model again from the current schema.
if (process.env.NODE_ENV !== "production" && models.TeamProfile) deleteModel("TeamProfile");

export const TeamProfile: Model<TeamProfileDoc> =
  (models.TeamProfile as Model<TeamProfileDoc>) ?? model<TeamProfileDoc>("TeamProfile", TeamProfileSchema);
