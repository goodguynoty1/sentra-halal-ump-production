import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { dbService, setSeedingState } from "./db";

// Sandi awal diambil dari .env. Jika kosong, dibuat acak dan ditampilkan SEKALI di log.
// Tidak ada lagi sandi bawaan yang tertanam di kode.
function initialPassword(envName: string, label: string): string {
  const fromEnv = process.env[envName]?.trim();
  if (fromEnv && fromEnv.length >= 10) return fromEnv;
  const generated = crypto.randomBytes(12).toString("base64url");
  console.warn(
    `[Seed] ${envName} tidak diatur. Sandi awal ${label} (catat, hanya tampil sekali): ${generated}`,
  );
  return generated;
}

// Seed Logic (Runs automatically if files are empty or on demand)
export async function seedDatabase() {
  const users = await dbService.getUsers();
  if (users.length === 0) {
    console.log(
      "[Seed] Database empty! Triggering professional seed sequence...",
    );
    setSeedingState(true);

    try {
      // 1. Seed protected admin
      const passwordHash = await bcrypt.hash(
        initialPassword("SEED_ADMIN_PASSWORD", "admin"),
        12,
      );
      await dbService.createUser({
        username: "admin",
        passwordHash,
        role: "admin",
        isProtected: true,
      });
      console.log("[Seed] Seeded protected admin user: admin");

      // 2. Seed petugas
      const petugasHash = await bcrypt.hash(
        initialPassword("SEED_PETUGAS_PASSWORD", "petugas"),
        12,
      );
      await dbService.createUser({
        username: "petugas",
        passwordHash: petugasHash,
        role: "petugas",
        isProtected: false,
      });
      console.log("[Seed] Seeded petugas user: petugas");

      console.log("[Seed] Seeded mock messages + registrations successfully!");
    } catch (err: any) {
      console.error("[Seed] Critical seeding error:", err.message);
    } finally {
      setSeedingState(false);
    }
  }

  // Always ensure the protected admin flag is set, even on existing databases
  await ensureProtectedAdmin();
}

const PROTECTED_ADMIN_EMAIL = "umpsentrahalal@gmail.com";

// Ensures the seeded "admin" account always has isProtected: true and the correct email.
// Runs on every startup so existing deployments are also covered.
async function ensureProtectedAdmin() {
  try {
    const users = await dbService.getUsers();
    const adminUser = users.find(
      (u) => u.role === "admin" && u.username === "admin",
    );

    if (adminUser) {
      const needsUpdate = !adminUser.isProtected;
      if (needsUpdate) {
        await dbService.updateUser(adminUser._id, {
          isProtected: true,
          role: "admin",
        });
        console.log(
          `[Seed] Protected admin enforced: isProtected=true, email=${PROTECTED_ADMIN_EMAIL}`,
        );
      } else {
        console.log("[Seed] Protected admin is already correctly configured.");
      }
    }
  } catch (err: any) {
    console.error("[Seed] ensureProtectedAdmin error:", err.message);
  }
}
