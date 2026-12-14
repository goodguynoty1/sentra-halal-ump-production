import { request } from "../http";
import { IGalleryItem } from "../../types";

type GalleryPayload = Pick<IGalleryItem, "label" | "url">;

export const galleryApi = {
  getGallery: () =>
    request<IGalleryItem[]>("/api/gallery", {
      errorMessage: "Gagal memuat galeri",
    }),

  createGalleryItem: (payload: GalleryPayload) =>
    request("/api/gallery", {
      method: "POST",
      auth: true,
      body: payload,
      errorMessage: "Gagal menyimpan item galeri",
    }),

  updateGalleryItem: (id: string, payload: Partial<GalleryPayload>) =>
    request(`/api/gallery/${id}`, {
      method: "PUT",
      auth: true,
      body: payload,
      errorMessage: "Gagal memperbarui galeri",
    }),

  deleteGalleryItem: (id: string) =>
    request(`/api/gallery/${id}`, {
      method: "DELETE",
      auth: true,
      errorMessage: "Gagal menghapus item galeri",
    }),
};
