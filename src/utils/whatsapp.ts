import {
  DEFAULT_WHATSAPP_MESSAGE,
  WHATSAPP_NUMBER,
} from "../constants/contact";

/** Membuat tautan wa.me dengan pesan yang sudah terisi. */
export const buildWhatsAppUrl = (
  message: string = DEFAULT_WHATSAPP_MESSAGE,
): string =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

/**
 * Mengubah nomor lokal (08xx / 8xx / 62xx / +62xx) ke format internasional tanpa tanda "+",
 * sesuai kebutuhan tautan wa.me. Nomor di luar Indonesia dibiarkan apa adanya.
 */
export const toWhatsAppNumber = (phone: string): string => {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
};

/** Tautan wa.me ke nomor peserta dengan pesan yang sudah terisi (masih bisa diedit sebelum dikirim). */
export const buildParticipantWhatsAppUrl = (
  phone: string,
  message: string,
): string =>
  `https://wa.me/${toWhatsAppNumber(phone)}?text=${encodeURIComponent(message)}`;
