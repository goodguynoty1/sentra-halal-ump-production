import { useEffect, useState } from "react";

export function useFetch<T>(fetcher: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((result) => !cancelled && setData(result))
      .catch((err) => {
        console.error(err);
        if (!cancelled) setError(err);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true; // jangan setState setelah halaman ditinggalkan
    };
    // fetcher sengaja tidak jadi dependensi: dipanggil sekali saat mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, loading, error };
}
