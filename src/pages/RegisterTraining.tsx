import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../services/api";
import { getDefaultPackagesByCategory } from "../constants/defaultPackages";

import { useRegistrationData } from "./registerTraining/hooks/useRegistrationData";
import { useDocumentUploads } from "./registerTraining/hooks/useDocumentUploads";
import { getPackageRequirements } from "./registerTraining/utils/packageRequirements";
import {
  INITIAL_FORM,
  RegistrationForm,
  cleanPhone,
  validateRegistration,
} from "./registerTraining/utils/registrationForm";

import { ParticipantFields } from "./registerTraining/components/ParticipantFields";
import { PackageSelector } from "./registerTraining/components/PackageSelector";
import { DocumentsSection } from "./registerTraining/components/DocumentsSection";
import { RegistrationSuccess } from "./registerTraining/components/RegistrationSuccess";
import { InvalidBatchNotice } from "./registerTraining/components/InvalidBatchNotice";
import { PaymentNotice } from "./registerTraining/components/PaymentNotice";
import { Reveal } from "../components/motion/Reveal";

export const RegisterTraining: React.FC = () => {
  const { trainingSlug, batchId } = useParams<{
    trainingSlug: string;
    batchId: string;
  }>();
  const navigate = useNavigate();

  const { training, batch, loading } = useRegistrationData(
    trainingSlug,
    batchId,
  );
  const docs = useDocumentUploads();

  const [form, setForm] = useState<RegistrationForm>(INITIAL_FORM);
  const [selectedName, setSelectedName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [registrationCode, setRegistrationCode] = useState("");

  // Setelah pendaftaran berhasil, halaman sukses jauh lebih pendek dari formulir.
  // Tanpa ini, posisi scroll tertinggal di bawah dan pengunjung harus menggulir ke atas sendiri.
  useEffect(() => {
    if (submitted) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [submitted]);

  const setField = <K extends keyof RegistrationForm>(
    key: K,
    value: RegistrationForm[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  // Paket: prioritas paket milik batch, jika kosong pakai default kategori
  const availablePackages = useMemo(
    () =>
      batch?.packages && batch.packages.length > 0
        ? batch.packages
        : training
          ? getDefaultPackagesByCategory(training.category)
          : [],
    [batch, training],
  );

  // Paket terpilih DITURUNKAN, tidak perlu useEffect maupun state harga
  const currentPackage =
    availablePackages.find((p) => p.name === selectedName) ??
    availablePackages[0];
  const req = getPackageRequirements(currentPackage);

  const titleLower = training?.title.toLowerCase() ?? "";
  const isJuleha =
    training?.category === "Juleha" ||
    titleLower.includes("sembelih") ||
    titleLower.includes("juleha");
  const isPendamping =
    training?.category === "Pendamping" || titleLower.includes("pendamping");
  // Pendamping (P3H) tidak punya skema UKOM, jadi sertifikat sebelumnya tidak perlu ditanyakan.
  // Jika suatu saat admin membuat paket Pendamping yang mewajibkannya, kartunya otomatis muncul.
  const showCertificate = !isPendamping || req.trainingCertificate;
  const showDegreeHint =
    training?.category === "Auditor" ||
    titleLower.includes("auditor") ||
    titleLower.includes("sembelih");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const error = validateRegistration(form, batch, docs.urls, req);
    if (error) {
      toast.error(error);
      return;
    }

    const { urls } = docs;
    const phone = cleanPhone(form.waNumber);
    // Paket gratis tidak memakai bukti bayar (mis. berkas sisa dari paket lain)
    const buktiBayar = req.payment ? urls.bayar : "";
    const sertifikat = showCertificate ? urls.sertifikat : "";
    const documents = [
      urls.ktp,
      buktiBayar,
      sertifikat,
      urls.instagram,
      urls.ijazah,
    ].filter(Boolean);

    setIsSubmitting(true);
    try {
      const result = await api.createRegistration({
        fullName: form.fullName,
        nik: form.nik.trim(),
        phone,
        institution: form.institution,
        trainingId: training?._id || "",
        batchId: batch?.id || "",
        uploadedDocuments: documents,
        ktpUrl: urls.ktp,
        buktiBayarUrl: buktiBayar,
        buktiInstagramUrl: urls.instagram,
        buktiIjazahUrl: urls.ijazah,
        buktiSertifikatPelatihanUrl: sertifikat,
        _birthPlaceDate: form.birthPlaceDate,
        birthPlaceDate: form.birthPlaceDate,
        address: form.address,
        province: form.province,
        city: form.city,
        waNumber: phone,
        education: form.education,
        selectedPackage: currentPackage?.name ?? "",
        pricePaid: currentPackage?.price ?? 0,
      });

      setRegistrationCode(result.registrationCode);
      setSubmitted(true);
      toast.success("Pendaftaran Anda berhasil dikirim ke Pengurus!");
    } catch (err: any) {
      toast.error(err.message || "Gagal mengirim pendaftaran");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderBody = () => {
    if (loading) {
      return (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 animate-pulse text-center">
          <Loader2 className="h-10 w-10 text-[#003da5] animate-spin mx-auto mb-4" />
          <span className="text-slate-500 font-bold text-sm">
            Menyiapkan panel pendaftaran...
          </span>
        </div>
      );
    }
    if (!training || !batch) return <InvalidBatchNotice />;

    if (submitted) {
      return (
        <RegistrationSuccess
          registrationCode={registrationCode}
          isFree={!req.payment}
          fullName={form.fullName}
          trainingTitle={training.title}
          batchName={batch.name}
          whatsappLink={currentPackage?.whatsappGroupLink}
        />
      );
    }

    return (
      <div className="bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden">
        <div className="bg-white text-slate-900 p-8 space-y-2 border-b border-slate-100">
          <span className="text-[10px] sm:text-xs text-gold-deep tracking-widest font-bold uppercase block font-mono">
            Lembar Formulir Pendaftaran UMP
          </span>
          <h1 className="font-heading text-lg sm:text-2xl font-black tracking-tight text-slate-900">
            {training.title}
          </h1>
          <div className="flex gap-2 text-xs text-slate-500 font-medium">
            <span>Angkatan:</span>
            <span className="font-bold text-[#003da5]">{batch.name}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="font-heading text-[12px] font-bold tracking-widest uppercase font-mono text-[#003da5]">
              Informasi Data Diri Peserta
            </h3>
          </div>

          <ParticipantFields
            form={form}
            onChange={setField}
            showDegreeHint={showDegreeHint}
            showEducation={isJuleha}
          />

          <PackageSelector
            packages={availablePackages}
            selectedName={currentPackage?.name ?? ""}
            onSelect={setSelectedName}
          />

          {req.payment && currentPackage && (
            <PaymentNotice
              packageName={currentPackage.name}
              price={currentPackage.price}
              trainingTitle={training.title}
            />
          )}

          <DocumentsSection
            urls={docs.urls}
            uploading={docs.uploading}
            req={req}
            showCertificate={showCertificate}
            onUpload={docs.upload}
            onRemove={docs.remove}
          />

          <div className="pt-6 border-t border-slate-100">
            <button
              type="submit"
              disabled={isSubmitting || docs.isUploading}
              className="w-full flex items-center justify-center gap-2 bg-gold text-slate-900 font-black px-7 py-4 rounded-full hover:bg-gold-light hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gold/40 transition-all text-sm uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin text-slate-900" />
                  <span>Mengirimkan data ke Server UMP...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Kirim Formulir Pendaftaran</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    );
  };

  return (
    <div
      id="register-training-page"
      className="bg-slate-50/55 min-h-screen py-16 px-4"
    >
      <div className="max-w-3xl mx-auto space-y-8">
        <button
          onClick={() => navigate("/pelatihan")}
          type="button"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#003da5] hover:text-gold-deep transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Pelatihan</span>
        </button>

        <Reveal immediate delay={0.1}>
          {renderBody()}
        </Reveal>
      </div>
    </div>
  );
};
