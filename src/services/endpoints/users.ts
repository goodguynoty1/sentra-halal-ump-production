import { request } from "../http";
import { IUser } from "../../types";

export const usersApi = {
  getUsers: () =>
    request<IUser[]>("/api/users", {
      auth: true,
      errorMessage: "Gagal memuat daftar pengguna sistem",
    }),

  createUser: (payload: {
    username: string;
    password?: string;
    role: string;
  }) =>
    request("/api/users", {
      method: "POST",
      auth: true,
      body: payload,
      errorMessage: "Gagal membuat pengguna",
    }),

  updateUser: (
    id: string,
    payload: { username?: string; password?: string; role?: string },
  ) =>
    request(`/api/users/${id}`, {
      method: "PUT",
      auth: true,
      body: payload,
      errorMessage: "Gagal memperbarui pengguna",
    }),

  deleteUser: (id: string) =>
    request(`/api/users/${id}`, {
      method: "DELETE",
      auth: true,
      errorMessage: "Gagal menghapus pengguna",
    }),
};
