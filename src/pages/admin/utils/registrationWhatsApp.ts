import { IRegistration, ITraining } from "../../../types";
import { buildParticipantWhatsAppUrl } from "../../../utils/whatsapp";
import { getTrainingTitle, getBatchName } from "./registrationLookup";

/**
 * Tautan WhatsApp langsung ke peserta. Pesannya hanya pembuka (nama, pelatihan, kode);
 * petugas bebas mengedit isinya di WhatsApp sebelum mengirim. Catatan internal admin
 * sengaja TIDAK dimasukkan ke pesan, karena ditujukan hanya untuk admin/petugas.
 */
export const getParticipantWhatsAppUrl = (
  reg: IRegistration,
  trainings: ITraining[],
): string => {
  const training = getTrainingTitle(trainings, reg.trainingId);
  const batch = getBatchName(trainings, reg.trainingId, reg.batchId);
  const code = reg.registrationCode
    ? `, kode pendaftaran ${reg.registrationCode}`
    : "";

  const purpose =
    reg.status === "revision"
      ? "ada data atau berkas pendaftaran Anda yang perlu diperbaiki/dilengkapi. Mohon balas pesan ini agar kami bisa menjelaskan detailnya."
      : "kami ingin memastikan data pendaftaran Anda. Mohon balas pesan ini jika ada yang perlu dikonfirmasi.";

  const message =
    `Assalamualaikum Bapak/Ibu ${reg.fullName}, kami dari Sentra Halal UMP.\n\n` +
    `Terkait pendaftaran Anda pada ${training} (${batch})${code}, ${purpose}\n\nTerima kasih.`;

  return buildParticipantWhatsAppUrl(reg.phone, message);
};
