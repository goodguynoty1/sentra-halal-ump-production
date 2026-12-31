import "dotenv/config";
import mongoose, { Schema } from "mongoose";

export interface IRegistration {
  _id: string;
  registrationCode?: string; // dibuat server; data lama (sebelum fitur ini) tidak punya
  fullName: string;
  email?: string; // tidak lagi diminta saat pendaftaran; data lama masih punya
  phone: string;
  birthPlace?: string; // tempat lahir (teks)
  birthDate?: string; // tanggal lahir, format YYYY-MM-DD
  birthPlaceDate?: string; // data lama: tempat & tanggal lahir dalam satu teks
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
  status: "pending" | "approved" | "rejected" | "revision"; // revision = menunggu perbaikan
  // Catatan INTERNAL untuk admin/petugas (alasan ditolak / data yang perlu diperbaiki). Tidak dikirim ke peserta.
  statusNote?: string;
  statusNoteBy?: string; // username petugas yang menulis catatan
  statusNoteAt?: string;
  createdAt: string;
}

const RegistrationSchema = new Schema<IRegistration>({
  // unique + sparse: kode tidak boleh kembar, tetapi data lama tanpa kode tetap aman
  registrationCode: {
    type: String,
    required: false,
    unique: true,
    sparse: true,
  },
  fullName: { type: String, required: true },
  email: { type: String, required: false },
  phone: { type: String, required: true },
  birthPlace: { type: String, required: false },
  birthDate: { type: String, required: false },
  birthPlaceDate: { type: String, required: false },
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
    enum: ["pending", "approved", "rejected", "revision"],
    default: "pending",
  },
  statusNote: { type: String, default: "" },
  statusNoteBy: { type: String, default: "" },
  statusNoteAt: { type: String, default: "" },
  createdAt: { type: String, default: () => new Date().toISOString() },
});

const isMongoEnabled = !!process.env.MONGODB_URI;

export const MongoRegistration = isMongoEnabled
  ? (mongoose.models.Registration as mongoose.Model<IRegistration>) ||
    mongoose.model<IRegistration>("Registration", RegistrationSchema)
  : null;
