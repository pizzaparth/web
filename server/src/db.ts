import { createHash } from "node:crypto";
import mongoose, { Schema, model } from "mongoose";
import { content, type SiteContent } from "../../shared/content.js";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/parth_portfolio";

// Fail at once when the database is away, rather than leave a visitor waiting.
mongoose.set("bufferCommands", false);

const siteSchema = new Schema<{ _id: string; version: string; content: SiteContent }>(
  { _id: String, version: { type: String, required: true }, content: Schema.Types.Mixed },
  { timestamps: true },
);
export const Site = model("Site", siteSchema);

const messageSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 100 },
    email: { type: String, required: true, maxlength: 200 },
    message: { type: String, required: true, maxlength: 4000 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
export const Message = model("Message", messageSchema);

export const connect = () => mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });

/**
 * Copies shared/content.ts into MongoDB when that file has changed since the
 * last start. Edits made directly in the database stay until then.
 */
export async function syncContent() {
  const version = createHash("sha256").update(JSON.stringify(content)).digest("hex");
  const stored = await Site.findById("site").select("version").lean();
  if (stored?.version === version) return;
  await Site.findByIdAndUpdate("site", { version, content }, { upsert: true });
  console.log("Content copied to MongoDB");
}
