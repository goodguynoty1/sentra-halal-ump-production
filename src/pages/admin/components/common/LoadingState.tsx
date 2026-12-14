import React from "react";
import { Loader2 } from "lucide-react";

export const LoadingState: React.FC<{ message?: string }> = ({
  message = "Memproses database...",
}) => (
  <div className="bg-white rounded-2xl border p-12 text-center flex flex-col items-center justify-center space-y-4">
    <Loader2 className="h-10 w-10 text-[#003da5] animate-spin" />
    <span className="text-xs text-slate-500 font-semibold uppercase font-mono tracking-widest">
      {message}
    </span>
  </div>
);
