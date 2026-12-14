import React from "react";
import { TRAINING_ITEM_WIDTH } from "./TrainingsGrid";

/** Placeholder saat daftar pelatihan sedang dimuat (bentuknya meniru TrainingCard). */
export const TrainingsSkeleton: React.FC = () => (
  <div className="flex flex-wrap justify-center gap-5">
    {[1, 2, 3].map((n) => (
      <div
        key={n}
        className={`${TRAINING_ITEM_WIDTH} bg-white rounded-3xl border border-slate-200 overflow-hidden animate-pulse`}
      >
        <div className="bg-slate-200 aspect-[16/10] w-full"></div>
        <div className="p-5 sm:p-6 space-y-3">
          <div className="bg-slate-200 h-5 w-1/2 rounded-full"></div>
          <div className="bg-slate-200 h-6 w-4/5 rounded"></div>
          <div className="bg-slate-200 h-4 w-2/5 rounded"></div>
          <div className="bg-slate-200 h-4 w-3/5 rounded"></div>
          <div className="bg-slate-200 h-12 w-48 rounded-xl mx-auto mt-4"></div>
        </div>
      </div>
    ))}
  </div>
);
