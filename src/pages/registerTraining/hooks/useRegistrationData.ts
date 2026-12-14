import { useEffect, useState } from "react";
import { api } from "../../../services/api";
import { IBatch, ITraining } from "../../../types";

export const useRegistrationData = (slug?: string, batchId?: string) => {
  const [training, setTraining] = useState<ITraining | null>(null);
  const [batch, setBatch] = useState<IBatch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug || !batchId) {
      setLoading(false);
      return;
    }
    let cancelled = false;

    api
      .getTrainings()
      .then((list: ITraining[]) => {
        if (cancelled) return;
        const tr = list.find((x) => x.slug === slug) ?? null;
        setTraining(tr);
        setBatch(tr?.batches?.find((b) => b.id === batchId) ?? null);
      })
      .catch((err) =>
        console.error("Failed to load training info for registration:", err),
      )
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true; // hindari setState setelah halaman ditinggalkan
    };
  }, [slug, batchId]);

  return { training, batch, loading };
};
