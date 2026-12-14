import { dbService } from "../database";
import {
  IBatch,
  ITraining,
  ITrainingPackage,
  TrainingCategory,
} from "../models/Training";
import { HttpError } from "../utils/http";

const CATEGORIES: TrainingCategory[] = [
  "Juleha",
  "Auditor",
  "Penyelia",
  "Pendamping",
];
const EDITABLE_FIELDS = [
  "title",
  "slug",
  "category",
  "description",
  "requirements",
  "benefits",
  "image",
] as const;

const assertCategory = (category: string) => {
  if (!CATEGORIES.includes(category as TrainingCategory)) {
    throw new HttpError(
      400,
      "Kategori pelatihan harus salah satu dari: Juleha, Auditor, Penyelia, atau Pendamping.",
    );
  }
};

const normalizePackages = (
  packages: unknown,
): ITrainingPackage[] | undefined =>
  Array.isArray(packages)
    ? packages.map((pkg: any) => ({
        name: pkg.name,
        price: Number(pkg.price) || 0,
        whatsappGroupLink: pkg.whatsappGroupLink || "",
        requirements: {
          trainingCertificate: Boolean(pkg.requirements?.trainingCertificate),
          diploma: Boolean(pkg.requirements?.diploma),
          instagramProof: true,
        },
      }))
    : undefined;

const getOrThrow = async (id: string): Promise<ITraining> => {
  const training = await dbService.getTrainingById(id);
  if (!training) throw new HttpError(404, "Pelatihan tidak ditemukan.");
  return training;
};

const saveBatches = async (trainingId: string, batches: IBatch[]) => {
  const updated = await dbService.updateTraining(trainingId, { batches });
  if (!updated) throw new HttpError(404, "Pelatihan tidak ditemukan.");
  return updated;
};

export const trainingService = {
  list: () => dbService.getTrainings(),

  getById: getOrThrow,

  async create(body: any) {
    const {
      title,
      slug,
      category,
      description,
      requirements,
      benefits,
      image,
      batches,
    } = body;

    if (!title || !slug || !category || !description || !image) {
      throw new HttpError(
        400,
        "Kolom judul, slug, kategori, deskripsi, dan gambar wajib diisi.",
      );
    }
    assertCategory(category);

    if (await dbService.getTrainingBySlug(slug)) {
      throw new HttpError(400, "SLUG pelatihan sudah digunakan.");
    }

    return dbService.createTraining({
      title,
      slug,
      category,
      description,
      image,
      requirements: requirements || [],
      benefits: benefits || [],
      batches: batches || [],
    });
  },

  async update(id: string, body: any) {
    // Hanya field yang boleh diubah; batch diubah lewat endpoint batch
    const updates: Record<string, unknown> = {};
    for (const key of EDITABLE_FIELDS) {
      if (body[key] !== undefined) updates[key] = body[key];
    }

    if (updates.category) assertCategory(updates.category as string);

    if (updates.slug) {
      const owner = await dbService.getTrainingBySlug(updates.slug as string);
      // String(): _id dari Mongo berupa ObjectId, bukan string
      if (owner && String(owner._id) !== id) {
        throw new HttpError(400, "SLUG pelatihan sudah digunakan.");
      }
    }

    const updated = await dbService.updateTraining(
      id,
      updates as Partial<ITraining>,
    );
    if (!updated) throw new HttpError(404, "Pelatihan tidak ditemukan.");
    return updated;
  },

  async addBatch(trainingId: string, body: any) {
    const training = await getOrThrow(trainingId);
    const {
      name,
      startDate,
      endDate,
      trainingStartDate,
      trainingEndDate,
      quota,
      packages,
    } = body;

    if (
      !name ||
      !startDate ||
      !endDate ||
      !trainingStartDate ||
      !trainingEndDate ||
      quota == null
    ) {
      throw new HttpError(400, "Silakan isi parameter batch yang valid.");
    }

    const normalized = normalizePackages(packages);
    const newBatch: IBatch = {
      id: "batch-" + Date.now().toString(),
      name,
      startDate,
      endDate,
      trainingStartDate,
      trainingEndDate,
      quota: Number(quota),
      registered: 0,
      status: "open",
      ...(normalized ? { packages: normalized } : {}),
    };

    return saveBatches(trainingId, [...(training.batches || []), newBatch]);
  },

  async updateBatch(trainingId: string, batchId: string, body: any) {
    const training = await getOrThrow(trainingId);
    const {
      name,
      startDate,
      endDate,
      trainingStartDate,
      trainingEndDate,
      quota,
      status,
      registered,
      packages,
    } = body;
    const normalized = normalizePackages(packages);

    let found = false;
    const batches = (training.batches || []).map((b) => {
      if (b.id !== batchId) return b;
      found = true;
      return {
        ...b,
        ...(name && { name }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
        ...(trainingStartDate && { trainingStartDate }),
        ...(trainingEndDate && { trainingEndDate }),
        ...(quota != null && { quota: Number(quota) }),
        ...(registered != null && { registered: Number(registered) }),
        ...(status && { status: status as "open" | "closed" }),
        ...(normalized !== undefined && { packages: normalized }),
      };
    });

    if (!found) throw new HttpError(404, "Batch tidak ditemukan.");
    return saveBatches(trainingId, batches);
  },

  async deleteBatch(trainingId: string, batchId: string) {
    const training = await getOrThrow(trainingId);
    return saveBatches(
      trainingId,
      (training.batches || []).filter((b) => b.id !== batchId),
    );
  },
};
