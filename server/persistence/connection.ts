import "dotenv/config";
import mongoose from "mongoose";
import dns from "node:dns";

// Paksa DNS Google & Cloudflare
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Gagal cepat saat terputus, jangan menggantung
mongoose.set("bufferCommands", false);

export const isMongoEnabled = !!process.env.MONGODB_URI;

// Fallback ke file JSON hanya untuk pengembangan. Di production, data peserta (KTP, NIK)
// tidak boleh diam-diam pindah ke file lokal server. Aktifkan paksa dengan ALLOW_JSON_FALLBACK=true.
export const jsonFallbackAllowed =
  process.env.NODE_ENV !== "production" ||
  process.env.ALLOW_JSON_FALLBACK === "true";

export class DatabaseUnavailableError extends Error {
  constructor(message = "Database tidak tersedia.") {
    super(message);
    this.name = "DatabaseUnavailableError";
  }
}
export let isMongoActive = false;
let isSeedingMongo = false;

export const setSeedingState = (seeding: boolean) => {
  isSeedingMongo = seeding;
};
export const markMongoFailed = () => {
  isMongoActive = false;
};
export const canUseMongo = () =>
  isMongoEnabled &&
  (isMongoActive || isSeedingMongo) &&
  mongoose.connection.readyState === 1;

export async function connectDB() {
  if (!isMongoEnabled && !jsonFallbackAllowed) {
    throw new Error(
      "MONGODB_URI belum diisi. Di production, database MongoDB wajib dikonfigurasi.",
    );
  }
  if (!isMongoEnabled) {
    console.log(
      "[Database] No MONGODB_URI. Running on File-Based JSON Database Fallback.",
    );
    return;
  }
  console.log(
    "[Database] MongoDB connection URI detected. Initializing connection...",
  );
  try {
    await mongoose.connect(process.env.MONGODB_URI!, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log("[Database] Successfully connected to MongoDB Cluster.");
    isMongoActive = true;
  } catch (err: any) {
    isMongoActive = false;
    if (!jsonFallbackAllowed) {
      // Hentikan server: lebih baik gagal menyala (terlihat di dashboard hosting) daripada menyimpan ke file.
      throw new Error(`Gagal terhubung ke MongoDB: ${err.message}`);
    }
    console.error(
      "[Database] Failed to connect to MongoDB, switching to JSON fallback:",
      err.message,
    );
  }
}
