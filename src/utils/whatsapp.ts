import {
  DEFAULT_WHATSAPP_MESSAGE,
  WHATSAPP_NUMBER,
} from "../constants/contact";

/** Membuat tautan wa.me dengan pesan yang sudah terisi. */
export const buildWhatsAppUrl = (
  message: string = DEFAULT_WHATSAPP_MESSAGE,
): string => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
