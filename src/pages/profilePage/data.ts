import { IGalleryItem, IStaff } from "../../types";

export const VISION =
  "Menjadi lembaga pendidikan, penelitian, pengabdian masyarakat dalam pengembangan ilmu pengetahuan dan teknologi dalam sistem jaminan produk halal di Indonesia";

export const MISSIONS = [
  "Membangun ilmu pengetahuan dan teknologi yang terkait kehalalan suatu produk.",
  "Membangun jaringan kerjasama institusi dalam dan luar negri terkait dengan kehalalan",
  "Melakanakan pengabdian kepada masyarakat dan pelatihan tentang halal.",
  "Memberikan pelayanan pemeriksaan halal.",
  "Membangun sistem pendidikan dan pengembangan SDM untuk keperluan Sistem Jaminan produk halal",
  "Memberikan pelayanan konsultasi penerapan standar jaminan produk halal",
  "Melaksanakan pengkajian saintifik dan pengembangan produk dan teknologi untuk produk halal dengan output publikasi, produk dan teknologi dalam produk halal",
  "Membangun masyarakat yang peduli dengan kehidupan halal",
  "Melaksanakan pembinaan UMKM agar mampu menjalankan standar jaminan produk halal",
  "Melaksanakan kajian syariah dan publikasi yang berkaitan dengan standar jaminan produk halal",
];

export const MILESTONES = [
  {
    year: "2016",
    title: "Tim Perumus",
    desc: "20 Maret 2016, tim perumus pendirian Sentra Halal UMP",
  },
  {
    year: "2018",
    title: "SK Pengurus Sentra Halal",
    desc: "1 Agustus 2018, Sentra Halal mendapatkan SK resmi tentang kepengurusan Sentra Halal",
  },
  {
    year: "2019",
    title: "Launching Sentra Halal",
    desc: "12 Desember 2019, Sentra Halal resmi menjadi Lembaga di Universitas Muhammadiyah Purwokerto",
  },
  {
    year: "2020",
    title: "Pengangkatan Ketua Pusat Studi",
    desc: "23 Maret 2020, Sentra Halal Menjadi Ketua Pusat Studi di Universitas Muhammadiyah Purwokerto",
  },
];

export type StaffView = Pick<IStaff, "name" | "role" | "dept" | "image">;
export type GalleryView = Pick<IGalleryItem, "label" | "url">;

export const FALLBACK_STRUCTURE: StaffView[] = [
  {
    name: "Dr. Ir. H. Ahmad Fauzan, M.P.",
    role: "Ketua Pengurus Sentra Halal UMP",
    dept: "Pimpinan Utama",
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=300&auto=format&fit=crop",
  },
  {
    name: "Hj. Syarifah Aminah, S.Farm., M.Si., Apt.",
    role: "Wakil Ketua Bidang Edukasi & Penelitian",
    dept: "Sains & Teknologi Farmasi",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=300&auto=format&fit=crop",
  },
  {
    name: "Ir. Danang Prasetyo, M.Sc.",
    role: "Kepala Bidang Kemaslahatan & Layanan P3H",
    dept: "Manajemen Lapangan & Mutu",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=300&auto=format&fit=crop",
  },
  {
    name: "Lia Herawati, S.E., M.M.",
    role: "Sekretaris Umum & Keuangan",
    dept: "Administrasi Terpadu",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
  },
];

export const FALLBACK_GALLERY: GalleryView[] = [
  {
    label: "Sosialisasi Bersama BPJPH Kemenag",
    url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=500&auto=format&fit=crop",
  },
  {
    label: "Pelatihan Kompetensi Penyelia Halal",
    url: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=500&auto=format&fit=crop",
  },
  {
    label: "Penyerahan Sertifikat Halal Gratis UMK",
    url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=500&auto=format&fit=crop",
  },
  {
    label: "Edukasi Lab di Farmasi UMP",
    url: "https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=500&auto=format&fit=crop",
  },
];

// Frasa dalam VISION yang disorot dengan warna emas (abaikan jika teks visi berubah)
export const VISION_HIGHLIGHT = "sistem jaminan produk halal di Indonesia";
