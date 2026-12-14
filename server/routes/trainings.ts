import { Router } from "express";
import { verifyToken, isPetugasOrAdmin } from "../middleware";
import { trainingService } from "../services/trainingService";
import { handle } from "../utils/http";

const router = Router();
const staffOnly = [verifyToken, isPetugasOrAdmin];

// ---- Publik ----
router.get(
  "/",
  handle(() => trainingService.list(), "Gagal mengambil daftar pelatihan"),
);

router.get(
  "/:id",
  handle(
    (req) => trainingService.getById(req.params.id),
    "Gagal mengambil detail pelatihan",
  ),
);

// ---- Petugas & Admin: program ----
router.post(
  "/",
  ...staffOnly,
  handle(
    (req) => trainingService.create(req.body),
    "Gagal menyimpan pelatihan",
    201,
  ),
);

router.put(
  "/:id",
  ...staffOnly,
  handle(
    (req) => trainingService.update(req.params.id, req.body),
    "Gagal memperbarui pelatihan",
  ),
);

router.delete("/:id", ...staffOnly, (_req, res) => {
  res.status(400).json({
    message:
      "Program pelatihan utama Sentra Halal (Juleha, Auditor, Penyelia, Pendamping) bersifat tetap dan tidak dapat dihapus. Anda dapat mengatur jadwal batch atau pilihan paket pelatihannya.",
  });
});

// ---- Petugas & Admin: batch ----
router.post(
  "/:id/batches",
  ...staffOnly,
  handle(
    (req) => trainingService.addBatch(req.params.id, req.body),
    "Gagal menyimpan batch",
  ),
);

router.put(
  "/:id/batches/:batchId",
  ...staffOnly,
  handle(
    (req) =>
      trainingService.updateBatch(req.params.id, req.params.batchId, req.body),
    "Gagal memperbarui batch",
  ),
);

router.delete(
  "/:id/batches/:batchId",
  ...staffOnly,
  handle(
    (req) => trainingService.deleteBatch(req.params.id, req.params.batchId),
    "Gagal menghapus batch",
  ),
);

export default router;
