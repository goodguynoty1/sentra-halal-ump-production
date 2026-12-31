export interface IUser {
  id?: string;
  _id?: string;
  username: string;
  role: string;
  createdAt?: string;
}

export interface INews {
  _id: string;
  title: string;
  slug: string;
  content: string;
  thumbnail: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export type TrainingCategory = "Juleha" | "Auditor" | "Penyelia" | "Pendamping";

export interface IBatch {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  trainingStartDate: string;
  trainingEndDate: string;
  quota: number;
  registered: number;
  status: "open" | "closed";
  packages?: ITrainingPackage[];
}

export interface ITrainingPackage {
  name: string;
  price: number;
  whatsappGroupLink?: string;

  requirements: {
    trainingCertificate: boolean;
    diploma: boolean;
    instagramProof: boolean;
  };
}

export interface ITraining {
  _id: string;
  title: string;
  slug: string;
  category: TrainingCategory;
  description: string;
  requirements: string[];
  benefits: string[];
  image: string;
  batches: IBatch[];
  createdAt: string;
}

export interface IRegistration {
  _id: string;
  registrationCode?: string; // data lama (sebelum fitur kode) tidak punya
  fullName: string;
  email?: string; // tidak lagi diminta; hanya ada pada data lama
  phone: string;
  birthPlace?: string; // tempat lahir
  birthDate?: string; // tanggal lahir, format YYYY-MM-DD
  birthPlaceDate?: string; // data lama: tempat & tanggal lahir dalam satu teks
  address: string;
  province: string;
  city: string;
  nik?: string;
  education?: string;
  institution: string; // Used as 'Asal Instansi'
  trainingId: string;
  batchId: string;
  selectedPackage: string;
  pricePaid: number;
  uploadedDocuments: string[];
  ktpUrl?: string;
  buktiBayarUrl?: string;
  buktiInstagramUrl?: string;
  buktiIjazahUrl?: string;
  buktiSertifikatPelatihanUrl?: string;
  status: "pending" | "approved" | "rejected" | "revision"; // revision = menunggu perbaikan
  // Catatan internal untuk admin/petugas (alasan ditolak / data yang perlu diperbaiki)
  statusNote?: string;
  statusNoteBy?: string;
  statusNoteAt?: string;
  createdAt: string;
}

export interface IContact {
  _id: string;
  name: string;
  email: string;
  message: string;
  status: "unread" | "read";
  createdAt: string;
}

export interface IStaff {
  _id?: string;
  name: string;
  role: string;
  dept: string;
  image: string;
  createdAt?: string;
}

export interface IGalleryItem {
  _id?: string;
  label: string;
  url: string;
  createdAt?: string;
}
export type RegistrationStatus = IRegistration["status"];
