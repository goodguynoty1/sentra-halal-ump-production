import { request } from "../http";

export const authApi = {
  login: (username: string, password: string) =>
    request("/api/auth/login", {
      method: "POST",

      body: { username, password },

      errorMessage: "Gagal masuk akun",
    }),

  logout: () =>
    request("/api/auth/logout", {
      method: "POST",

      errorMessage: "Gagal keluar",
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request("/api/auth/password", {
      method: "PUT",

      body: { currentPassword, newPassword },

      auth: true,

      errorMessage: "Gagal mengganti kata sandi",
    }),

  getCurrentUser: () =>
    request("/api/auth/me", {
      auth: true,

      errorMessage: "Sesi tidak valid",
    }),
};
