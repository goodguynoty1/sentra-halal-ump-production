import type { NextFunction, Request, Response } from "express";

/**
 * Header keamanan standar, tanpa paket tambahan.
 *
 * Yang langsung aktif (tidak mengubah tampilan):
 *   X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy,
 *   Strict-Transport-Security (hanya production).
 *
 * Content-Security-Policy (CSP) memakai mode laporan dulu supaya tidak merusak tampilan:
 *   CSP_MODE=report   (bawaan) -> pelanggaran hanya dicatat di Console browser
 *   CSP_MODE=enforce  -> pelanggaran diblokir (aktifkan setelah Console bersih)
 *   CSP_MODE=off      -> tanpa CSP
 * CSP tidak dipasang saat development karena Vite memakai skrip inline untuk hot reload.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com",
  "connect-src 'self'",
  "frame-src https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

export function securityHeaders() {
  const isProd = process.env.NODE_ENV === "production";
  const mode = (process.env.CSP_MODE || "report").toLowerCase();

  return function headers(_req: Request, res: Response, next: NextFunction) {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=()",
    );

    if (isProd) {
      res.setHeader("Strict-Transport-Security", "max-age=15552000");
      if (mode === "enforce") res.setHeader("Content-Security-Policy", CSP);
      else if (mode !== "off")
        res.setHeader("Content-Security-Policy-Report-Only", CSP);
    }
    next();
  };
}

/** Berapa lapis proxy (hosting) di depan aplikasi. Dibutuhkan agar IP pengunjung terbaca benar. */
export function resolveTrustProxy(): number | false {
  const raw = process.env.TRUST_PROXY?.trim().toLowerCase();
  if (raw === "false" || raw === "0") return false;
  if (raw === "true") return 1;
  if (raw && /^\d+$/.test(raw)) return Number(raw);
  return process.env.NODE_ENV === "production" ? 1 : false;
}
