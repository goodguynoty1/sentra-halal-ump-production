import { ITrainingPackage } from "../../../types";

export interface PackageRequirements {
  payment: boolean; // bukti pembayaran: hanya untuk paket berbayar
  trainingCertificate: boolean;
  diploma: boolean;
  instagram: boolean;
}

// Perilaku sama seperti kode lama: ijazah & IG dianggap wajib kecuali eksplisit false
export const getPackageRequirements = (
  pkg?: ITrainingPackage,
): PackageRequirements => ({
  payment: pkg ? Number(pkg.price) > 0 : true,
  trainingCertificate: Boolean(pkg?.requirements?.trainingCertificate),
  diploma: pkg ? pkg.requirements?.diploma !== false : true,
  instagram: true, // wajib untuk semua pelatihan
});
