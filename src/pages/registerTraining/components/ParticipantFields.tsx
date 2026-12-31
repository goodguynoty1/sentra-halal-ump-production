import React from "react";
import {
  User,
  Phone,
  Building,
  FileText,
  MapPin,
  Calendar,
} from "lucide-react";
import { FormField, TextField, pillClass } from "./FormField";
import { PROVINCES, getCities } from "../constants/provinces";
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
}) => {
  const cities = getCities(form.province);

  // Ganti provinsi -> kota lama tidak berlaku lagi, jadi dikosongkan
  const handleProvinceChange = (province: string) => {
    onChange("province", province);
    onChange("city", "");
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <TextField
        label="Nama Lengkap"
        placeholder="Nama sesuai KTP"
        icon={User}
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
        placeholder="16 digit angka di KTP"
        maxLength={16}
        value={form.nik}
        onChange={(e) => onChange("nik", e.target.value.replace(/\D/g, ""))}
        hint={
          <span className="text-[10px] text-slate-500 block mt-1">
            sesuai dengan KTP.
          </span>
        }
      />

      <TextField
        label="Tempat Lahir"
        placeholder="Kota/kabupaten, contoh: Purwokerto"
        icon={MapPin}
        maxLength={100}
        value={form.birthPlace}
        onChange={(e) => onChange("birthPlace", e.target.value)}
      />

      <TextField
        label="Tanggal Lahir"
        icon={Calendar}
        type="date"
        min="1900-01-01"
        max={new Date().toISOString().slice(0, 10)}
        value={form.birthDate}
        onChange={(e) => onChange("birthDate", e.target.value)}
        hint={
          <span className="text-[10px] text-slate-500 block mt-1">
            Pilih lewat kalender sesuai KTP.
          </span>
        }
      />

      <TextField
        label="Nomor WhatsApp Aktif"
        placeholder="Contoh: 081234567890"
        icon={Phone}
        type="tel"
        inputMode="numeric"
        maxLength={15}
        value={form.waNumber}
        onChange={(e) =>
          onChange("waNumber", e.target.value.replace(/\D/g, ""))
        }
        hint={
          <span className="text-[10px] text-slate-500 block mt-1">
            Nomor seluler Indonesia (08… atau 62…). Admin menghubungi Anda lewat
            WhatsApp jika ada data yang perlu dikonfirmasi.
          </span>
        }
      />

      <TextField
        label="Nama Usaha / Perusahaan / Instansi"
        placeholder="Nama usaha, perusahaan, atau instansi tempat bekerja"
        icon={Building}
        value={form.institution}
        onChange={(e) => onChange("institution", e.target.value)}
      />

      <FormField label="Provinsi Domisili">
        <select
          required
          className={`${pillClass} px-5`}
          value={form.province}
          onChange={(e) => handleProvinceChange(e.target.value)}
        >
          <option value="">-- Pilih Provinsi Domisili Peserta --</option>
          {PROVINCES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Kota / Kabupaten Domisili">
        <select
          required
          disabled={!form.province}
          className={`${pillClass} px-5 disabled:opacity-60 disabled:cursor-not-allowed`}
          value={form.city}
          onChange={(e) => onChange("city", e.target.value)}
        >
          <option value="">
            {form.province
              ? "-- Pilih Kota / Kabupaten --"
              : "-- Pilih Provinsi terlebih dahulu --"}
          </option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Alamat Lengkap Tempat Tinggal" wide>
        <textarea
          required
          rows={3}
          placeholder="Alamat lengkap tempat tinggal saat ini"
          className="w-full text-xs p-5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#003da5]/20 focus:border-[#003da5] bg-slate-50/50 resize-y"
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
};
