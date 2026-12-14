import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { uploadToCloudinary } from "../lib/cloudinary";
import { validateUpload, sanitizeFileName } from "../lib/fileValidation";
import { createRateLimiter } from "../lib/rateLimit";
import { JWT_SECRET, getRequestToken } from "../middleware";

const router = Router();

/** True jika permintaan membawa token admin/petugas yang sah. */
function isStaffRequest(req: Request): boolean {
  const token = getRequestToken(req);
  if (!token) return false;
  try {
    const payload = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    }) as { role?: string };
    return payload.role === "admin" || payload.role === "petugas";
  } catch {
    return false;
  }
}

/**
 * Pembatas unggahan untuk pengunjung (peserta tidak perlu login): 30 berkas per jam per IP.
 * Admin/petugas yang sudah login tidak dibatasi. Dipasang di server/app.ts sebelum body dibaca.
 */
export const uploadRateLimit = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 30,
  methods: ["POST"],
  message: "Terlalu banyak unggahan dari jaringan ini.",
  skip: isStaffRequest,
});

/**
 * POST /api/upload
 * Menerima berkas (Base64), memvalidasi ISI berkasnya, lalu mengunggah ke Cloudinary.
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const { fileName, fileContent } = req.body ?? {};

    const check = validateUpload(fileContent);
    if (!check.ok) {
      res.status(400).json({ message: check.message });
      return;
    }

    // Nama dan tipe dibangun ulang dari hasil deteksi, bukan dari klaim klien.
    const safeName = sanitizeFileName(fileName, check.ext);

    // Peserta (tanpa login) hanya mengunggah dokumen pribadi -> disimpan PRIVAT.
    // Admin/petugas yang login mengunggah gambar situs (berita, galeri, staf) -> publik.
    const isPrivate = !isStaffRequest(req);
    const folder = isPrivate
      ? "sentra-halal-ump/private-documents"
      : check.kind === "document"
        ? "sentra-halal-ump/documents"
        : "sentra-halal-ump/images";

    const result = await uploadToCloudinary(check.dataUri, safeName, folder, {
      private: isPrivate,
    });

    res.status(200).json({
      message: result.isSimulated
        ? "Berkas berhasil dikompresi (Simulasi Fallback Sandbox)."
        : "Berkas berhasil diunggah ke Cloudinary.",
      url: result.url,
      fileName: safeName,
      isSimulated: result.isSimulated,
    });
  } catch (err: any) {
    console.error("[Upload Route] Error processing upload:", err);
    res
      .status(500)
      .json({ message: "Gagal memproses unggah berkas. Silakan coba lagi." });
  }
});

export default router;
