import "dotenv/config";

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { connectDB, seedDatabase } from "./server/database";

import { app } from "./server/app";

const PORT = Number(process.env.PORT) || 5000;

// ================= VITE DEV / PRODUCTION FRONTEND SETUP =================

async function startServer() {
  // Connect to the database block synchronously (success or fail-fast)
  await connectDB();

  // Initialize default seed data on the selected database
  await seedDatabase();

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Express 5: tanda "*" polos tidak lagi valid, harus diberi nama.
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `[Sentra Halal UMP] Server running on http://localhost:${PORT}`,
    );
  });
}

startServer().catch((err) => {
  console.error("[Startup] Server gagal dinyalakan:", err.message || err);
  process.exit(1);
});
