import { request } from "../http";
import { IStaff } from "../../types";

type StaffPayload = Pick<IStaff, "name" | "role" | "dept" | "image">;

export const staffApi = {
  getStaff: () =>
    request<IStaff[]>("/api/staff", { errorMessage: "Gagal memuat pengurus" }),

  createStaff: (payload: StaffPayload) =>
    request("/api/staff", {
      method: "POST",
      auth: true,
      body: payload,
      errorMessage: "Gagal menyimpan pengurus",
    }),

  updateStaff: (id: string, payload: Partial<StaffPayload>) =>
    request(`/api/staff/${id}`, {
      method: "PUT",
      auth: true,
      body: payload,
      errorMessage: "Gagal memperbarui rincian pengurus",
    }),

  deleteStaff: (id: string) =>
    request(`/api/staff/${id}`, {
      method: "DELETE",
      auth: true,
      errorMessage: "Gagal menghapus pengurus",
    }),
};
