import React, { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import { ITraining } from "../../../types";
import { SectionHeading } from "../../../components/SectionHeading";
import { Reveal } from "../../../components/motion/Reveal";
import { TrainingsGrid } from "../../trainingsPage/components/TrainingsGrid";
import { TrainingModal } from "../../trainingsPage/components/TrainingModal";
import { TrainingsSkeleton } from "../../trainingsPage/components/TrainingsSkeleton";

const MAX_ON_HOME = 4; // 2 x 2

export const TrainingsSection: React.FC = () => {
  const { data, loading, error } = useFetch(() => api.getTrainings());
  const trainings = (data ?? []).slice(0, MAX_ON_HOME);

  const [selected, setSelected] = useState<ITraining | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);

  return (
    <section
      id="pelatihan"
      className="scroll-mt-20 py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      <SectionHeading
        eyebrow="Program Pelatihan"
        title="Pelatihan Halal Bersertifikasi"
        description="Pilih program yang sesuai kebutuhan Anda, lihat jadwal angkatan yang sedang dibuka, lalu daftar langsung secara online."
      />

      {loading ? (
        <TrainingsSkeleton />
      ) : error || trainings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
          <p className="text-slate-500 text-sm">
            {error
              ? "Program pelatihan belum dapat dimuat. Silakan muat ulang halaman."
              : "Belum ada program pelatihan yang dipublikasikan saat ini."}
          </p>
        </div>
      ) : (
        <TrainingsGrid trainings={trainings} onOpen={setSelected} />
      )}

      <Reveal className="flex justify-center mt-12">
        <Link
          to="/pelatihan"
          className="group inline-flex items-center gap-2 border border-[#003da5]/25 hover:border-[#003da5] hover:bg-[#003da5] text-[#003da5] hover:text-white font-bold text-xs uppercase tracking-widest px-7 py-3.5 rounded-full transition-all"
        >
          <span>Lihat Semua Program Pelatihan</span>
          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </Reveal>

      <TrainingModal training={selected} onClose={closeModal} />
    </section>
  );
};
