import React from "react";
import { User, Mail, Phone, Building, FileText } from "lucide-react";
import { FormField, TextField, pillClass } from "./FormField";
import { PROVINCES } from "../constants/provinces";
import { RegistrationForm } from "../utils/registrationForm";

interface Props {
  form: RegistrationForm;
  onChange: <K extends keyof RegistrationForm>(
    key: K,
    value: RegistrationForm[K],
  ) => void;
  showDegreeHint: boolean; // Auditor / Juleha: ingatkan menulis gelar
  showEducation: boolean; // khusus Juleha
}

const EDUCATION_OPTIONS = ["SMA/SMK/Sederajat", "S1", "S2", "S3"];

export const ParticipantFields: React.FC<Props> = ({
  form,
  onChange,
  showDegreeHint,
  showEducation,
}) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <TextField
      label="Nama Lengkap"
      icon={User}
      placeholder="Contoh: Ahmad Fauzan, S.T."
      value={form.fullName}
      onChange={(e) => onChange("fullName", e.target.value)}
      hint={
        showDegreeHint && (
          <span className="text-[10px] text-amber-600 font-semibold block mt-1">
            ⚠️ Sertakan gelar untuk penulisan sertifikat.
          </span>
        )
      }
    />

    <TextField
      label="Nomor Induk Kependudukan (NIK)"
      icon={FileText}
      maxLength={16}
      placeholder="Contoh: 3302123456789012"
      value={form.nik}
      onChange={(e) => onChange("nik", e.target.value.replace(/\D/g, ""))}
      hint={
        <span className="text-[10px] text-slate-500 block mt-1">
          NIK wajib diisi berupa 16 digit angka kependudukan resmi.
        </span>
      }
    />

    <TextField
      label="Alamat Email Aktif"
      icon={Mail}
      type="email"
      placeholder="Contoh: namaanda@mail.com"
      value={form.email}
      onChange={(e) => onChange("email", e.target.value)}
    />

    <TextField
      label="Tempat, Tanggal Lahir"
      icon={User}
      placeholder="Contoh: Banyumas, 14 Agustus 1995"
      value={form.birthPlaceDate}
      onChange={(e) => onChange("birthPlaceDate", e.target.value)}
    />

    <TextField
      label="Nomor WhatsApp Aktif"
      icon={Phone}
      type="tel"
      placeholder="Contoh: 081234567890 (Validasi angka)"
      value={form.waNumber}
      onChange={(e) => onChange("waNumber", e.target.value)}
    />

    <TextField
      label="Nama Usaha / Perusahaan / Instansi"
      icon={Building}
      placeholder="Contoh: UKM Roti Nikmat Purwokerto"
      value={form.institution}
      onChange={(e) => onChange("institution", e.target.value)}
    />

    <FormField label="Provinsi Domisili">
      <select
        required
        className={`${pillClass} px-5`}
        value={form.province}
        onChange={(e) => onChange("province", e.target.value)}
      >
        <option value="">-- Pilih Provinsi Domisili Peserta --</option>
        {PROVINCES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
    </FormField>

    <TextField
      label="Kota / Kabupaten Domisili"
      placeholder="Contoh: Banyumas / Purwokerto"
      value={form.city}
      onChange={(e) => onChange("city", e.target.value)}
    />

    <FormField label="Alamat Lengkap Tempat Tinggal" wide>
      <textarea
        required
        rows={3}
        className="w-full text-xs p-5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#003da5]/20 focus:border-[#003da5] bg-slate-50/50 resize-y"
        placeholder="Contoh: Jl. Raya Dukuhwaluh No.99, RT 02/RW 03, Kec. Kembaran, Kabupaten Banyumas"
        value={form.address}
        onChange={(e) => onChange("address", e.target.value)}
      />
    </FormField>

    {showEducation && (
      <div className="space-y-2 col-span-2 bg-[#003da5]/5 p-4 rounded-2xl border border-[#003da5]/10">
        <label className="block font-bold text-[#003da5] mb-2 uppercase tracking-wide font-mono text-[10px]">
          🎓 Pendidikan Terakhir (Spesifik Program JULEHA){" "}
          <span className="text-red-500">*</span>
        </label>
        <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
          {EDUCATION_OPTIONS.map((item) => (
            <label
              key={item}
              className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded-lg border hover:border-slate-300"
            >
              <input
                type="radio"
                name="education"
                required
                className="text-[#003da5] focus:ring-[#003da5]"
                checked={form.education === item}
                onChange={() => onChange("education", item)}
              />
              <span>{item}</span>
            </label>
          ))}
        </div>
      </div>
    )}
  </div>
);
