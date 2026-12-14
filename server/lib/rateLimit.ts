import type { NextFunction, Request, Response } from "express";

/**
 * Pembatas permintaan sederhana (di memori server, tanpa paket tambahan).
 * Cocok untuk satu instance server. Hitungan di-reset saat server restart.
 *
 * Opsi penting:
 *  - methods: hanya hitung metode HTTP tertentu (mis. ["POST"]).
 *  - failuresOnly: hanya permintaan GAGAL (status >= 400) yang dihitung. Dipakai untuk login,
 *    jadi admin yang sandinya benar tidak pernah terkena batas.
 *  - skip: lewati pembatasan untuk permintaan tertentu (mis. petugas yang sudah login).
 */
export interface RateLimitOptions {
  windowMs: number;
  max: number;
  message: string;
  methods?: string[];
  failuresOnly?: boolean;
  key?: (req: Request) => string;
  skip?: (req: Request) => boolean;
}

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_TRACKED_KEYS = 50_000;

export function createRateLimiter(options: RateLimitOptions) {
  const { windowMs, max, message, methods, failuresOnly, skip } = options;
  const keyOf = options.key ?? ((req: Request) => req.ip || "unknown");
  const buckets = new Map<string, Bucket>();

  const cleanup = () => {
    const now = Date.now();
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  };
  setInterval(cleanup, 5 * 60 * 1000).unref();

  return function rateLimit(req: Request, res: Response, next: NextFunction) {
    if (methods && !methods.includes(req.method)) return next();
    if (skip?.(req)) return next();

    const now = Date.now();
    const key = keyOf(req);

    if (buckets.size > MAX_TRACKED_KEYS) cleanup();

    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }

    // Sudah melewati batas -> tolak tanpa menambah hitungan.
    if (bucket.count >= max) {
      const retrySec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      const retryMin = Math.ceil(retrySec / 60);
      res.setHeader("Retry-After", String(retrySec));
      res.status(429).json({
        message: `${message} Coba lagi dalam ${retryMin > 1 ? retryMin + " menit" : retrySec + " detik"}.`,
      });
      return;
    }

    // Jatah dipakai dulu supaya serangan paralel tidak lolos sebelum ada respons.
    bucket.count += 1;
    if (failuresOnly) {
      // Jika permintaan ternyata berhasil (mis. login benar), jatahnya dikembalikan.
      const b = bucket;
      res.on("finish", () => {
        if (res.statusCode < 400) b.count = Math.max(0, b.count - 1);
      });
    }
    next();
  };
}

/** Pembatas siap pakai untuk endpoint sensitif. */
export const limiters = {
  // Tebakan sandi: maksimal 8 kegagalan per akun per IP, dan 30 kegagalan per IP, per 15 menit.
  loginPerAccount: createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 8,
    failuresOnly: true,
    methods: ["POST"],
    message: "Terlalu banyak percobaan masuk yang gagal.",
    key: (req) =>
      `${req.ip}|${String(
        typeof req.body?.username === "string" ? req.body.username : "",
      )
        .toLowerCase()
        .slice(0, 100)}`,
  }),
  loginPerIp: createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 30,
    failuresOnly: true,
    methods: ["POST"],
    message: "Terlalu banyak percobaan masuk yang gagal.",
  }),
  // Ganti sandi: tebakan "sandi saat ini" dibatasi 5 kegagalan per akun per 15 menit.
  passwordChange: createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 5,
    failuresOnly: true,
    methods: ["PUT"],
    message: "Terlalu banyak percobaan ganti sandi yang gagal.",
    key: (req) => `${req.ip}|${(req as any).user?.username ?? ""}`,
  }),
  // Pendaftaran pelatihan: longgar untuk peserta asli (satu kampus bisa berbagi satu IP).
  registration: createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 15,
    methods: ["POST"],
    message: "Terlalu banyak pendaftaran dari jaringan ini.",
  }),
  contact: createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 8,
    methods: ["POST"],
    message: "Terlalu banyak pesan terkirim dari jaringan ini.",
  }),
};
