import React from "react";

interface Props {
  value: string;
  onChange: (url: string) => void;
  onFileSelected: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  placeholder?: string;
  required?: boolean;
}

export const ImageUploadField: React.FC<Props> = ({
  value,
  onChange,
  onFileSelected,
  disabled,
  placeholder = "Masukkan URL gambar atau klik Unggah",
  required,
}) => (
  <div className="flex gap-2">
    <input
      type="text"
      required={required}
      className="flex-1 border rounded p-2 focus:ring-1 focus:ring-[#003da5] outline-none font-mono text-xs bg-slate-50"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
    <label className="relative flex items-center justify-center px-4 py-2 bg-[#003da5] hover:bg-gold text-white text-xs font-bold rounded-lg cursor-pointer transition-colors duration-200 shrink-0">
      <span>Unggah</span>
      <input
        type="file"
        accept="image/*"
        className="hidden"
        disabled={disabled}
        onChange={onFileSelected}
      />
    </label>
  </div>
);
