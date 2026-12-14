import 'dotenv/config';
import mongoose, { Schema } from 'mongoose';

export interface IContact {
  _id: string;
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'read';
  createdAt: string;
}

const ContactSchema = new Schema<IContact>({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['unread', 'read'], default: 'unread' },
  createdAt: { type: String, default: () => new Date().toISOString() }
});

const isMongoEnabled = !!process.env.MONGODB_URI;

export const MongoContact = isMongoEnabled
  ? (mongoose.models.Contact as mongoose.Model<IContact>) || mongoose.model<IContact>('Contact', ContactSchema)
  : null;
