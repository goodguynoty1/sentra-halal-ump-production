import mongoose from "mongoose";
import { MongoTraining, ITraining } from "../models/Training";
import { readJsonFile, writeJsonFile } from "../persistence/jsonStore";
import { runWithFallback } from "../persistence/runWithFallback";

const FILE = "trainings.json";

/**
 * Menambah 1 peserta ke batch HANYA jika kuota belum penuh (dan, secara bawaan, batch masih "open").
 * Di MongoDB ini satu operasi atomik, jadi pendaftar bersamaan tidak bisa melewati kuota.
 * `requireOpen: false` dipakai admin saat mengaktifkan kembali pendaftaran yang sempat ditolak:
 * batch yang sudah ditutup tetap boleh, asalkan kuotanya masih tersisa.
 * @returns true jika slot berhasil diambil
 */
export const reserveSlot = (
  trainingId: string,
  batchId: string,
  quota: number,
  options: { requireOpen?: boolean } = {},
): Promise<boolean> => {
  const requireOpen = options.requireOpen !== false;
  return runWithFallback(
    async () => {
      if (!mongoose.isValidObjectId(trainingId)) return false;
      const result = await MongoTraining!.updateOne(
        {
          _id: trainingId,
          batches: {
            $elemMatch: {
              id: batchId,
              ...(requireOpen && { status: "open" }),
              registered: { $lt: quota },
            },
          },
        } as any,
        { $inc: { "batches.$.registered": 1 } },
      );
      return result.modifiedCount === 1;
    },
    async () => {
      const rows = readJsonFile<ITraining>(FILE);
      const batch = rows
        .find((t) => t._id === trainingId)
        ?.batches?.find((b) => b.id === batchId);
      if (
        !batch ||
        (requireOpen && batch.status !== "open") ||
        Number(batch.registered || 0) >= quota
      ) {
        return false;
      }
      batch.registered = Number(batch.registered || 0) + 1;
      writeJsonFile(FILE, rows);
      return true;
    },
  );
};

/** Mengembalikan 1 slot (pendaftaran gagal disimpan atau dihapus). Tidak pernah di bawah 0. */
export const releaseSlot = (
  trainingId: string,
  batchId: string,
): Promise<void> =>
  runWithFallback(
    async () => {
      if (!mongoose.isValidObjectId(trainingId)) return;
      await MongoTraining!.updateOne(
        {
          _id: trainingId,
          batches: { $elemMatch: { id: batchId, registered: { $gt: 0 } } },
        } as any,
        { $inc: { "batches.$.registered": -1 } },
      );
    },
    async () => {
      const rows = readJsonFile<ITraining>(FILE);
      const batch = rows
        .find((t) => t._id === trainingId)
        ?.batches?.find((b) => b.id === batchId);
      if (batch && Number(batch.registered || 0) > 0) {
        batch.registered = Number(batch.registered) - 1;
        writeJsonFile(FILE, rows);
      }
    },
  );
