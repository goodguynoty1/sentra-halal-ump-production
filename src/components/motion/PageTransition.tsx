import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { useLocation } from "react-router-dom";

/** Fade halus saat berpindah halaman (opacity saja agar posisi sticky/fixed aman). */
export const PageTransition: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
};
