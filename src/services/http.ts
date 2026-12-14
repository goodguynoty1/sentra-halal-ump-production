// Sesi login disimpan server di cookie HttpOnly. Browser mengirimnya otomatis pada setiap

// permintaan ke alamat yang sama, jadi tidak ada token yang disimpan atau dikirim manual dari JavaScript.

export const SESSION_EXPIRED_EVENT = "auth:session-expired";

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";

  body?: unknown;

  auth?: boolean; // endpoint khusus pengurus: jika server menjawab 401, sesi dianggap berakhir

  errorMessage: string; // pesan jika server tidak memberi message
}

export async function request<T = any>(
  path: string,

  { method = "GET", body, auth = false, errorMessage }: RequestOptions,
): Promise<T> {
  const headers: Record<string, string> = {};

  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(path, {
    method,

    headers,

    credentials: "same-origin",

    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Respons tanpa body JSON tidak membuat error aneh

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // Sesi berakhir: beri tahu aplikasi agar kembali ke halaman login

    if (res.status === 401 && auth) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    throw new Error(data?.message || errorMessage);
  }

  return data as T;
}
