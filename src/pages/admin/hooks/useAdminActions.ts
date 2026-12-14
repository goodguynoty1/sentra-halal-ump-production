import toast from "react-hot-toast";
import { api } from "../../../services/api";

interface Options {
  reload: () => void | Promise<void>;
  requestConfirm: (
    title: string,
    message: string,
    action: () => void | Promise<void>,
  ) => void;
  currentUserId?: string;
  onRegistrationStatusChanged?: (
    id: string,
    status: "approved" | "rejected",
  ) => void;
  onRegistrationDeleted?: () => void;
}

export const useAdminActions = ({
  reload,
  requestConfirm,
  currentUserId,
  onRegistrationStatusChanged,
  onRegistrationDeleted,
}: Options) => {
  // ---------- Users ----------
  const deleteUser = (id: string, name: string) => {
    if (currentUserId === id) {
      toast.error("Anda tidak dapat menghapus akun Anda sendiri.");
      return;
    }
    requestConfirm(
      "Hapus Akun Pengguna",
      `Apakah Anda yakin ingin menghapus pengguna "${name}"? Tindakan ini akan menghapus akun tersebut secara permanen.`,
      async () => {
        await api.deleteUser(id);
        toast.success("Pengguna berhasil dihapus.");
        reload();
      },
    );
  };

  // ---------- Staff ----------
  const deleteStaff = (id: string, name: string) =>
    requestConfirm(
      "Hapus Anggota Pengurus",
      `Apakah Anda yakin ingin menghapus pengurus "${name}"? Tindakan ini akan menghapus data profil pengurus dari situs secara permanen.`,
      async () => {
        await api.deleteStaff(id);
        toast.success("Pengurus berhasil dihapus.");
        reload();
      },
    );

  // ---------- Gallery ----------
  const deleteGallery = (id: string, label: string) =>
    requestConfirm(
      "Hapus Item Galeri",
      `Apakah Anda yakin ingin menghapus foto kegiatan "${label}" dari galeri?`,
      async () => {
        await api.deleteGalleryItem(id);
        toast.success("Item galeri berhasil dihapus.");
        reload();
      },
    );

  // ---------- News ----------
  const deleteNews = (id: string) =>
    requestConfirm(
      "Hapus Berita Utama",
      "Apakah Anda yakin ingin menghapus berita ini secara permanen? Berita yang diunggah akan terhapus sepenuhnya dari publik.",
      async () => {
        await api.deleteNews(id);
        toast.success("Berita berhasil dihapus.");
        reload();
      },
    );

  // ---------- Batch ----------
  const deleteBatch = (trainingId: string, batchId: string) =>
    requestConfirm(
      "Hapus Angkatan (Batch)",
      "Apakah Anda yakin ingin menghapus Angkatan kelas pelatihan ini? Pendaftar aktif pada batch ini mungkin akan kehilangan referensi kelas.",
      async () => {
        await api.deleteBatch(trainingId, batchId);
        toast.success("Batch berhasil dihapus.");
        reload();
      },
    );

  // ---------- Registrations ----------
  const updateRegistrationStatus = async (
    id: string,
    status: "approved" | "rejected",
  ) => {
    try {
      await api.updateRegistrationStatus(id, status);
      toast.success(
        `Pendaftaran peserta berhasil di-${status === "approved" ? "Setujui" : "Tolak"}.`,
      );
      reload();
      onRegistrationStatusChanged?.(id, status);
    } catch (err: any) {
      toast.error(err.message || "Gagal mengubah status pendaftaran.");
    }
  };

  const deleteRegistration = (id: string) =>
    requestConfirm(
      "Hapus Formulir Registrasi",
      "Apakah Anda yakin ingin menghapus data formulir registrasi peserta ini secara permanen dari server?",
      async () => {
        await api.deleteRegistration(id);
        toast.success("Pendaftaran berhasil dihapus.");
        onRegistrationDeleted?.();
        reload();
      },
    );

  // ---------- Contacts ----------
  const updateContactStatus = async (id: string, status: "read" | "unread") => {
    try {
      await api.updateContactStatus(id, status);
      toast.success(
        `Pesan ditandai sebagai ${status === "read" ? "Selesai Dibaca" : "Belum Dibaca"}.`,
      );
      reload();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const deleteContact = (id: string) =>
    requestConfirm(
      "Hapus Pesan Pengaduan",
      "Apakah benar Anda ingin menghapus pesan keluhan/pertanyaan ini dari sistem?",
      async () => {
        await api.deleteContact(id);
        toast.success("Pesan keluhan berhasil dihapus.");
        reload();
      },
    );

  return {
    deleteUser,
    deleteStaff,
    deleteGallery,
    deleteNews,
    deleteBatch,
    updateRegistrationStatus,
    deleteRegistration,
    updateContactStatus,
    deleteContact,
  };
};
