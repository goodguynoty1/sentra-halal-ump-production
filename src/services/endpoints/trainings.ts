import { request } from "../http";
import { IBatch, ITraining, ITrainingPackage } from "../../types";

type TrainingPayload = Pick<
  ITraining,
  | "title"
  | "slug"
  | "category"
  | "description"
  | "requirements"
  | "benefits"
  | "image"
>;

type BatchPayload = Pick<
  IBatch,
  | "name"
  | "startDate"
  | "endDate"
  | "trainingStartDate"
  | "trainingEndDate"
  | "quota"
> & { packages?: ITrainingPackage[]; status?: "open" | "closed" };

export const trainingsApi = {
  getTrainings: () =>
    request<ITraining[]>("/api/trainings", {
      errorMessage: "Gagal memuat daftar pelatihan",
    }),

  getTrainingDetail: (id: string) =>
    request<ITraining>(`/api/trainings/${id}`, {
      errorMessage: "Gagal memuat detail pelatihan",
    }),

  createTraining: (payload: TrainingPayload) =>
    request("/api/trainings", {
      method: "POST",
      auth: true,
      body: payload,
      errorMessage: "Gagal membuat pelatihan",
    }),

  updateTraining: (id: string, payload: Partial<TrainingPayload>) =>
    request(`/api/trainings/${id}`, {
      method: "PUT",
      auth: true,
      body: payload,
      errorMessage: "Gagal memperbarui pelatihan",
    }),

  deleteTraining: (id: string) =>
    request(`/api/trainings/${id}`, {
      method: "DELETE",
      auth: true,
      errorMessage: "Gagal menghapus pelatihan",
    }),

  addBatch: (trainingId: string, payload: BatchPayload) =>
    request(`/api/trainings/${trainingId}/batches`, {
      method: "POST",
      auth: true,
      body: payload,
      errorMessage: "Gagal membuat batch",
    }),

  updateBatch: (
    trainingId: string,
    batchId: string,
    payload: Partial<BatchPayload>,
  ) =>
    request(`/api/trainings/${trainingId}/batches/${batchId}`, {
      method: "PUT",
      auth: true,
      body: payload,
      errorMessage: "Gagal memperbarui batch",
    }),

  deleteBatch: (trainingId: string, batchId: string) =>
    request(`/api/trainings/${trainingId}/batches/${batchId}`, {
      method: "DELETE",
      auth: true,
      errorMessage: "Gagal menghapus batch",
    }),
};
