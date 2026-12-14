import { request } from "../http";
import { INews } from "../../types";

type NewsPayload = Pick<
  INews,
  "title" | "slug" | "content" | "thumbnail" | "category"
>;

export const newsApi = {
  getNews: () =>
    request<INews[]>("/api/news", { errorMessage: "Gagal memuat berita" }),

  getNewsBySlug: (slug: string) =>
    request<INews>(`/api/news/${slug}`, {
      errorMessage: "Gagal memuat detail berita",
    }),

  createNews: (payload: NewsPayload) =>
    request("/api/news", {
      method: "POST",
      auth: true,
      body: payload,
      errorMessage: "Gagal menyimpan berita",
    }),

  updateNews: (id: string, payload: Partial<NewsPayload>) =>
    request(`/api/news/${id}`, {
      method: "PUT",
      auth: true,
      body: payload,
      errorMessage: "Gagal memperbarui berita",
    }),

  deleteNews: (id: string) =>
    request(`/api/news/${id}`, {
      method: "DELETE",
      auth: true,
      errorMessage: "Gagal menghapus berita",
    }),
};
