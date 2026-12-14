import { request } from "../http";
import { IRegistration } from "../../types";

export const registrationsApi = {
  getRegistrations(filters?: { trainingId?: string; status?: string }) {
    const params = new URLSearchParams();
    if (filters?.trainingId) params.append("trainingId", filters.trainingId);
    if (filters?.status) params.append("status", filters.status);
    const query = params.toString();

    return request<IRegistration[]>(
      `/api/registrations${query ? `?${query}` : ""}`,
      {
        auth: true,
        errorMessage: "Gagal memuat registrasi peserta",
      },
    );
  },

  // Publik: peserta tidak perlu login
  createRegistration: (payload: Record<string, unknown>) =>
    request("/api/registrations", {
      method: "POST",
      body: payload,
      errorMessage: "Gagal mendaftar pelatihan",
    }),

  updateRegistrationStatus: (
    id: string,
    status: "pending" | "approved" | "rejected",
  ) =>
    request(`/api/registrations/${id}/status`, {
      method: "PUT",
      auth: true,
      body: { status },
      errorMessage: "Gagal memproses data",
    }),

  deleteRegistration: (id: string) =>
    request(`/api/registrations/${id}`, {
      method: "DELETE",
      auth: true,
      errorMessage: "Gagal menghapus pendaftaran",
    }),
};
