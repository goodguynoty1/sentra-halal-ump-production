import 'dotenv/config';
import mongoose, { Schema } from 'mongoose';

export interface INews {
  _id: string;
  title: string;
  slug: string;
  content: string;
  thumbnail: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

const NewsSchema = new Schema<INews>({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  content: { type: String, required: true },
  thumbnail: { type: String, required: true },
  category: { type: String, required: true },
  createdAt: { type: String, default: () => new Date().toISOString() },
  updatedAt: { type: String, default: () => new Date().toISOString() }
});

const isMongoEnabled = !!process.env.MONGODB_URI;

export const MongoNews = isMongoEnabled
  ? (mongoose.models.News as mongoose.Model<INews>) || mongoose.model<INews>('News', NewsSchema)
  : null;
