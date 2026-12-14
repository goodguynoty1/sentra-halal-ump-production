import React from "react";

interface Props {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  maxWidth?: "sm" | "lg" | "2xl";
  children: React.ReactNode;
}

const WIDTH = { sm: "max-w-sm", lg: "max-w-lg", "2xl": "max-w-2xl" };

export const ModalShell: React.FC<Props> = ({
  isOpen,
  title,
  onClose,
  maxWidth = "sm",
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center p-4 z-50 animate-fadeIn text-xs text-slate-800">
      <div
        className={`bg-white rounded-2xl ${WIDTH[maxWidth]} w-full border-b-4 border-[#003da5] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-scaleUp`}
      >
        <div className="bg-[#002d7a] text-white p-5 flex justify-between items-center">
          <h3 className="font-heading font-black text-xs uppercase tracking-wider">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-300 hover:text-white font-black text-xs cursor-pointer bg-slate-800/40 rounded-full w-6 h-6 flex items-center justify-center"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
