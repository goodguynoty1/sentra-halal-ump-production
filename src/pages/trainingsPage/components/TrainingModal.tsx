import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { ITraining } from "../../../types";
import { TrainingDetails } from "./TrainingDetails";

interface Props {
  training: ITraining | null;
  onClose: () => void;
}

/** Dialog berisi daftar angkatan sebuah pelatihan (dirender lewat portal). */
export const TrainingModal: React.FC<Props> = ({ training, onClose }) => {
  const open = training !== null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {training && (
        <motion.div
          key="training-modal"
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={training.title}
            className="relative w-full sm:max-w-5xl max-h-[92vh] sm:max-h-[88vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-start justify-between gap-4 px-6 sm:px-8 py-5 border-b border-slate-100 bg-white">
              <div className="space-y-1.5 min-w-0">
                <span className="bg-blue-50 text-[#003da5] text-[10px] font-bold font-mono px-3 py-1 rounded-full uppercase tracking-wider">
                  {training.category}
                </span>
                <h2 className="font-heading text-lg sm:text-2xl font-bold text-slate-900 leading-snug pt-1">
                  {training.title}
                </h2>
                {training.description && (
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed pt-1 max-w-2xl">
                    {training.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="shrink-0 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain lg:flex">
              {training.image && (
                <div className="lg:w-72 xl:w-80 shrink-0 bg-slate-100 p-4 lg:p-5 lg:border-r lg:border-slate-200/70">
                  <img
                    src={training.image}
                    alt={training.title}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-64 lg:max-h-none object-contain rounded-xl shadow-sm lg:sticky lg:top-0"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <TrainingDetails training={training} />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
