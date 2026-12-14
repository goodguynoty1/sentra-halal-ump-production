import React from "react";

export const EmptyState: React.FC<{ message: string }> = ({ message }) => (
  <div className="text-center py-12 bg-white rounded-xl border border-slate-200 p-6">
    <p className="text-slate-500 text-xs">{message}</p>
  </div>
);
