"use client";

import { useEffect, useState } from "react";
import ActionButton from "../ActionButton";
import SectionIntro from "../SectionIntro";
import styles from "./products.module.css";
import { products } from "./catalog";

import ProductImage from "./ProductImage";

export function ProductsHero() {
  return (
    <header className={styles.hero}>
      <h1>
        Sintered bushes for
        <br />
        motors and machinery
      </h1>
      <p>
        Made in Silvassa, India
        <br />
        Since 2015
      </p>
      <nav aria-label="Related pages" className={styles.links}>
        <ActionButton href="/about-us">About Us</ActionButton>
        <ActionButton href="/contact-us#enquiry">Enquiry</ActionButton>
      </nav>
    </header>
  );
}
export function ProductsHeroPreview() {
  return (
    <article className={styles.page}>
      <ProductsHero />
    </article>
  );
}
export default function Products() {
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => {
    if (!selected) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [selected]);
  return (
    <article className={styles.page}>
      <ProductsHero />
      <div className={styles.introduction}>
        <SectionIntro id="range-intro" number="S.01" label="Products">
          Choose a bush by its shape, material and fit. We make bronze,
          semi-bronze and iron components for appliances, vehicles and
          industrial equipment.
        </SectionIntro>
      </div>
      <div className={styles.heading} id="range">
        <h2>Our range</h2>
        <p>0{products.length} products</p>
      </div>
      <ul className={styles.grid}>
        {products.map((product, index) => (
          <li key={product.file}>
            <button
              type="button"
              className={styles.product}
              aria-expanded={selected === product.file}
              aria-label={product.name}
              aria-describedby={`description-${product.file}`}
              onClick={() =>
                setSelected(selected === product.file ? null : product.file)
              }
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setSelected(product.file);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") setSelected(null);
              }}
              onBlur={() =>
                setSelected((current) =>
                  current === product.file ? null : current,
                )
              }
            >
              <span className={styles.card}>
                <span className={styles.index}>0{index + 1}</span>
                <ProductImage product={product} />
                <span
                  className={styles.description}
                  id={`description-${product.file}`}
                >
                  {product.description}
                </span>
              </span>
              <span className={styles.name}>{product.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <footer className={styles.quality}>
        <SectionIntro
          id="quality-intro"
          number="S.02"
          label="Custom"
          earlyFinish
        >
          Need a custom fit? Send a drawing with the bore, outside diameter and
          length, along with the material and quantity you need.
        </SectionIntro>
        <ActionButton href="/contact-us#enquiry">Enquiry</ActionButton>
      </footer>
    </article>
  );
}
