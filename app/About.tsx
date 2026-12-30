"use client";

import SectionIntro from "./SectionIntro";
import ActionButton from "./ActionButton";
import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import styles from "./about.module.css";

const facts = [
  {
    value: "2015",
    name: "Year founded",
    icon: "M3 6h18v15H3zM3 10h18M7 3v5m10-5v5M7 15h3m4 0h3",
  },
  {
    value: "Silvassa",
    name: "Manufacturing base",
    icon: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  },
  {
    value: "15,000+",
    name: "Square feet",
    icon: "M3 3h18v18H3zM7 7h6M7 7v6M17 17h-6m6 0v-6M7 7l10 10",
  },
  {
    value: "55+",
    name: "Employees",
    icon: "M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21v-2c0-6 16-6 16 0v2M17 4a4 4 0 0 1 0 8m2 3c2 1 3 2 3 5",
  },
];

export default function About() {
  const poster = useRef<HTMLDivElement>(null);
  const { scrollYProgress: photoProgress } = useScroll({
    target: poster,
    offset: ["start end", "end start"],
  });
  const y = useTransform(photoProgress, [0, 1], ["-9%", "9%"]);
  return (
    <section className={styles.about} id="about" aria-labelledby="about-title">
      <SectionIntro id="about-title" number="S.01" label="About us">
        At Vardhman Sintered Products, we manufacture{" "}
        <strong>
          sintered bronze bushes, semi-bronze bushes, iron bushes and structural
          parts
        </strong>{" "}
        for appliances and vehicles.
      </SectionIntro>
      <div id="company-facts" className={styles.profile}>
        <div ref={poster} className={styles.photo}>
          <motion.div className={styles.poster} style={{ y }}>
            <Image
              src="/hd/photos/production.webp"
              alt="A woman inspecting cans on a factory production line"
              width={2048}
              height={1369}
              sizes="(max-width: 720px) 90vw, (orientation: portrait) 90vw, 47.125vw"
            />
          </motion.div>
        </div>
        <div className={styles.info}>
          <dl className={styles.facts}>
            {facts.map(({ value, name, icon }) => (
              <div key={name}>
                <svg
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  aria-hidden="true"
                >
                  <path d={icon} />
                </svg>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.more}>
            <p>
              A small change in bore diameter can affect how a shaft turns. At
              our Silvassa plant, we check the metal powder, monitor the furnace
              and measure each batch against the customer’s drawing.
            </p>
            <ActionButton href="/about-us">About Us</ActionButton>
          </div>
        </div>
      </div>
    </section>
  );
}
