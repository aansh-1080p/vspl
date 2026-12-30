"use client";

import TraceIntro from "./TraceIntro";
import Image from "next/image";
import { useEffect, useState, createContext, useContext, useRef } from "react";

import { useMotionValue } from "framer-motion";
import { useSequence } from "./useSequence";

export const InitialVisit = createContext(true);

// The root layout survives route changes. Only its initial render can play the intro.
export function IntroVisit({ children }: { children: React.ReactNode }) {
  const [initial, setInitial] = useState(true);
  useEffect(() => setInitial(false), []);
  return (
    <InitialVisit.Provider value={initial}>{children}</InitialVisit.Provider>
  );
}

export function CompanyName() {
  return (
    <h1 aria-label="Vardhman Sintered Products">
      <svg viewBox="0 0 1000 210" aria-hidden>
        <text
          x="1"
          y="150"
          fontSize="101"
          textLength="355"
          lengthAdjust="spacingAndGlyphs"
        >
          VARDHMAN
        </text>
        <text
          x="635"
          y="98"
          fontSize="101"
          textLength="364"
          lengthAdjust="spacingAndGlyphs"
        >
          SINTERED
        </text>
        <text
          x="635"
          y="200"
          fontSize="101"
          textLength="364"
          lengthAdjust="spacingAndGlyphs"
        >
          PRODUCTS
        </text>
      </svg>
      <span className="mobile-title">
        Vardhman <br />
        Sintered Products
      </span>
    </h1>
  );
}

export function HomePreview() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useMotionValue(0);
  useSequence(canvas, progress, true);
  return (
    <div className="hero">
      <div className="hero-content stage">
        <canvas ref={canvas} className="h-screen w-full" />
        <div className="headline">
          <CompanyName />
        </div>
      </div>
    </div>
  );
}

export function Logo() {
  return (
    <span className="vspl-logo">
      <Image
        src="/vspl.png"
        width={274}
        height={140}
        alt="VSPL"
        unoptimized
        loading="eager"
      />
    </span>
  );
}

export function IntroMark() {
  return (
    <div className="opening-mark" aria-hidden="true">
      <Logo />
      <span className="letters" />
    </div>
  );
}

export function useIntro() {
  const [opening, setOpening] = useState(useContext(InitialVisit));

  useEffect(() => {
    if (!opening) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches || window.scrollY > 0) {
      setOpening(false);
      return;
    }
    const skip = () => setOpening(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Tab") skip();
    };
    // The page remains usable if the browser cancels the CSS animation.
    const fallback = window.setTimeout(skip, 5700);
    window.addEventListener("keydown", key);
    reduce.addEventListener("change", skip);
    return () => {
      window.clearTimeout(fallback);
      window.removeEventListener("keydown", key);
      reduce.removeEventListener("change", skip);
    };
  }, [opening]);

  return { opening, finish: () => setOpening(false) };
}

export default function Hero({
  opening,
  finish,
  children,
}: {
  opening: boolean;
  finish: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className={opening ? "hero opening" : "hero"}>
      <div
        className="aperture"
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget && e.animationName === "open-oval")
            finish();
        }}
      >
        <div className="hero-content stage" inert={opening}>
          {children}
        </div>
      </div>
      {opening && (
        <TraceIntro>
          <Logo />
        </TraceIntro>
      )}
    </div>
  );
}
