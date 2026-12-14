import 'dotenv/config';
import mongoose, { Schema } from 'mongoose';

export interface IStaff {
  _id: string;
  name: string;
  role: string;
  dept: string;
  image: string;
  createdAt?: string;
}

const StaffSchema = new Schema<IStaff>({
  name: { type: String, required: true },
  role: { type: String, required: true },
  dept: { type: String, required: true },
  image: { type: String, required: true },
  createdAt: { type: String, default: () => new Date().toISOString() }
});

const isMongoEnabled = !!process.env.MONGODB_URI;

export const MongoStaff = isMongoEnabled
  ? (mongoose.models.Staff as mongoose.Model<IStaff>) || mongoose.model<IStaff>('Staff', StaffSchema)
  : null;
