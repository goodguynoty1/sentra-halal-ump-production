import {
  BadgeCheck,
  BookOpen,
  Award,
  Users,
  ShieldCheck,
  FileCheck2,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";

export const STATS = [
  { label: "UMK Terdampingi Sertifikasi", count: "1.250+", icon: Users },
  { label: "Penyelia Halal Lulus SKKNI", count: "480+", icon: BadgeCheck },
  { label: "Angkatan Kelas Pelatihan", count: "32", icon: BookOpen },
  { label: "Kemitraan Instansi & LPH", count: "18+", icon: Award },
];

export const SERVICES = [
  {
    title: "Pelatihan Penyelia Halal SKKNI",
    desc: "Bina kompetensi Standardisasi Kerja Nasional (SKKNI) penyelia halal industri makanan, minuman, kosmetik, & jasa logistik.",
    label: "Sertifikasi Resmi",
    link: "/pelatihan",
  },
  {
    title: "Pendampingan P3H Self-Declare",
    desc: "Fasilitasi pendampingan gratis penyusunan dokumen self-declare sertifikasi halal bagi kelompok pengusaha ultra mikro & kecil.",
    label: "Gratis / SEHATI",
    link: "/pelatihan",
  },
  {
    title: "Klinik Sistem Jaminan Halal (SJH)",
    desc: "Konsultasi mendalam identifikasi titik kritis produk, penelusuran bahan baku kompleks, serta panduan pengajuan SIHALAL.",
    label: "Layanan Kampus UMP",
    link: "/contact",
  },
];

export const HERO_ADVANTAGES = [
  "Berpengalaman mendampingi sertifikasi pelaku usaha mikro, kecil, maupun reguler",
  "Didukung tenaga ahli akademisi pangan & farmasi syariah berkompeten.",
  "Konsultasi gratis",
];

export interface HeroAction {
  label: string;
  to?: string; // rute internal
  anchor?: string; // id elemen di halaman yang sama
}

export interface HeroSlideData {
  id: string;
  eyebrow: string;
  icon: LucideIcon;
  title: string;
  highlight: string;
  description: string;
  primary: HeroAction;
  secondary: HeroAction;
  panelBadge: string;
  panelTitle: string;
  panelItems: string[];
  ordered?: boolean;
  gradient: string;
}

export const HERO_SLIDES: HeroSlideData[] = [
  {
    id: "sentra-halal",
    eyebrow: "Sentra Halal UMP Purwokerto",
    icon: ShieldCheck,
    title: "Mewujudkan Ekosistem Industri",
    highlight: "Halal & Tayyib Terpercaya",
    description:
      "Layanan bimbingan teknis, pelatihan kompetensi terakreditasi, klinik edukasi jaminan halal, dan pendampingan sertifikasi halal untuk pelaku UMKM dan mitra industri.",
    primary: { label: "Kenali Sentra Halal", to: "/profil" },
    secondary: { label: "Konsultasi Gratis", to: "/contact" },
    panelBadge: "KEUNGGULAN",
    panelTitle: "Mengapa Sentra Halal UMP",
    panelItems: HERO_ADVANTAGES,
    gradient: "from-[#003da5] via-[#0a3d91] to-blue-950",
  },
  {
    id: "sertifikasi-halal",
    eyebrow: "Pendaftaran Sertifikasi Halal",
    icon: FileCheck2,
    title: "Daftarkan Produk Anda,",
    highlight: "Raih Sertifikat Halal",
    description:
      "Pendampingan gratis penyusunan dokumen self-declare bagi pelaku usaha mikro dan kecil, serta konsultasi Sistem Jaminan Halal untuk produk reguler.",
    primary: { label: "Ajukan Pendampingan", to: "/contact" },
    secondary: { label: "Lihat Program Pelatihan", anchor: "pelatihan" },
    panelBadge: "ALUR LAYANAN",
    panelTitle: "Tiga Langkah Menuju Halal",
    panelItems: [
      "Konsultasi awal & identifikasi titik kritis produk",
      "Pendampingan penyusunan dokumen dan penelusuran bahan",
      "Pengajuan sertifikasi melalui SIHALAL",
    ],
    ordered: true,
    gradient: "from-slate-900 via-[#0b2a5c] to-[#003da5]",
  },
  {
    id: "pelatihan-halal",
    eyebrow: "Pendaftaran Pelatihan",
    icon: GraduationCap,
    title: "Tingkatkan Kompetensi",
    highlight: "Bersama Sentra Halal",
    description:
      "Pilih program pelatihan sesuai kebutuhan Anda, lihat angkatan yang sedang dibuka, lalu daftar langsung secara online.",
    primary: { label: "Daftar Pelatihan", to: "/pelatihan" },
    secondary: { label: "Tanya Admin", to: "/contact" },
    panelBadge: "PROGRAM PELATIHAN",
    panelTitle: "Empat Program Unggulan",
    panelItems: [
      "Juru Sembelih Halal (Juleha)",
      "Auditor Halal",
      "Penyelia Halal",
      "Pendamping Proses Produk Halal",
    ],
    gradient: "from-[#003da5] via-blue-900 to-slate-900",
  },
];
