const formatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
});

/** Harga 0 ditampilkan sebagai "Gratis", bukan "Rp 0". */
export const formatRupiah = (value: number): string =>
  value === 0 ? "Gratis" : formatter.format(value);
