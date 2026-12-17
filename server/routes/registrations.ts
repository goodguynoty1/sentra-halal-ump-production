import { Router } from "express";
import {
  verifyToken,
  isAdmin,
  isPetugasOrAdmin,
  AuthenticatedRequest,
} from "../middleware";
import { registrationService } from "../services/registrationService";
import { handle, HttpError } from "../utils/http";

const router = Router();
const staffOnly = [verifyToken, isPetugasOrAdmin];

// Petugas & Admin
router.get(
  "/",
  ...staffOnly,
  handle(
    (req) =>
      registrationService.list({
        trainingId: req.query.trainingId as string | undefined,
        status: req.query.status as string | undefined,
      }),
    "Gagal memuat registrasi",
  ),
);

// Membuka dokumen pendaftar (KTP, ijazah, dll). Berkas bersifat privat, jadi hanya
// petugas/admin yang login yang bisa melihatnya, dan setiap pembukaan dicatat di log server.
router.get(
  "/:id/documents/:key",
  ...staffOnly,
  async (req: AuthenticatedRequest, res) => {
    try {
      const file = await registrationService.getDocument(
        req.params.id as string,
        req.params.key as string,
      );
      console.log(
        `[Audit] ${req.user?.username} (${req.user?.role}) membuka dokumen "${req.params.key}" registrasi ${req.params.id}`,
      );
      res.setHeader("Content-Type", file.mime);
      res.setHeader(
        "Content-Disposition",
        `inline; filename="dokumen.${file.ext}"`,
      );
      res.setHeader("Cache-Control", "private, no-store");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.send(file.buffer);
    } catch (err: any) {
      if (err instanceof HttpError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      console.error("[Documents] Error:", err);
      res.status(500).json({ message: "Gagal membuka dokumen." });
    }
  },
);

// Publik: peserta tidak perlu login
router.post(
  "/",
  handle(
    (req) => registrationService.create(req.body),
    "Gagal memproses pendaftaran",
    201,
  ),
);

router.put(
  "/:id/status",
  ...staffOnly,
  handle(
    (req) =>
      registrationService.updateStatus(
        req.params.id,
        req.body.status,
        req.body.note,
        (req as AuthenticatedRequest).user?.username,
      ),
    "Gagal memperbarui status registrasi",
  ),
);

// Admin saja
router.delete(
  "/:id",
  verifyToken,
  isAdmin,
  handle(
    (req) => registrationService.remove(req.params.id),
    "Gagal menghapus data",
  ),
);

export default router;
