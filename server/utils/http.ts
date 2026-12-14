import { Request, RequestHandler } from "express";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Membungkus handler: hasil yang di-return dikirim sebagai JSON,
 * HttpError menjadi respons sesuai status, error lain menjadi 500.
 */
export const handle =
  (
    fn: (req: Request) => Promise<unknown>,
    errorPrefix: string,
    successStatus = 200,
  ): RequestHandler =>
  async (req, res) => {
    try {
      res.status(successStatus).json(await fn(req));
    } catch (err: any) {
      if (err instanceof HttpError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      if (err?.name === "DatabaseUnavailableError") {
        res.status(503).json({
          message: "Layanan sedang tidak tersedia. Coba lagi sebentar lagi.",
        });
        return;
      }
      console.error(`[API] ${errorPrefix}:`, err);
      res.status(500).json({ message: errorPrefix });
    }
  };
