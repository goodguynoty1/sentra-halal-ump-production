import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import "dotenv/config";
import { dbService } from "./database";

// Secret TIDAK boleh punya nilai bawaan di kode. Jika kosong/lemah, server menolak start
// supaya kesalahan konfigurasi ketahuan sejak awal, bukan setelah ada yang menyusup.
const MIN_SECRET_LENGTH = 32;
const KNOWN_WEAK_SECRETS = ["sentra_halal_ump_sec_991823"];

function loadJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (
    !secret ||
    secret.length < MIN_SECRET_LENGTH ||
    KNOWN_WEAK_SECRETS.includes(secret)
  ) {
    throw new Error(
      `[Keamanan] JWT_SECRET belum diatur atau terlalu lemah (minimal ${MIN_SECRET_LENGTH} karakter, ` +
        "dan bukan nilai lama). Buat dengan: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\"",
    );
  }
  return secret;
}

export const JWT_SECRET = loadJwtSecret();

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    username: string;
    role: string;
  };
}

// ---------------------------------------------------------------------------
// Sesi login: disimpan di cookie HttpOnly (tidak bisa dibaca JavaScript halaman,
// jadi tidak bisa dicuri lewat XSS). Sesi berakhir jika tidak aktif 12 jam,
// dan diperpanjang otomatis selama admin/petugas aktif.
// ---------------------------------------------------------------------------
export const SESSION_COOKIE = "sh_session";
const SESSION_TTL_SECONDS = 12 * 60 * 60;
const SESSION_RENEW_AFTER_SECONDS = 30 * 60;

export function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i < 0 || part.slice(0, i).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(i + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/** Token dari cookie sesi; header "Authorization: Bearer" tetap diterima untuk klien non-browser. */
export function getRequestToken(req: Request): string | undefined {
  const fromCookie = readCookie(req, SESSION_COOKIE);
  if (fromCookie) return fromCookie;
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7).trim() || undefined;
  return undefined;
}

export function signSessionToken(user: {
  _id: unknown;
  username: string;
  role: string;
}): string {
  return jwt.sign(
    { id: String(user._id), username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: SESSION_TTL_SECONDS, algorithm: "HS256" },
  );
}

const cookieOptions = (req: Request) => ({
  httpOnly: true,
  sameSite: "lax" as const, // cookie tidak ikut terkirim dari situs lain (perlindungan CSRF)
  secure: req.secure, // aktif otomatis di HTTPS (membaca X-Forwarded-Proto lewat trust proxy)
  path: "/",
});

export function setSessionCookie(req: Request, res: Response, token: string) {
  res.cookie(SESSION_COOKIE, token, {
    ...cookieOptions(req),
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearSessionCookie(req: Request, res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieOptions(req));
}

/**
 * Memeriksa sesi pada setiap permintaan ke endpoint petugas/admin.
 * Pengguna dicek ulang ke database, jadi akun yang dihapus, diturunkan perannya,
 * atau sandinya diganti langsung kehilangan akses (tidak menunggu token kedaluwarsa).
 */
export async function verifyToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  const token = getRequestToken(req);
  if (!token) {
    res
      .status(401)
      .json({ message: "Akses ditolak. Silakan masuk terlebih dahulu." });
    return;
  }

  let decoded: { id?: string; username?: string; iat?: number };
  try {
    decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    }) as typeof decoded;
  } catch {
    res
      .status(401)
      .json({
        message: "Sesi berakhir atau tidak valid. Silakan masuk kembali.",
      });
    return;
  }

  let user;
  try {
    user =
      typeof decoded.username === "string"
        ? await dbService.findUserByUsername(decoded.username)
        : null;
  } catch (err) {
    console.error("[Auth] Gagal memeriksa sesi:", err);
    res
      .status(503)
      .json({
        message: "Layanan sedang tidak tersedia. Coba lagi sebentar lagi.",
      });
    return;
  }

  const changedAtSec = user?.passwordChangedAt
    ? Math.floor(new Date(user.passwordChangedAt).getTime() / 1000)
    : 0;
  if (
    !user ||
    String(user._id) !== String(decoded.id) ||
    (decoded.iat ?? 0) < changedAtSec
  ) {
    res
      .status(401)
      .json({
        message: "Sesi berakhir atau tidak valid. Silakan masuk kembali.",
      });
    return;
  }

  // Peran diambil dari database, bukan dari isi token.
  req.user = { id: String(user._id), username: user.username, role: user.role };

  // Perpanjang sesi selama pengguna masih aktif.
  const nowSec = Math.floor(Date.now() / 1000);
  if (
    readCookie(req, SESSION_COOKIE) &&
    decoded.iat &&
    nowSec - decoded.iat > SESSION_RENEW_AFTER_SECONDS
  ) {
    setSessionCookie(req, res, signSessionToken(user));
  }
  next();
}

export function isAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  if (!req.user || req.user.role !== "admin") {
    res
      .status(403)
      .json({ message: "Akses ditolak. Diperlukan hak akses administrator." });
    return;
  }
  next();
}

export function isPetugasOrAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  if (!req.user || (req.user.role !== "admin" && req.user.role !== "petugas")) {
    res
      .status(403)
      .json({
        message:
          "Akses ditolak. Diperlukan hak akses petugas atau administrator.",
      });
    return;
  }
  next();
}
