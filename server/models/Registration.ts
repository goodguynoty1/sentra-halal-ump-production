import "dotenv/config";
import mongoose, { Schema } from "mongoose";

export interface IRegistration {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  birthPlaceDate: string;
  address: string;
  province: string;
  city: string;
  nik?: string;
  education?: string;
  institution: string; // Used as 'Asal Instansi'
  trainingId: string;
  batchId: string;
  selectedPackage: string;
  buktiSertifikatPelatihanUrl?: string;

  pricePaid: number;
  uploadedDocuments: string[]; // URLs or base64 (now handles secure Cloudinary URLs)
  ktpUrl?: string;
  buktiBayarUrl?: string;
  buktiInstagramUrl?: string;
  buktiIjazahUrl?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

const RegistrationSchema = new Schema<IRegistration>({
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  birthPlaceDate: { type: String, required: true },
  address: { type: String, required: true },
  province: { type: String, required: true },
  city: { type: String, required: true },
  nik: { type: String, required: false },
  education: { type: String, required: false },
  institution: { type: String, required: true },
  trainingId: { type: String, required: true },
  batchId: { type: String, required: true },
  selectedPackage: { type: String, required: true },
  pricePaid: { type: Number, required: true },
  uploadedDocuments: { type: [String], default: [] },
  ktpUrl: { type: String, required: false },
  buktiBayarUrl: { type: String, required: false },
  buktiInstagramUrl: { type: String, required: false },
  buktiSertifikatPelatihanUrl: { type: String, default: "" },
  buktiIjazahUrl: { type: String, required: false },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  createdAt: { type: String, default: () => new Date().toISOString() },
});

const isMongoEnabled = !!process.env.MONGODB_URI;

export const MongoRegistration = isMongoEnabled
  ? (mongoose.models.Registration as mongoose.Model<IRegistration>) ||
    mongoose.model<IRegistration>("Registration", RegistrationSchema)
  : null;
