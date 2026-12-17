import mongoose, { Model } from "mongoose";
import { deleteFromCloudinary } from "../lib/cloudinary";
import { readJsonFile, writeJsonFile } from "./jsonStore";
import { runWithFallback } from "./runWithFallback";

interface RepositoryConfig<T> {
  model: Model<any> | null;
  file: string; // nama file JSON fallback
  sortNewest?: boolean; // urut createdAt menurun
  imageFields?: (keyof T)[]; // field berisi URL Cloudinary (string atau string[])
  onCreate?: (now: string) => Partial<T>; // nilai bawaan saat dibuat
  onUpdate?: (now: string) => Partial<T>; // nilai otomatis saat diubah
}

const toUrls = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string" && v !== "")
    : typeof value === "string" && value
      ? [value]
      : [];

const time = (row: any) => new Date(row.createdAt ?? 0).getTime();
const validId = (id: string) => mongoose.isValidObjectId(id);

async function deleteUrls(urls: string[]) {
  const results = await Promise.allSettled(
    urls.map((u) => deleteFromCloudinary(u)),
  );
  results.forEach((r) => {
    if (r.status === "rejected")
      console.error("[Cloudinary] Cleanup gagal:", r.reason);
  });
}

export function createRepository<T extends { _id: string }>(
  cfg: RepositoryConfig<T>,
) {
  const { model, file } = cfg;
  const imageFields = cfg.imageFields ?? [];
  // Tanpa duplikat: satu berkas bisa tercatat di kolom bernama dan di uploadedDocuments sekaligus
  const urlsOf = (doc: T | null) => [
    ...new Set(imageFields.flatMap((f) => toUrls(doc?.[f]))),
  ];

  const getAll = (): Promise<T[]> =>
    runWithFallback(
      async () => {
        const query = model!.find();
        const rows = cfg.sortNewest
          ? await query.sort({ createdAt: -1 }).lean()
          : await query.lean();
        return rows as unknown as T[];
      },
      async () => {
        const rows = readJsonFile<T>(file);
        return cfg.sortNewest ? rows.sort((a, b) => time(b) - time(a)) : rows;
      },
    );

  const getById = (id: string): Promise<T | null> =>
    runWithFallback(
      async () =>
        validId(id)
          ? (((await model!.findById(id).lean()) as unknown as T) ?? null)
          : null,
      async () => readJsonFile<T>(file).find((r) => r._id === id) ?? null,
    );

  const findOne = (filter: Partial<T>): Promise<T | null> =>
    runWithFallback(
      async () =>
        ((await model!.findOne(filter as any).lean()) as unknown as T) ?? null,
      async () =>
        readJsonFile<T>(file).find((row) =>
          Object.entries(filter).every(([k, v]) => (row as any)[k] === v),
        ) ?? null,
    );

  const create = (data: Partial<Omit<T, "_id">>): Promise<T> => {
    const now = new Date().toISOString();
    const doc = {
      ...data,
      ...cfg.onCreate?.(now),
      _id: new mongoose.Types.ObjectId().toString(),
    } as unknown as T;

    return runWithFallback(
      async () => {
        const created = new model!(doc);
        await created.save();
        return created.toObject() as unknown as T;
      },
      async () => {
        const rows = readJsonFile<T>(file);
        rows.push(doc);
        writeJsonFile(file, rows);
        return doc;
      },
    );
  };

  const update = async (
    id: string,
    updates: Partial<Omit<T, "_id">>,
  ): Promise<T | null> => {
    const changes = { ...updates, ...cfg.onUpdate?.(new Date().toISOString()) };
    const touchesImage = imageFields.some((f) => String(f) in updates);
    const before = touchesImage ? await getById(id) : null;

    const updated = await runWithFallback(
      async () =>
        validId(id)
          ? (((await model!
              .findByIdAndUpdate(id, changes, { new: true })
              .lean()) as unknown as T) ?? null)
          : null,
      async () => {
        const rows = readJsonFile<T>(file);
        const i = rows.findIndex((r) => r._id === id);
        if (i === -1) return null;
        rows[i] = { ...rows[i], ...changes } as T;
        writeJsonFile(file, rows);
        return rows[i];
      },
    );

    // Hapus gambar lama HANYA setelah database berhasil diubah
    if (updated && before) {
      const keep = new Set(urlsOf(updated));
      await deleteUrls(urlsOf(before).filter((u) => !keep.has(u)));
    }
    return updated;
  };

  const remove = async (id: string): Promise<boolean> => {
    const before = imageFields.length > 0 ? await getById(id) : null;

    const deleted = await runWithFallback(
      async () =>
        validId(id) ? !!(await model!.findByIdAndDelete(id)) : false,
      async () => {
        const rows = readJsonFile<T>(file);
        const kept = rows.filter((r) => r._id !== id);
        if (kept.length === rows.length) return false;
        writeJsonFile(file, kept);
        return true;
      },
    );

    if (deleted && before) await deleteUrls(urlsOf(before));
    return deleted;
  };

  return { getAll, getById, findOne, create, update, remove };
}
