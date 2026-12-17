import { createRepository } from "../persistence/createRepository";
import { MongoUser, IUser } from "../models/User";
import { MongoNews, INews } from "../models/News";
import { MongoTraining, ITraining } from "../models/Training";
import { MongoRegistration, IRegistration } from "../models/Registration";
import { MongoContact, IContact } from "../models/Contact";
import { MongoStaff, IStaff } from "../models/Staff";
import { MongoGallery, IGalleryItem } from "../models/Gallery";

const stamp = (now: string) => ({ createdAt: now });

const users = createRepository<IUser>({
  model: MongoUser,
  file: "users.json",
  onCreate: stamp,
});

const news = createRepository<INews>({
  model: MongoNews,
  file: "news.json",
  sortNewest: true,
  imageFields: ["thumbnail"],
  onCreate: (now) => ({ createdAt: now, updatedAt: now }),
  onUpdate: (now) => ({ updatedAt: now }),
});

const trainings = createRepository<ITraining>({
  model: MongoTraining,
  file: "trainings.json",
  imageFields: ["image"],
  onCreate: stamp,
});

const registrations = createRepository<IRegistration>({
  model: MongoRegistration,
  file: "registrations.json",
  sortNewest: true,
  // Semua kolom berkas harus ikut dibersihkan saat data dihapus, bukan hanya uploadedDocuments
  imageFields: [
    "uploadedDocuments",
    "ktpUrl",
    "buktiBayarUrl",
    "buktiSertifikatPelatihanUrl",
    "buktiInstagramUrl",
    "buktiIjazahUrl",
  ],
  onCreate: (now) => ({ status: "pending", createdAt: now }),
});

const contacts = createRepository<IContact>({
  model: MongoContact,
  file: "contacts.json",
  sortNewest: true,
  onCreate: (now) => ({ status: "unread", createdAt: now }),
});

const staff = createRepository<IStaff>({
  model: MongoStaff,
  file: "staff.json",
  imageFields: ["image"],
  onCreate: stamp,
});

const gallery = createRepository<IGalleryItem>({
  model: MongoGallery,
  file: "gallery.json",
  imageFields: ["url"],
  onCreate: stamp,
});

export const dbService = {
  // users
  getUsers: users.getAll,
  getUserById: users.getById,
  findUserByUsername: (username: string) => users.findOne({ username }),
  createUser: (u: Omit<IUser, "_id">) => users.create(u),
  updateUser: users.update,
  deleteUser: users.remove,

  // news
  getNews: news.getAll,
  getNewsById: news.getById,
  getNewsBySlug: (slug: string) => news.findOne({ slug }),
  createNews: (n: Omit<INews, "_id" | "createdAt" | "updatedAt">) =>
    news.create(n),
  updateNews: news.update,
  deleteNews: news.remove,

  // trainings
  getTrainings: trainings.getAll,
  getTrainingById: trainings.getById,
  getTrainingBySlug: (slug: string) => trainings.findOne({ slug }),
  createTraining: (t: Omit<ITraining, "_id" | "createdAt">) =>
    trainings.create(t),
  updateTraining: trainings.update,
  deleteTraining: trainings.remove,

  // registrations
  getRegistrations: registrations.getAll,
  getRegistrationById: registrations.getById,
  findRegistrationByCode: (registrationCode: string) =>
    registrations.findOne({ registrationCode }),
  // Pendaftaran yang masih berlaku (menunggu, menunggu perbaikan, atau disetujui); yang ditolak boleh mendaftar ulang
  findActiveRegistration: async (nik: string, batchId: string) =>
    (await registrations.findOne({ nik, batchId, status: "pending" })) ??
    (await registrations.findOne({ nik, batchId, status: "revision" })) ??
    (await registrations.findOne({ nik, batchId, status: "approved" })),
  createRegistration: (
    r: Omit<IRegistration, "_id" | "createdAt" | "status">,
  ) => registrations.create(r),
  updateRegistration: registrations.update,
  deleteRegistration: registrations.remove,

  // contacts
  getContacts: contacts.getAll,
  createContact: (c: Omit<IContact, "_id" | "createdAt" | "status">) =>
    contacts.create(c),
  updateContactStatus: (id: string, status: "unread" | "read") =>
    contacts.update(id, { status }),
  deleteContact: contacts.remove,

  // staff
  getStaff: staff.getAll,
  getStaffById: staff.getById,
  createStaff: (s: Omit<IStaff, "_id">) => staff.create(s),
  updateStaff: staff.update,
  deleteStaff: staff.remove,

  // gallery
  getGallery: gallery.getAll,
  getGalleryItemById: gallery.getById,
  createGalleryItem: (g: Omit<IGalleryItem, "_id">) => gallery.create(g),
  updateGalleryItem: gallery.update,
  deleteGalleryItem: gallery.remove,
};
