import "dotenv/config";

import express from "express";
import path from "path";
import { connectDB, seedDatabase } from "./server/database";

import { app } from "./server/app";

const PORT = Number(process.env.PORT) || 5000;
// Di VPS isi HOST=127.0.0.1 agar hanya Nginx (di server yang sama) yang bisa menjangkau aplikasi.
const HOST = process.env.HOST || "0.0.0.0";

// ================= VITE DEV / PRODUCTION FRONTEND SETUP =================

async function startServer() {
  // Connect to the database block synchronously (success or fail-fast)
  await connectDB();

  // Initialize default seed data on the selected database
  await seedDatabase();

  if (process.env.NODE_ENV !== "production") {
    // Vite hanya dimuat saat pengembangan (hemat memori di production).
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    // Hanya folder "dist" (tampilan website) yang disajikan ke publik.
    // Kode server ada di folder terpisah "dist-server" dan tidak pernah disajikan.
    app.use(express.static(distPath));
    // Express 5: tanda "*" polos tidak lagi valid, harus diberi nama.
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(
      `[Sentra Halal UMP] Server running on http://${HOST}:${PORT}`,
    );
  });
}

startServer().catch((err) => {
  console.error("[Startup] Server gagal dinyalakan:", err.message || err);
  process.exit(1);
});