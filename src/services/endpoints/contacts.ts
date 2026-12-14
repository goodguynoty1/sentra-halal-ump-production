import { request } from "../http";
import { IContact } from "../../types";

export const contactsApi = {
  getContacts: () =>
    request<IContact[]>("/api/contacts", {
      auth: true,
      errorMessage: "Gagal memuat pesan masuk",
    }),

  // Publik: pengunjung mengirim pesan
  submitContact: (payload: { name: string; email: string; message: string }) =>
    request("/api/contacts", {
      method: "POST",
      body: payload,
      errorMessage: "Gagal mengirim pesan",
    }),

  updateContactStatus: (id: string, status: "unread" | "read") =>
    request(`/api/contacts/${id}/status`, {
      method: "PUT",
      auth: true,
      body: { status },
      errorMessage: "Gagal memperbarui status pesan",
    }),

  deleteContact: (id: string) =>
    request(`/api/contacts/${id}`, {
      method: "DELETE",
      auth: true,
      errorMessage: "Gagal menghapus pesan",
    }),
};
