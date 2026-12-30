"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import styles from "./about.module.css";

export default function SectionIntro({
  id,
  number,
  label,
  children,
  earlyFinish = false,
}: {
  id: string;
  number: string;
  label: string;
  children: ReactNode;
  earlyFinish?: boolean;
}) {
  const intro = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: intro,
    offset: ["start 82%", earlyFinish ? "start 49%" : "start 40%"],
  });
  // One continuous diagonal gradient sweeps across the natural line breaks.
  const ink = useTransform(scrollYProgress, (progress) => {
    const stop = progress * 148 - 48;
    return `linear-gradient(130deg, var(--ink-color, #101010) ${stop}%, var(--muted-color, #c7c7c7) ${stop + 48}%)`;
  });
  return (
    <div className={styles.intro} ref={intro}>
      <h2 id={id} className={styles.label}>
        <span aria-hidden="true">{number}</span>
        <span>{label}</span>
      </h2>
      <motion.p className={styles.copy} style={{ backgroundImage: ink }}>
        {children}
      </motion.p>
    </div>
  );
}
