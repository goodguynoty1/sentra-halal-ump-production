import { request } from "../http";

export const uploadApi = {
  uploadFile: (fileName: string, fileType: string, fileContentBase64: string) =>
    request<{ url: string }>("/api/upload", {
      method: "POST",
      auth: true,
      body: { fileName, fileType, fileContent: fileContentBase64 },
      errorMessage: "Gagal mengunggah berkas",
    }),
};
