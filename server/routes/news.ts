import { Router, Request, Response } from "express";
import { dbService } from "../database";
import { verifyToken, isAdmin } from "../middleware";

const router = Router();

const NEWS_FIELDS = [
  "title",
  "slug",
  "content",
  "thumbnail",
  "category",
] as const;
const NEWS_MAX = {
  title: 300,
  slug: 200,
  content: 100000,
  thumbnail: 600,
  category: 100,
};

/** Hanya field berita yang dikenal, bertipe teks, tidak kosong, dan tidak kelewat panjang. */
function pickNewsFields(
  body: any,
  requireAll: boolean,
): { data?: Record<string, string>; error?: string } {
  const data: Record<string, string> = {};
  for (const key of NEWS_FIELDS) {
    const value = body?.[key];
    if (value === undefined) {
      if (requireAll) return { error: "Semua kolom input wajib diisi." };
      continue;
    }
    if (typeof value !== "string" || !value.trim())
      return { error: "Semua kolom input wajib diisi." };
    if (value.length > NEWS_MAX[key])
      return { error: `Kolom ${key} terlalu panjang.` };
    data[key] = value;
  }
  return { data };
}

// GET /api/news -> Fetch all news
router.get("/", async (req: Request, res: Response) => {
  try {
    const news = await dbService.getNews();
    res.json(news);
  } catch (err: any) {
    console.error("[API] Gagal mengambil berita:", err);
    res.status(500).json({ message: "Gagal mengambil berita." });
  }
});

// GET /api/news/:slug -> Fetch single news article
router.get("/:slug", async (req: Request, res: Response) => {
  try {
    const item = await dbService.getNewsBySlug(req.params.slug);
    if (!item) {
      res.status(404).json({ message: "Berita tidak ditemukan." });
      return;
    }
    res.json(item);
  } catch (err: any) {
    console.error("[API] Gagal mengambil berita:", err);
    res.status(500).json({ message: "Gagal mengambil berita." });
  }
});

// POST /api/news -> Create a new news article (Admin only)
router.post("/", verifyToken, isAdmin, async (req: Request, res: Response) => {
  try {
    const picked = pickNewsFields(req.body, true);
    if (!picked.data) {
      res.status(400).json({ message: picked.error });
      return;
    }
    const { title, slug, content, thumbnail, category } = picked.data;
    const slugExists = await dbService.getNewsBySlug(slug);
    if (slugExists) {
      res
        .status(400)
        .json({ message: "SLUG berita sudah digunakan, buat slug yang unik." });
      return;
    }

    const newItem = await dbService.createNews({
      title,
      slug,
      content,
      thumbnail,
      category,
    });
    res.status(201).json(newItem);
  } catch (err: any) {
    console.error("[API] Gagal membuat berita:", err);
    res.status(500).json({ message: "Gagal membuat berita." });
  }
});

// PUT /api/news/:id -> Update news article (Admin only)
router.put(
  "/:id",
  verifyToken,
  isAdmin,
  async (req: Request, res: Response) => {
    try {
      // Hanya field berita yang boleh diubah (bukan seluruh isi kiriman klien)
      const picked = pickNewsFields(req.body, false);
      if (!picked.data) {
        res.status(400).json({ message: picked.error });
        return;
      }
      if (picked.data.slug) {
        const owner = await dbService.getNewsBySlug(picked.data.slug);
        if (owner && String(owner._id) !== req.params.id) {
          res
            .status(400)
            .json({
              message: "SLUG berita sudah digunakan, buat slug yang unik.",
            });
          return;
        }
      }
      const updated = await dbService.updateNews(req.params.id, picked.data);
      if (!updated) {
        res.status(404).json({ message: "Berita tidak ditemukan." });
        return;
      }
      res.json(updated);
    } catch (err: any) {
      console.error("[API] Gagal memperbarui berita:", err);
      res.status(500).json({ message: "Gagal memperbarui berita." });
    }
  },
);

// DELETE /api/news/:id -> Delete news article (Admin only)
router.delete(
  "/:id",
  verifyToken,
  isAdmin,
  async (req: Request, res: Response) => {
    try {
      const success = await dbService.deleteNews(req.params.id);
      if (!success) {
        res.status(404).json({ message: "Berita tidak ditemukan." });
        return;
      }
      res.json({ message: "Berita berhasil dihapus." });
    } catch (err: any) {
      console.error("[API] Gagal menghapus berita:", err);
      res.status(500).json({ message: "Gagal menghapus berita." });
    }
  },
);

export default router;
