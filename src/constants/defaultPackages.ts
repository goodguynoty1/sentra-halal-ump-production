import { ITrainingPackage } from "../types";

// Follow Instagram wajib untuk SEMUA paket
const pkg = (
  name: string,
  price: number,
  trainingCertificate: boolean,
  diploma: boolean,
): ITrainingPackage => ({
  name,
  price,
  whatsappGroupLink: "",
  requirements: { trainingCertificate, diploma, instagramProof: true },
});

const PACKAGE_TEMPLATES: Record<string, () => ITrainingPackage[]> = {
  Juleha: () => [
    pkg("Pelatihan saja (non-bundling)", 700_000, false, false),
    pkg("Uji Kompetensi (Ukom) Saja", 3_000_000, true, false),
    pkg("Pelatihan & Ukom (Bundling)", 3_500_000, false, false),
  ],
  Auditor: () => [
    pkg("Pelatihan saja (non-bundling)", 3_000_000, false, true),
    pkg("Uji Kompetensi (Ukom) Saja", 3_500_000, true, true),
    pkg("Pelatihan & Ukom (Bundling)", 6_500_000, false, true),
  ],
  Pendamping: () => [
    pkg("Pelatihan Pendamping Proses Produk Halal", 0, false, false),
  ],
  Penyelia: () => [
    pkg("UMK Regular", 750_000, false, false),
    pkg("UMK Regular (Khusus SPPG)", 700_000, false, false),
    pkg("UMK Menengah dan Besar", 1_750_000, false, true),
    pkg(
      "Uji Kompetensi Penyelia Halal Menengah dan Besar",
      2_250_000,
      true,
      true,
    ),
    pkg(
      "Bundling (Pelatihan UMK Menengah Besar dan UKOM)",
      3_750_000,
      false,
      true,
    ),
  ],
};

export const getDefaultPackagesByCategory = (
  category: string,
): ITrainingPackage[] =>
  (PACKAGE_TEMPLATES[category] ?? PACKAGE_TEMPLATES.Penyelia)();
