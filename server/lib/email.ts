import { Resend } from "resend";

const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || "Sentra Halal UMP <onboarding@resend.dev>";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "";

function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    return null;
  }

  return new Resend(apiKey);
}

export async function sendRegistrationNotification(data: {
  fullName: string;
  email: string;
  phone: string;
  trainingTitle: string;
  batchName: string;
  selectedPackage: string;
  pricePaid: number;
}): Promise<void> {
  const resend = getResend();

  if (!resend || !ADMIN_EMAIL) {
    console.warn("[Email] Resend belum dikonfigurasi. Notifikasi dilewati.");
    return;
  }

  // Mencegah input pengguna diperlakukan sebagai HTML.
  const escapeHtml = (value: string | number): string =>
    String(value).replace(/[&<>"']/g, (char) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[char];
    });

  const fullName = escapeHtml(data.fullName);
  const email = escapeHtml(data.email);
  const phone = escapeHtml(data.phone);
  const trainingTitle = escapeHtml(data.trainingTitle);
  const batchName = escapeHtml(data.batchName);
  const selectedPackage = escapeHtml(data.selectedPackage);
  const pricePaid = escapeHtml(data.pricePaid.toLocaleString("id-ID"));

  // Hilangkan slash berlebih di akhir URL.
  const appUrl = (process.env.APP_URL || "").replace(/\/+$/, "");
  const dashboardUrl = appUrl ? `${appUrl}/admin/dashboard` : "";

  const dashboardButton = dashboardUrl
    ? `
      <div style="text-align: center; margin-top: 24px;">
        <a
          href="${escapeHtml(dashboardUrl)}"
          style="display: inline-block; background: #d4af37;
          color: #1e293b; text-decoration: none; padding: 12px 28px;
          border-radius: 100px; font-weight: bold; font-size: 13px;"
        >
          Lihat di Dashboard
        </a>
      </div>
    `
    : "";

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px;
      margin: 0 auto; background: #f8fafc; padding: 32px;
      border-radius: 12px;">

      <div style="background: #003da5; padding: 24px;
        border-radius: 8px; margin-bottom: 24px; text-align: center;">
        <h1 style="color: #d4af37; margin: 0; font-size: 20px;
          letter-spacing: 2px; text-transform: uppercase;">
          Sentra Halal UMP
        </h1>
        <p style="color: #93c5fd; margin: 4px 0 0; font-size: 12px;">
          Notifikasi Pendaftaran Pelatihan Baru
        </p>
      </div>

      <div style="background: white; padding: 24px;
        border-radius: 8px; border: 1px solid #e2e8f0;">

        <h2 style="color: #1e293b; margin: 0 0 16px; font-size: 16px;">
          Detail Pendaftar
        </h2>

        <table style="width: 100%; border-collapse: collapse;
          font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; color: #64748b; width: 140px;">
              Nama Lengkap
            </td>
            <td style="padding: 8px 0; font-weight: bold; color: #1e293b;">
              ${fullName}
            </td>
          </tr>

          <tr style="background: #f8fafc;">
            <td style="padding: 8px 4px; color: #64748b;">Email</td>
            <td style="padding: 8px 4px; color: #1e293b;">${email}</td>
          </tr>

          <tr>
            <td style="padding: 8px 0; color: #64748b;">No. WhatsApp</td>
            <td style="padding: 8px 0; color: #1e293b;">${phone}</td>
          </tr>

          <tr style="background: #f8fafc;">
            <td style="padding: 8px 4px; color: #64748b;">Pelatihan</td>
            <td style="padding: 8px 4px; font-weight: bold; color: #003da5;">
              ${trainingTitle}
            </td>
          </tr>

          <tr>
            <td style="padding: 8px 0; color: #64748b;">Angkatan</td>
            <td style="padding: 8px 0; color: #1e293b;">${batchName}</td>
          </tr>

          <tr style="background: #f8fafc;">
            <td style="padding: 8px 4px; color: #64748b;">Paket</td>
            <td style="padding: 8px 4px; color: #1e293b;">
              ${selectedPackage}
            </td>
          </tr>

          <tr>
            <td style="padding: 8px 0; color: #64748b;">Biaya</td>
            <td style="padding: 8px 0; font-weight: bold; color: #16a34a;">
              Rp ${pricePaid}
            </td>
          </tr>
        </table>
      </div>

      ${dashboardButton}

      <p style="text-align: center; color: #94a3b8; font-size: 11px;
        margin-top: 24px;">
        Email otomatis dari sistem Sentra Halal UMP
      </p>
    </div>
  `;

  try {
    console.log("[Email] Mengirim notifikasi pendaftaran...");
    console.log("[Email] Penerima:", ADMIN_EMAIL);
    console.log("[Email] Pengirim:", FROM_EMAIL);

    const { data: result, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `[Sentra Halal UMP] Pendaftaran Baru: ${data.fullName}`,
      html,
    });

    if (error) {
      console.error("[Email] Resend menolak pengiriman:", error);
      return;
    }

    console.log("[Email] Permintaan diterima oleh Resend:", {
      id: result?.id,
      to: ADMIN_EMAIL,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);

    console.error("[Email] Gagal mengirim notifikasi:", message);
  }
}
