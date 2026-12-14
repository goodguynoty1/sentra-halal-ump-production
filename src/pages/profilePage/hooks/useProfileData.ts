import { useEffect, useState } from "react";
import { api } from "../../../services/api";
import {
  FALLBACK_GALLERY,
  FALLBACK_STRUCTURE,
  GalleryView,
  StaffView,
} from "../data";

export const useProfileData = () => {
  const [structure, setStructure] = useState<StaffView[]>([]);
  const [gallery, setGallery] = useState<GalleryView[]>([]);

  useEffect(() => {
    let cancelled = false;

    // allSettled: kalau satu API gagal, yang lain tetap memakai data dari server
    Promise.allSettled([api.getStaff(), api.getGallery()]).then(
      ([staffRes, galleryRes]) => {
        if (cancelled) return;
        setStructure(
          staffRes.status === "fulfilled" && staffRes.value.length > 0
            ? staffRes.value
            : FALLBACK_STRUCTURE,
        );
        setGallery(
          galleryRes.status === "fulfilled" && galleryRes.value.length > 0
            ? galleryRes.value
            : FALLBACK_GALLERY,
        );
      },
    );

    return () => {
      cancelled = true;
    };
  }, []);

  return { structure, gallery };
};
