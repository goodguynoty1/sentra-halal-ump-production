import { canUseMongo, markMongoFailed } from "./connection";

// Hanya masalah koneksi yang boleh memindahkan server ke JSON.
// Error validasi / duplikat / ID salah harus sampai ke pemanggil sebagai error biasa.
const CONNECTION_ERRORS = [
  "MongoNetworkError",
  "MongoNetworkTimeoutError",
  "MongoServerSelectionError",
  "MongooseServerSelectionError",
  "MongoNotConnectedError",
  "MongoTimeoutError",
];

const isConnectionError = (err: any) => CONNECTION_ERRORS.includes(err?.name);

export async function runWithFallback<T>(
  mongoOp: () => Promise<T>,
  fallbackOp: () => Promise<T>,
): Promise<T> {
  if (canUseMongo()) {
    try {
      return await mongoOp();
    } catch (err: any) {
      if (!isConnectionError(err)) throw err;
      console.error(
        "[Database] Koneksi MongoDB bermasalah, beralih ke JSON:",
        err.message,
      );
      markMongoFailed();
    }
  }
  return fallbackOp();
}
