import { Router, Request, Response } from "express";
import { dbService } from "../database";
import { verifyToken, isAdmin } from "../middleware";

const router = Router();

// GET /api/contacts -> Retrieve contact messages (Admin only)
router.get("/", verifyToken, isAdmin, async (req: Request, res: Response) => {
  try {
    const list = await dbService.getContacts();
    res.json(list);
  } catch (err: any) {
    console.error("[API] Gagal memuat pesan:", err);
    res.status(500).json({ message: "Gagal memuat pesan." });
  }
});

// POST /api/contacts -> Submit a contact message (Public)
router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, email, message } = req.body ?? {};
    if (!name || !email || !message) {
      res
        .status(400)
        .json({ message: "Nama, email, dan isi pesan wajib diisi." });
      return;
    }
    if (
      [name, email, message].some((v) => typeof v !== "string") ||
      name.length > 100 ||
      email.length > 150 ||
      message.length > 5000 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      res
        .status(400)
        .json({
          message:
            "Periksa kembali isian Anda (email harus valid dan pesan tidak terlalu panjang).",
        });
      return;
    }

    const newContact = await dbService.createContact({ name, email, message });
    res.status(201).json(newContact);
  } catch (err: any) {
    console.error("[API] Gagal mengirim pesan:", err);
    res.status(500).json({ message: "Gagal mengirim pesan." });
  }
});

// PUT /api/contacts/:id/status -> Mark messages as read/unread (Admin only)
router.put(
  "/:id/status",
  verifyToken,
  isAdmin,
  async (req: Request, res: Response) => {
    try {
      const { status } = req.body;
      if (!status || !["unread", "read"].includes(status)) {
        res.status(400).json({ message: "Status pesan tidak valid." });
        return;
      }

      const updated = await dbService.updateContactStatus(
        req.params.id,
        status as "unread" | "read",
      );
      if (!updated) {
        res.status(404).json({ message: "Pesan tidak ditemukan." });
        return;
      }
      res.json(updated);
    } catch (err: any) {
      console.error("[API] Gagal memperbarui status pesan:", err);
      res.status(500).json({ message: "Gagal memperbarui status pesan." });
    }
  },
);

// DELETE /api/contacts/:id -> Delete a message (Admin only)
router.delete(
  "/:id",
  verifyToken,
  isAdmin,
  async (req: Request, res: Response) => {
    try {
      const success = await dbService.deleteContact(req.params.id);
      if (!success) {
        res.status(404).json({ message: "Pesan tidak ditemukan." });
        return;
      }
      res.json({ message: "Pesan berhasil dihapus." });
    } catch (err: any) {
      console.error("[API] Gagal menghapus pesan:", err);
      res.status(500).json({ message: "Gagal menghapus pesan." });
    }
  },
);

export default router;
