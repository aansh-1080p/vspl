"use client";

import ProductImage from "./products/ProductImage";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import ScrollRail from "./ScrollRail";
import ActionButton from "./ActionButton";
import SectionIntro from "./SectionIntro";
import { products } from "./products/catalog";
import styles from "./productScroll.module.css";

const last = products.length - 1;
const ease = (t: number) => t * t * (3 - 2 * t);
type ItemProps = { position: MotionValue<number>; index: number };

function ProductName({ position, index }: ItemProps) {
  // Project equally spaced rows onto the visible half of a vertical wheel.
  const angle = useTransform(position, (p) =>
    Math.max(-Math.PI / 2, Math.min(Math.PI / 2, (index - p) * 0.3)),
  );
  // Move the focus down the window as the list advances, starting near the intro.
  const y = useTransform(
    () => Math.sin(angle.get()) * 46 + (position.get() / last - 0.5) * 65 + "%",
  );
  const scaleY = useTransform(angle, (a) => Math.cos(a));
  const opacity = useTransform(position, (p) => {
    const distance = Math.abs(index - p);
    const focus = 1 - ease(Math.min(1, Math.max(0, (distance - 0.2) / 0.6)));
    return focus + (1 - focus) * Math.max(0, 0.115 - distance * 0.022);
  });
  return (
    <motion.li style={{ y, scaleY, opacity }}>{products[index].name}</motion.li>
  );
}

function Photo({ position, index }: ItemProps) {
  // Each layer wipes over the preceding photo. Reversing reveals the exact same frame.
  const wipe = useTransform(
    position,
    [index - 0.8, index - 0.2],
    ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
    { ease },
  );
  const scale = useTransform(
    position,
    [index - 0.72, index, index + 0.72],
    [1.045, 1, 1.045],
    { ease },
  );
  return (
    <motion.div className={styles.photo} style={{ clipPath: wipe }}>
      <motion.div style={{ scale }}>
        <ProductImage product={products[index]} />
      </motion.div>
    </motion.div>
  );
}

export default function ProductScroll() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const reduced = useReducedMotion();
  const position = useTransform(scrollYProgress, (p) => {
    const row = Math.max(0, Math.min(last, p * (last + 0.34) - 0.17));
    return reduced ? Math.round(row) : row;
  });
  return (
    <section
      id="products"
      className={styles.section}
      aria-labelledby="products-title"
    >
      <div className={styles.introduction}>
        <SectionIntro id="products-title" number="S.02" label="Products">
          A fan motor and a crane joint need different fits. Explore our{" "}
          <strong>eight bush designs</strong>, from thin sleeves to
          self-aligning spherical bushes.
        </SectionIntro>
      </div>
      <div
        ref={track}
        className={styles.track}
        style={{ height: `${100 + last * 37}svh` }}
      >
        <div className={styles.stage}>
          <ScrollRail progress={scrollYProgress} />
          <div className={styles.wheel}>
            <ol>
              {products.map(({ file }, index) => (
                <ProductName key={file} index={index} position={position} />
              ))}
            </ol>
          </div>
          <ScrollRail right progress={scrollYProgress} />
          <div className={styles.preview}>
            <div className={styles.card} aria-hidden="true">
              {products.map(({ file }, index) => (
                <Photo key={file} index={index} position={position} />
              ))}
            </div>
            <ActionButton href="/products">See All Products</ActionButton>
          </div>
        </div>
      </div>
    </section>
  );
}
