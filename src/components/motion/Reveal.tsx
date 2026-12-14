import React from "react";
import { motion, useReducedMotion } from "motion/react";

type Direction = "up" | "down" | "left" | "right" | "none";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: Direction;
  distance?: number;
  /** true = animasi langsung saat mount (untuk banner), false = saat masuk viewport */
  immediate?: boolean;
}

const offset = (direction: Direction, distance: number) => {
  switch (direction) {
    case "up":
      return { y: distance };
    case "down":
      return { y: -distance };
    case "left":
      return { x: distance };
    case "right":
      return { x: -distance };
    default:
      return {};
  }
};

const EASE = [0.16, 1, 0.3, 1] as const;

/** Membungkus elemen agar muncul dengan fade + slide halus. */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className,
  delay = 0,
  duration = 0.6,
  direction = "up",
  distance = 28,
  immediate = false,
}) => {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  const hidden = { opacity: 0, ...offset(direction, distance) };
  const shown = { opacity: 1, x: 0, y: 0 };
  const transition = { duration, delay, ease: EASE };

  return immediate ? (
    <motion.div
      className={className}
      initial={hidden}
      animate={shown}
      transition={transition}
    >
      {children}
    </motion.div>
  ) : (
    <motion.div
      className={className}
      initial={hidden}
      whileInView={shown}
      viewport={{ once: true, amount: 0.15, margin: "0px 0px -40px 0px" }}
      transition={transition}
    >
      {children}
    </motion.div>
  );
};

/** Delay bertahap untuk item grid: kolom ke-n muncul sedikit setelah kolom sebelumnya. */
export const stagger = (index: number, perRow = 4, step = 0.08) =>
  (index % perRow) * step;
