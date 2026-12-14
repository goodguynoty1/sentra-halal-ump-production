import bcrypt from "bcryptjs";
import { dbService } from "../database";
import { IUser } from "../models/User";
import { HttpError } from "../utils/http";

const VALID_ROLES = ["admin", "petugas"] as const;
type ValidRole = (typeof VALID_ROLES)[number];

// Tidak pernah mengirim passwordHash ke klien
const toPublic = (u: IUser) => ({
  _id: u._id,
  username: u.username,
  role: u.role,
  isProtected: u.isProtected || false,
  createdAt: u.createdAt,
});

const assertRole = (role: string) => {
  if (!VALID_ROLES.includes(role as ValidRole)) {
    throw new HttpError(
      400,
      `Peran tidak valid. Pilihan yang tersedia: ${VALID_ROLES.join(", ")}.`,
    );
  }
};

const normalizeUsername = (raw: string): string => {
  const name = String(raw).trim();
  if (name.length < 3)
    throw new HttpError(400, "Nama pengguna minimal 3 karakter.");
  return name;
};

const assertPassword = (password: string, message: string) => {
  if (password.length < 10) throw new HttpError(400, message);
};

const getOrThrow = async (id: string): Promise<IUser> => {
  const user = await dbService.getUserById(id);
  if (!user) throw new HttpError(404, "Pengguna tidak ditemukan.");
  return user;
};

const assertNotProtected = (user: IUser) => {
  if (user.isProtected) {
    throw new HttpError(
      403,
      "Aksi ditolak. Akun administrator utama berstatus dilindungi dan tidak dapat dimodifikasi atau dihapus.",
    );
  }
};

export const userService = {
  async list() {
    return (await dbService.getUsers()).map(toPublic);
  },

  async create(body: any) {
    const { username, password, role } = body;
    if (!username || !password || !role) {
      throw new HttpError(
        400,
        "Harap lengkapi semua kolom isian (nama, kata sandi, peran).",
      );
    }
    assertRole(role);
    const name = normalizeUsername(username);
    assertPassword(String(password), "Kata sandi minimal 10 karakter.");

    if (await dbService.findUserByUsername(name)) {
      throw new HttpError(400, `Nama pengguna "${name}" sudah digunakan.`);
    }

    const created = await dbService.createUser({
      username: name,
      passwordHash: await bcrypt.hash(String(password), 12),
      role,
      isProtected: false,
    });
    return toPublic(created);
  },

  async update(id: string, body: any) {
    const { username, password, role } = body;

    const target = await getOrThrow(id);
    assertNotProtected(target);

    const updates: Partial<IUser> = {};

    if (username) {
      const name = normalizeUsername(username);
      const owner = await dbService.findUserByUsername(name);
      if (owner && String(owner._id) !== String(id)) {
        throw new HttpError(
          400,
          `Nama pengguna "${name}" sudah digunakan oleh pengguna lain.`,
        );
      }
      updates.username = name;
    }

    if (role) {
      assertRole(role);
      updates.role = role;
    }

    if (password && String(password).trim() !== "") {
      const clean = String(password).trim();
      assertPassword(clean, "Sandi baru minimal 10 karakter.");
      updates.passwordHash = await bcrypt.hash(clean, 12);
      updates.passwordChangedAt = new Date().toISOString(); // sesi lama pengguna itu berakhir
    }

    const updated = await dbService.updateUser(id, updates);
    if (!updated) throw new HttpError(404, "Pengguna tidak ditemukan.");
    return toPublic(updated);
  },

  async remove(id: string, currentUserId?: string) {
    if (currentUserId && String(currentUserId) === String(id)) {
      throw new HttpError(
        400,
        "Aksi ditolak. Anda tidak diperkenankan menghapus akun Anda sendiri secara aktif.",
      );
    }

    const target = await getOrThrow(id);
    assertNotProtected(target);

    if (!(await dbService.deleteUser(id)))
      throw new HttpError(404, "Pengguna tidak ditemukan.");
    return { message: "Pengguna berhasil dihapus dari sistem." };
  },
};
