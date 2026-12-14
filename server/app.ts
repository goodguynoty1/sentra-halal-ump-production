import express, { NextFunction, Request, Response } from "express";

import authRouter from "./routes/auth";
import newsRouter from "./routes/news";
import trainingsRouter from "./routes/trainings";
import registrationsRouter from "./routes/registrations";
import contactsRouter from "./routes/contacts";
import uploadRouter, { uploadRateLimit } from "./routes/upload";
import usersRouter from "./routes/users";
import staffRouter from "./routes/staff";
import galleryRouter from "./routes/gallery";

import { securityHeaders, resolveTrustProxy } from "./lib/securityHeaders";
import { limiters } from "./lib/rateLimit";

/**
 * Aplikasi Express (middleware + API). Dipisah dari server.ts supaya bisa diuji
 * tanpa menjalankan Vite, dan supaya semua pengaturan keamanan ada di satu tempat.
 */
export const app = express();

app.disable("x-powered-by");
// Jumlah proxy hosting di depan aplikasi (agar rate limit membaca IP pengunjung yang benar).
app.set("trust proxy", resolveTrustProxy());
app.use(securityHeaders());

// Batas ukuran data. Hanya /api/upload yang boleh besar (berkas Base64, maksimal 5MB asli).
// Pembatas unggahan dipasang SEBELUM body dibaca.
app.use("/api/upload", uploadRateLimit, express.json({ limit: "8mb" }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Pembatas permintaan untuk endpoint publik/sensitif
app.use("/api/auth/login", limiters.loginPerIp, limiters.loginPerAccount);
app.use("/api/registrations", limiters.registration);
app.use("/api/contacts", limiters.contact);

app.use("/api/auth", authRouter);
app.use("/api/news", newsRouter);
app.use("/api/trainings", trainingsRouter);
app.use("/api/registrations", registrationsRouter);
app.use("/api/contacts", contactsRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/users", usersRouter);
app.use("/api/staff", staffRouter);
app.use("/api/gallery", galleryRouter);

// Alamat /api/... yang tidak ada -> JSON 404 (bukan halaman website).
app.use("/api", (_req: Request, res: Response) => {
  res.status(404).json({ message: "Endpoint tidak ditemukan." });
});

// Penanganan error terpusat: selalu JSON, tanpa membocorkan detail internal.
app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err);
  if (err?.type === "entity.too.large") {
    res.status(413).json({ message: "Ukuran data terlalu besar." });
    return;
  }
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ message: "Format data tidak valid." });
    return;
  }
  if (err?.name === "DatabaseUnavailableError") {
    res
      .status(503)
      .json({
        message: "Layanan sedang tidak tersedia. Coba lagi sebentar lagi.",
      });
    return;
  }
  console.error("[Server Error]", err);
  res.status(500).json({ message: "Terjadi kesalahan pada server." });
});
