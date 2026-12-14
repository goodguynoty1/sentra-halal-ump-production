import { ITrainingPackage } from "../../../types";

export interface PackageRequirements {
  trainingCertificate: boolean;
  diploma: boolean;
  instagram: boolean;
}

// Perilaku sama seperti kode lama: ijazah & IG dianggap wajib kecuali eksplisit false
export const getPackageRequirements = (
  pkg?: ITrainingPackage,
): PackageRequirements => ({
  trainingCertificate: Boolean(pkg?.requirements?.trainingCertificate),
  diploma: pkg ? pkg.requirements?.diploma !== false : true,
  instagram: true, // wajib untuk semua pelatihan
});
