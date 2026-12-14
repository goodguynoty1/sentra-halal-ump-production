import React, { useCallback, useState } from "react";
import { BookOpen } from "lucide-react";
import { api } from "../services/api";
import { useFetch } from "../hooks/useFetch";
import { ITraining } from "../types";
import { PageBanner } from "../components/PageBanner";
import { TrainingsGrid } from "./trainingsPage/components/TrainingsGrid";
import { TrainingModal } from "./trainingsPage/components/TrainingModal";
import { TrainingsSkeleton } from "./trainingsPage/components/TrainingsSkeleton";
import { TrainingFaq } from "./trainingsPage/components/TrainingFaq";

const Notice: React.FC<{ title: string; hint: string }> = ({ title, hint }) => (
  <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs max-w-md mx-auto">
    <BookOpen className="h-12 w-12 text-gold-deep mx-auto mb-4" />
    <p className="text-slate-500 font-bold">{title}</p>
    <p className="text-slate-400 text-xs mt-1">{hint}</p>
  </div>
);

export const Trainings: React.FC = () => {
  const {
    data: trainings,
    loading,
    error,
  } = useFetch(() => api.getTrainings());

  const [selected, setSelected] = useState<ITraining | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);

  return (
    <div id="trainings-list-page" className="bg-slate-50/55 min-h-screen">
      <PageBanner
        eyebrow="Edukasi Sertifikasi"
        title="Program Pelatihan Sentra Halal UMP"
        description="Ikuti bimbingan teknis intensif dan kelas pelatihan bersertifikasi resmi di bawah instruktur ahli LPPOM MUI dan BPJPH Kementerian Agama RI."
      />

      <section className="max-w-7xl mx-auto px-4 py-14">
        {loading ? (
          <TrainingsSkeleton />
        ) : error ? (
          <Notice
            title="Gagal memuat program pelatihan."
            hint="Periksa koneksi Anda lalu muat ulang halaman."
          />
        ) : !trainings || trainings.length === 0 ? (
          <Notice
            title="Tidak ada program pelatihan aktif."
            hint="Silakan tanyakan pengurus atau kunjungi kontak kami."
          />
        ) : (
          <TrainingsGrid trainings={trainings} onOpen={setSelected} />
        )}
      </section>

      <TrainingModal training={selected} onClose={closeModal} />
      <TrainingFaq />
    </div>
  );
};
