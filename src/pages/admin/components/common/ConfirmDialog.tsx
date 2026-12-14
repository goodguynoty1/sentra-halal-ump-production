import React from "react";
import { Trash } from "lucide-react";

interface Props {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<Props> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-[2px] flex items-center justify-center p-4 z-[9999] animate-fadeIn text-xs text-slate-800">
      <div className="bg-white rounded-2xl max-w-sm w-full border-t-4 border-red-500 shadow-2xl overflow-hidden animate-scaleUp">
        <div className="p-6 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-500">
            <Trash className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold font-heading text-slate-900 uppercase tracking-wide">
              {title}
            </h4>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              {message}
            </p>
          </div>
        </div>
        <div className="bg-slate-50 px-6 py-4 flex gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-white hover:bg-slate-100 text-slate-700 font-bold py-2.5 border rounded-lg transition-colors cursor-pointer text-xs"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-lg transition-colors cursor-pointer font-mono text-[10px] uppercase tracking-wider"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
};
