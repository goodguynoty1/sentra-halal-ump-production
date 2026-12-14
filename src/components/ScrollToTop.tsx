import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Mengembalikan posisi scroll ke paling atas setiap kali halaman (pathname)
 * berubah. Jika URL memiliki hash (#id), scroll ke elemen tersebut.
 */
export const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};
