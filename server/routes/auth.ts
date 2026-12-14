import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { dbService } from "../database";
import {
  verifyToken,
  AuthenticatedRequest,
  signSessionToken,
  setSessionCookie,
  clearSessionCookie,
} from "../middleware";
import { limiters } from "../lib/rateLimit";

const router = Router();

// POST /api/auth/login
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body ?? {};
    if (!username || !password) {
      res
        .status(400)
        .json({ message: "Harap masukkan nama pengguna dan kata sandi." });
      return;
    }

    // Hanya teks biasa. Objek (mis. {"$gt": ""}) tidak boleh masuk ke query database.
    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      username.length > 100 ||
      password.length > 200
    ) {
      res
        .status(401)
        .json({ message: "Kombinasi pengguna dan kata sandi salah." });
      return;
    }

    const user = await dbService.findUserByUsername(username);
    if (!user) {
      res
        .status(401)
        .json({ message: "Kombinasi pengguna dan kata sandi salah." });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res
        .status(401)
        .json({ message: "Kombinasi pengguna dan kata sandi salah." });
      return;
    }

    // Token disimpan di cookie HttpOnly, tidak dikirim ke JavaScript.
    setSessionCookie(req, res, signSessionToken(user));
    res.json({
      user: { id: user._id, username: user.username, role: user.role },
    });
  } catch (err: any) {
    console.error("[Auth] Login error:", err);
    res.status(500).json({ message: "Terjadi kesalahan pada server." });
  }
});

// POST /api/auth/logout -> hapus cookie sesi
router.post("/logout", (req: Request, res: Response) => {
  clearSessionCookie(req, res);
  res.json({ message: "Berhasil keluar." });
});

// PUT /api/auth/password -> ganti sandi akun sendiri (juga untuk akun admin utama)
router.put(
  "/password",
  verifyToken,
  limiters.passwordChange,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { currentPassword, newPassword } = req.body ?? {};
      if (
        typeof currentPassword !== "string" ||
        typeof newPassword !== "string" ||
        !currentPassword ||
        !newPassword
      ) {
        res
          .status(400)
          .json({ message: "Harap isi sandi saat ini dan sandi baru." });
        return;
      }
      if (newPassword.length < 10 || newPassword.length > 200) {
        res.status(400).json({ message: "Sandi baru minimal 10 karakter." });
        return;
      }
      if (newPassword === currentPassword) {
        res
          .status(400)
          .json({ message: "Sandi baru harus berbeda dari sandi saat ini." });
        return;
      }

      const user = await dbService.findUserByUsername(req.user!.username);
      if (
        !user ||
        !(await bcrypt.compare(currentPassword, user.passwordHash))
      ) {
        // 400 (bukan 401) agar tampilan tidak mengira sesi berakhir
        res.status(400).json({ message: "Sandi saat ini salah." });
        return;
      }

      await dbService.updateUser(user._id, {
        passwordHash: await bcrypt.hash(newPassword, 12),
        passwordChangedAt: new Date().toISOString(),
      } as any);

      // Sesi ini tetap masuk; sesi di perangkat lain otomatis berakhir.
      setSessionCookie(req, res, signSessionToken(user));
      console.log(`[Audit] ${user.username} mengganti sandinya sendiri.`);
      res.json({ message: "Kata sandi berhasil diganti." });
    } catch (err: any) {
      console.error("[Auth] Ganti sandi error:", err);
      res.status(500).json({ message: "Terjadi kesalahan pada server." });
    }
  },
);

// GET /api/auth/me
router.get(
  "/me",
  verifyToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.user) {
        res.status(401).json({ message: "Belum terautentikasi" });
        return;
      }
      const user = await dbService.findUserByUsername(req.user.username);
      if (!user) {
        res.status(404).json({ message: "Pengguna tidak ditemukan." });
        return;
      }
      res.json({ id: user._id, username: user.username, role: user.role });
    } catch (err: any) {
      console.error("[Auth] /me error:", err);
      res.status(500).json({ message: "Terjadi kesalahan pada server." });
    }
  },
);

export default router;
