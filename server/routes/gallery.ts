import { Router, Request, Response } from "express";
import { dbService } from "../database";
import { verifyToken, isPetugasOrAdmin } from "../middleware";

const router = Router();

// GET /api/gallery -> List all gallery items
router.get("/", async (req: Request, res: Response) => {
  try {
    const list = await dbService.getGallery();
    res.json(list);
  } catch (err: any) {
    console.error("[API] Gagal memuat galeri:", err);
    res.status(500).json({ message: "Gagal memuat galeri." });
  }
});

// POST /api/gallery -> Create a new gallery item (Petugas or Admin)
router.post(
  "/",
  verifyToken,
  isPetugasOrAdmin,
  async (req: Request, res: Response) => {
    try {
      const { label, url } = req.body ?? {};
      if (!label || !url) {
        res
          .status(400)
          .json({
            message:
              "Harap lengkapi semua kolom isian (label/keterangan, URL gambar).",
          });
        return;
      }
      if ([label, url].some((v) => typeof v !== "string" || v.length > 600)) {
        res.status(400).json({ message: "Format isian tidak valid." });
        return;
      }

      const newItem = await dbService.createGalleryItem({
        label: label.trim(),
        url: url.trim(),
      });

      res.status(201).json(newItem);
    } catch (err: any) {
      console.error("[API] Gagal menambah item galeri:", err);
      res.status(500).json({ message: "Gagal menambah item galeri." });
    }
  },
);

// PUT /api/gallery/:id -> Update gallery item details (Petugas or Admin)
router.put(
  "/:id",
  verifyToken,
  isPetugasOrAdmin,
  async (req: Request, res: Response) => {
    try {
      const { label, url } = req.body ?? {};
      const itemId = req.params.id;
      if (
        [label, url].some(
          (v) => v !== undefined && (typeof v !== "string" || v.length > 600),
        )
      ) {
        res.status(400).json({ message: "Format isian tidak valid." });
        return;
      }

      const updates: any = {};
      if (label) updates.label = label.trim();
      if (url) updates.url = url.trim();

      const updated = await dbService.updateGalleryItem(itemId, updates);
      if (!updated) {
        res.status(404).json({ message: "Item galeri tidak ditemukan." });
        return;
      }

      res.json(updated);
    } catch (err: any) {
      console.error("[API] Gagal memperbarui galeri:", err);
      res.status(500).json({ message: "Gagal memperbarui galeri." });
    }
  },
);

// DELETE /api/gallery/:id -> Delete a gallery item (Petugas or Admin)
router.delete(
  "/:id",
  verifyToken,
  isPetugasOrAdmin,
  async (req: Request, res: Response) => {
    try {
      const success = await dbService.deleteGalleryItem(req.params.id);
      if (!success) {
        res.status(404).json({ message: "Item galeri tidak ditemukan." });
        return;
      }

      res.json({ message: "Item galeri berhasil dihapus." });
    } catch (err: any) {
      console.error("[API] Gagal menghapus item galeri:", err);
      res.status(500).json({ message: "Gagal menghapus item galeri." });
    }
  },
);

export default router;
