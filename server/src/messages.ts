import mongoose from "mongoose";
import { Message, connect } from "./db.js";

/** Prints notes left through the contact form, newest first. */
await connect();
const notes = await Message.find().sort({ createdAt: -1 }).limit(100).lean();
for (const { name, email, message, createdAt } of notes) {
  console.log(`${createdAt.toLocaleString()}  ${name} <${email}>\n${message}\n`);
}
console.log(`${notes.length} notes`);
await mongoose.disconnect();
