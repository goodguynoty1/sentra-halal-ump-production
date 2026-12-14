import 'dotenv/config';
import mongoose, { Schema } from 'mongoose';

export interface IGalleryItem {
  _id: string;
  label: string;
  url: string;
  createdAt?: string;
}

const GallerySchema = new Schema<IGalleryItem>({
  label: { type: String, required: true },
  url: { type: String, required: true },
  createdAt: { type: String, default: () => new Date().toISOString() }
});

const isMongoEnabled = !!process.env.MONGODB_URI;

export const MongoGallery = isMongoEnabled
  ? (mongoose.models.Gallery as mongoose.Model<IGalleryItem>) || mongoose.model<IGalleryItem>('Gallery', GallerySchema)
  : null;
