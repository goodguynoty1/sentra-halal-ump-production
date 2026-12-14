import "dotenv/config";
import mongoose, { Schema } from "mongoose";

export interface IUser {
  _id: string;
  username: string;
  passwordHash: string;
  role: "admin" | "petugas";

  isProtected?: boolean;

  // Sesi (token) yang dibuat sebelum waktu ini dianggap tidak berlaku lagi.
  passwordChangedAt?: string;

  createdAt?: string;
}

const UserSchema = new Schema<IUser>({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "petugas"], default: "petugas" },
  isProtected: { type: Boolean, default: false },
  passwordChangedAt: { type: String, required: false },

  createdAt: { type: String, default: () => new Date().toISOString() },
});

const isMongoEnabled = !!process.env.MONGODB_URI;

export const MongoUser = isMongoEnabled
  ? (mongoose.models.User as mongoose.Model<IUser>) ||
    mongoose.model<IUser>("User", UserSchema)
  : null;
