"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import styles from "./scrollRail.module.css";

export default function ScrollRail({
  progress,
  right = false,
}: {
  progress: MotionValue<number>;
  right?: boolean;
}) {
  const y = useTransform(progress, [0, 1], ["-43%", "43%"]);
  return (
    <div
      aria-hidden="true"
      className={right ? styles.rail + " " + styles.right : styles.rail}
    >
      <motion.div style={{ y }} />
    </div>
  );
}
