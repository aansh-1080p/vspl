"use client";

import Image from "next/image";
import { useContext, useEffect, useRef, useState } from "react";
import { InitialVisit } from "../Hero";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import ScrollRail from "../ScrollRail";
import productStyles from "../products/products.module.css";
import ActionButton from "../ActionButton";
import SectionIntro from "../SectionIntro";
import styles from "./page.module.css";

const principles = [
  [
    "Mission",
    "We make sintered bushes and structural parts that fit our customers’ drawings and stand up to daily use. We check the metal powders, monitor sintering and measure the finished parts against the specification.",
    "istockphoto-1825645453-612x612",
  ],
  [
    "Vision",
    "We want manufacturers to turn to VSPL from the first prototype through to full production. Our goal is to help them build appliances and vehicles that run smoothly for longer.",
    "istockphoto-1262389979-612x612",
  ],
  [
    "Ethics",
    "We give customers an honest assessment of what we can make. We protect their drawings, report any deviation from agreed specifications and take responsibility for correcting it.",
    "images",
  ],
];

const values = [
  [
    "Honesty",
    "We communicate openly and truthfully. We acknowledge our mistakes and explain how we use the information and resources entrusted to us.",
  ],
  [
    "Respect",
    "We treat people with dignity, follow the rules and protect the environments where we work. We consider how our actions affect others.",
  ],
  [
    "Integrity",
    "We follow through on what we say, honour our commitments and apply the same ethical standards to every decision.",
  ],
  [
    "Loyalty",
    "We safeguard confidential information, give our best in every task and make decisions with the well-being of the whole organisation in mind.",
  ],
  [
    "Reliability",
    "We check each batch against the agreed specifications and keep customers informed if anything could affect delivery.",
  ],
];

function Introduction() {
  const photo = useRef<HTMLDivElement>(null);
  const progress = useScroll({
    target: photo,
    offset: ["start end", "end start"],
  }).scrollYProgress;
  const drift = useTransform(progress, [0, 1], ["-8%", "8%"]);
  return (
    <>
      <AboutHero />
      <section className={styles.intro}>
        <SectionIntro number="S.01" label="About us" id="company-title">
          We make the sintered bushes that keep shafts turning in everyday
          appliances and vehicles.
        </SectionIntro>
        <div className={styles.profile} ref={photo}>
          <figure>
            <motion.div style={{ y: drift }}>
              <Image
                src="/hd/gallery/2.webp"
                alt="A batch of sintered bronze bushes"
                fill
                unoptimized
              />
            </motion.div>
          </figure>
          <p>
            At our plant in Silvassa, we turn bronze, semi-bronze and iron
            powders into bushes and structural parts. You’ll find our components
            in mixer grinders, fans, air coolers, washing machines and
            automobiles.
          </p>
        </div>
      </section>
    </>
  );
}

type RowProps = { position: MotionValue<number>; index: number };

function Principle({ position, index }: RowProps) {
  const [name, copy, file] = principles[index];
  const y = useTransform(position, (p) => (index - p) * 100 + "%");
  // Only the photo tracks fractional scroll. CSS completes each caption change.
  const offset = useTransform(
    position,
    (p) => Math.sign(index - Math.round(p)) * 105 + "%",
  );
  const opacity = useTransform(position, (p) =>
    Math.round(p) === index ? 1 : 0,
  );
  const visibility = useTransform(position, (p) =>
    Math.round(p) === index ? "visible" : "hidden",
  );
  return (
    <div className={styles.entry}>
      <motion.div className={styles.caption} style={{ visibility, opacity }}>
        <h3>
          <motion.span style={{ y: offset }}>{name}</motion.span>
        </h3>
        <p>
          <motion.span style={{ y: offset }}>{copy}</motion.span>
        </p>
      </motion.div>
      <div className={styles.slide}>
        <motion.div style={{ y }}>
          <Image src={`/hd/photos/${file}.webp`} alt="" fill unoptimized />
        </motion.div>
      </div>
    </div>
  );
}

function Principles() {
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const position = useTransform(
    scrollYProgress,
    [0.08, 0.92],
    [0, principles.length - 1],
  );
  const x = useTransform(position, (p) => Math.round(p) * 100 + "%");
  return (
    <section ref={track} className={styles.principles}>
      <div className={styles.split}>
        <h2 className={styles.tag}>
          <span>S.02</span>Our principles
        </h2>
        <div className={styles.counter} aria-hidden="true">
          <motion.i style={{ x }} />
          {principles.map(([name], i) => (
            <span key={name}>0{i + 1}</span>
          ))}
        </div>
        {principles.map(([name], index) => (
          <Principle key={name} position={position} index={index} />
        ))}
      </div>
    </section>
  );
}

function Value({ position, index }: RowProps) {
  const [name, description] = values[index];
  const y = useTransform(position, (p) => Math.max(-1, Math.min(1, index - p)) * 12 + "%");
  const ink = useTransform(
    position,
    [index - 0.85, index, index + 0.85],
    [0.16, 1, 0.16],
  );
  const reveal = useTransform(
    position,
    [index - 0.52, index - 0.22, index + 0.22, index + 0.52],
    [0, 1, 1, 0],
  );
  const float = useTransform(
    position,
    [index - 0.6, index + 0.6],
    ["15%", "-15%"],
  );
  return (
    <div className={styles.value}>
      <motion.h3 style={{ y, opacity: ink }}>{name}</motion.h3>
      <motion.p style={{ y: float, opacity: reveal }}>{description}</motion.p>
    </div>
  );
}

function Values() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const position = useTransform(
    scrollYProgress,
    [0.04, 0.96],
    [0, values.length - 1],
  );
  return (
    <section className={styles.values}>
      <h2 className={styles.tag}>
        <span>S.03</span>Values
      </h2>
      <div ref={track} className={styles.track}>
        <div className={styles.stage}>
          <ScrollRail progress={scrollYProgress} />
          <ScrollRail right progress={scrollYProgress} />
          {values.map(([name], index) => (
            <Value key={name} position={position} index={index} />
          ))}
        </div>
      </div>
      <div className={styles.cta}>
        <ActionButton href="/contact-us">Let’s collaborate</ActionButton>
      </div>
    </section>
  );
}

export function AboutHero() {
  // Client navigation has already played the entrance in the route preview.
  const initial = useContext(InitialVisit);
  const [entrance, setEntrance] = useState(initial ? "waiting" : "done");
  useEffect(() => {
    if (entrance !== "waiting") return;
    let cancelled = false;
    const photo = new window.Image();
    photo.src = "/hd/photos/team.webp";
    const ready = () => {
      if (!cancelled) setEntrance("ready");
    };
    const fallback = window.setTimeout(ready, 1500);
    photo.decode().then(ready, ready);
    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
    };
  }, [entrance]);
  return (
    <header
      data-about-entrance={entrance}
      onAnimationEnd={(event) => {
        if (
          entrance === "ready" &&
          event.target === event.currentTarget.querySelector("p")
        )
          setEntrance("done");
      }}
      className={productStyles.hero + " " + styles.team}
    >
      <h1>
        Vardhman
        <br />
        Sintered Products
      </h1>
      <p>
        Silvassa, India
        <br />
        Since 2015
      </p>
      <nav className={productStyles.links} aria-label="Related pages">
        <ActionButton href="/products">Products</ActionButton>
        <ActionButton href="/contact-us#enquiry">Enquiry</ActionButton>
      </nav>
    </header>
  );
}
export function AboutHeroPreview() {
  return (
    <article className={styles.company}>
      <AboutHero />
    </article>
  );
}
export default function Company() {
  return (
    <article className={styles.company}>
      <Introduction />
      <Principles />
      <Values />
    </article>
  );
}
