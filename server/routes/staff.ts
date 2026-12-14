import { Router, Request, Response } from "express";
import { dbService } from "../database";
import { verifyToken, isPetugasOrAdmin } from "../middleware";

const router = Router();

// GET /api/staff -> List all staff members
router.get("/", async (req: Request, res: Response) => {
  try {
    const list = await dbService.getStaff();
    res.json(list);
  } catch (err: any) {
    console.error("[API] Gagal memuat daftar pengurus:", err);
    res.status(500).json({ message: "Gagal memuat daftar pengurus." });
  }
});

// POST /api/staff -> Create a new staff member (Petugas or Admin)
router.post(
  "/",
  verifyToken,
  isPetugasOrAdmin,
  async (req: Request, res: Response) => {
    try {
      const { name, role, dept, image } = req.body ?? {};
      if (!name || !role || !dept || !image) {
        res
          .status(400)
          .json({
            message:
              "Harap lengkapi semua kolom isian (nama, jabatan, bagian, gambar).",
          });
        return;
      }
      if (
        [name, role, dept, image].some(
          (v) => typeof v !== "string" || v.length > 600,
        )
      ) {
        res.status(400).json({ message: "Format isian tidak valid." });
        return;
      }

      const newStaff = await dbService.createStaff({
        name: name.trim(),
        role: role.trim(),
        dept: dept.trim(),
        image: image.trim(),
      });

      res.status(201).json(newStaff);
    } catch (err: any) {
      console.error("[API] Gagal membuat pengurus baru:", err);
      res.status(500).json({ message: "Gagal membuat pengurus baru." });
    }
  },
);

// PUT /api/staff/:id -> Update staff details (Petugas or Admin)
router.put(
  "/:id",
  verifyToken,
  isPetugasOrAdmin,
  async (req: Request, res: Response) => {
    try {
      const { name, role, dept, image } = req.body ?? {};
      const staffId = req.params.id;
      if (
        [name, role, dept, image].some(
          (v) => v !== undefined && (typeof v !== "string" || v.length > 600),
        )
      ) {
        res.status(400).json({ message: "Format isian tidak valid." });
        return;
      }

      const updates: any = {};
      if (name) updates.name = name.trim();
      if (role) updates.role = role.trim();
      if (dept) updates.dept = dept.trim();
      if (image) updates.image = image.trim();

      const updated = await dbService.updateStaff(staffId, updates);
      if (!updated) {
        res.status(404).json({ message: "Pengurus tidak ditemukan." });
        return;
      }

      res.json(updated);
    } catch (err: any) {
      console.error("[API] Gagal memperbarui rincian pengurus:", err);
      res.status(500).json({ message: "Gagal memperbarui rincian pengurus." });
    }
  },
);

// DELETE /api/staff/:id -> Delete a staff member (Petugas or Admin)
router.delete(
  "/:id",
  verifyToken,
  isPetugasOrAdmin,
  async (req: Request, res: Response) => {
    try {
      const success = await dbService.deleteStaff(req.params.id);
      if (!success) {
        res.status(404).json({ message: "Pengurus tidak ditemukan." });
        return;
      }

      res.json({ message: "Pengurus berhasil dihapus." });
    } catch (err: any) {
      console.error("[API] Gagal menghapus pengurus:", err);
      res.status(500).json({ message: "Gagal menghapus pengurus." });
    }
  },
);

export default router;
