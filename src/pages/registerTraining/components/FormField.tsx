import React from "react";
import type { LucideIcon } from "lucide-react";

export const pillClass =
  "w-full text-xs py-3 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#003da5]/20 focus:border-[#003da5] bg-slate-50/50";

interface FieldProps {
  label: string;
  required?: boolean;
  wide?: boolean;
  hint?: React.ReactNode;
  children: React.ReactNode;
}

/** Pembungkus: label + tanda wajib + petunjuk */
export const FormField: React.FC<FieldProps> = ({
  label,
  required = true,
  wide,
  hint,
  children,
}) => (
  <div
    className={`space-y-1.5 ${wide ? "col-span-2" : "col-span-2 sm:col-span-1"}`}
  >
    <label className="block text-xs font-bold text-slate-800">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {hint}
  </div>
);

type TextFieldProps = Omit<FieldProps, "children"> &
  React.InputHTMLAttributes<HTMLInputElement> & { icon?: LucideIcon };

/** Input teks berbentuk pil, dengan ikon opsional */
export const TextField: React.FC<TextFieldProps> = ({
  label,
  wide,
  hint,
  icon: Icon,
  required = true,
  className,
  ...inputProps
}) => (
  <FormField label={label} required={required} wide={wide} hint={hint}>
    <div className="relative">
      {Icon && (
        <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 pointer-events-none">
          <Icon className="h-4 w-4" />
        </span>
      )}
      <input
        {...inputProps}
        required={required}
        className={`${pillClass} ${Icon ? "pl-11" : "pl-5"} pr-5 ${className ?? ""}`}
      />
    </div>
  </FormField>
);
