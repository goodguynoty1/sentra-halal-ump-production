/**
 * Mengganti sandi akun (termasuk akun admin yang berstatus "dilindungi").
 *
 * Pemakaian (dari folder project, dengan .env yang sama seperti server):
 *   npx tsx scripts/reset-password.ts admin
 *   npx tsx scripts/reset-password.ts petugas
 *
 * Sandi baru diketik di terminal (tidak tampil di layar dan tidak masuk riwayat shell).
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import readline from "node:readline";
import { connectDB, dbService } from "../server/database";
import {
  isMongoActive,
  isMongoEnabled,
} from "../server/persistence/connection";

const MIN_LENGTH = 10;

// Satu interface readline untuk semua pertanyaan; baris yang datang lebih awal disimpan di antrean.
// Karakter yang diketik disembunyikan saat dijalankan di terminal biasa.
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: process.stdin.isTTY,
});
const queue: string[] = [];
let waiting: ((line: string) => void) | null = null;
let muted = false;

const originalWrite = (rl as any)._writeToOutput?.bind(rl);
if (process.stdin.isTTY && originalWrite) {
  (rl as any)._writeToOutput = (text: string) => {
    if (!muted) originalWrite(text);
  };
}

rl.on("line", (line) => {
  if (waiting) {
    const resolve = waiting;
    waiting = null;
    resolve(line);
  } else queue.push(line);
});
rl.on("close", () => {
  if (waiting) {
    const resolve = waiting;
    waiting = null;
    resolve("");
  }
});

function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  muted = true;
  return new Promise((resolve) => {
    const done = (line: string) => {
      muted = false;
      process.stdout.write("\n");
      resolve(line);
    };
    if (queue.length) done(queue.shift()!);
    else waiting = done;
  });
}

async function main() {
  const username = process.argv[2];
  if (!username) {
    console.error("Pemakaian: npx tsx scripts/reset-password.ts <username>");
    process.exit(1);
  }

  await connectDB();

  // Jangan sampai sandi tersimpan ke file JSON lokal saat koneksi MongoDB gagal.
  if (isMongoEnabled && !isMongoActive) {
    console.error(
      "MongoDB tidak terhubung. Dibatalkan agar perubahan tidak masuk ke file JSON lokal.",
    );
    process.exit(1);
  }

  const user = await dbService.findUserByUsername(username);
  if (!user) {
    console.error(`Pengguna "${username}" tidak ditemukan.`);
    process.exit(1);
  }

  const pass1 = await askHidden(
    `Sandi baru untuk "${username}" (min ${MIN_LENGTH} karakter): `,
  );
  if (pass1.length < MIN_LENGTH) {
    console.error(`Sandi terlalu pendek (minimal ${MIN_LENGTH} karakter).`);
    process.exit(1);
  }
  const pass2 = await askHidden("Ulangi sandi baru: ");
  if (pass1 !== pass2) {
    console.error("Kedua sandi tidak sama. Dibatalkan.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(pass1, 12);
  // passwordChangedAt: semua sesi login lama akun ini otomatis berakhir.
  await dbService.updateUser(user._id, {
    passwordHash,
    passwordChangedAt: new Date().toISOString(),
  } as any);
  console.log(
    `Sandi "${username}" berhasil diganti. Semua sesi login lama akun ini sudah berakhir.`,
  );
  process.exit(0);
}

main().catch((err) => {
  console.error("Gagal:", err.message);
  process.exit(1);
});
