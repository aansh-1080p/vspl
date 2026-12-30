"use client";

import { useRef, useState, useEffect } from "react";
import {
  motion,
  animate,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Hero, { CompanyName, useIntro } from "./Hero";
import Navigation from "./Navigation";
import { useSequence } from "./useSequence";

const chapters = [0, 0.42, 0.96];

function Story({
  progress,
  range,
  values,
  className,
  children,
}: {
  progress: MotionValue<number>;
  range: number[];
  values: number[];
  className: string;
  children: React.ReactNode;
}) {
  const opacity = useTransform(progress, range, values);
  const y = useTransform(opacity, [0, 1], [18, 0]);
  const visibility = useTransform(opacity, (v) =>
    v <= 0.001 ? "hidden" : "visible",
  );
  return (
    <motion.div className={className} style={{ opacity, y, visibility }}>
      {children}
    </motion.div>
  );
}

export default function MixerScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const { opening, finish } = useIntro();
  const container = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { scrollYProgress: rawProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });
  const eased = useSpring(rawProgress, {
    stiffness: 850,
    damping: 54,
    mass: 0.8,
    restDelta: 0.00005,
    restSpeed: 0.0005,
  });
  const reduced = useReducedMotion();
  const progress = reduced ? rawProgress : eased;
  const { status, retry } = useSequence(canvas, progress);
  const [chapter, setChapter] = useState(0);
  const ready = status === "ready";
  function current(p: number) {
    return p < 0.23 ? 0 : p < 0.66 ? 1 : 2;
  }
  useMotionValueEvent(progress, "change", (v) => setChapter(current(v)));
  useEffect(() => {
    if (ready) setChapter(current(progress.get()));
  }, [ready, progress]);

  // Chapter shortcuts have their own pace. Wheel, touch and keys always take over.
  const navigation = useRef<{ stop: () => void } | null>(null);
  useEffect(() => {
    const interrupt = () => navigation.current?.stop();
    const events = ["wheel", "touchstart", "pointerdown", "keydown"];
    events.forEach((event) =>
      window.addEventListener(event, interrupt, { passive: true }),
    );
    return () => {
      interrupt();
      events.forEach((event) => window.removeEventListener(event, interrupt));
    };
  }, []);

  function seek(index: number) {
    if (!ready || !container.current) return;
    const section = container.current;
    const about = index >= chapters.length;
    const viewport = document.documentElement.clientHeight;
    const target = about
      ? document.getElementById("about")!.offsetTop
      : section.offsetTop + (section.offsetHeight - viewport) * chapters[index];
    const top = Math.min(
      target,
      document.documentElement.scrollHeight - viewport,
    );
    navigation.current?.stop();
    if (reduced) {
      window.scrollTo(0, top);
      return;
    }
    const distance = Math.abs(window.scrollY - top) / window.innerHeight;
    navigation.current = animate(window.scrollY, top, {
      duration: Math.min(1.85, 0.4 + distance * 0.55),
      ease: [0.22, 0, 0.78, 1],
      onUpdate: (y) => window.scrollTo(0, y),
    });
  }

  return (
    <Navigation
      enabled={ready && !opening}
      onHome={() => {
        navigation.current?.stop();
        window.scrollTo(0, 0);
        eased.jump(0);
      }}
    >
      <section
        ref={container}
        id="mixer"
        tabIndex={-1}
        className="h-[565svh] relative outline-none"
        aria-label="Vardhman Sintered Products"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <Hero opening={opening} finish={finish}>
            {!ready && (
              <div
                className="loader absolute z-50 grid place-items-center"
                role="status"
              >
                {status === "failed" ? (
                  <button onClick={retry}>Unable to load frames. Retry</button>
                ) : (
                  <span
                    className="spinner animate-spin"
                    aria-label="Loading frames"
                    role="img"
                  />
                )}
              </div>
            )}

            <canvas
              className="sticky top-0 h-screen w-full"
              ref={canvas}
              aria-hidden="true"
            />
            <Story
              progress={progress}
              range={[0.05, 0.192]}
              values={[1, 0]}
              className="headline"
            >
              <CompanyName />
            </Story>
            <Story
              progress={progress}
              range={[0.208, 0.3, 0.483, 0.6]}
              values={[0, 1, 1, 0]}
              className="feature left"
            >
              <p className="kicker micro">Silvassa, India</p>
              <h2>
                Welcome <br />
                to VSPL
              </h2>
              <p>
                Since 2015, we’ve made self-lubricating bushes for mixer
                grinders, fans, washing machines and vehicles.
              </p>
            </Story>
            <Story
              progress={progress}
              range={[0.658, 0.783]}
              values={[0, 1]}
              className="feature right"
            >
              <p className="kicker micro">Sintered bronze</p>
              <h2>
                We make <br />
                bushes
              </h2>
              <p>
                The blade shaft turns inside this bronze bush. We check the
                bore, outer diameter and length to ensure a precise fit.
              </p>
            </Story>
            <footer className="chrome">
              <button
                className="scroll micro"
                disabled={!ready}
                aria-label={chapter === 2 ? "About us" : "Next chapter"}
                onClick={() => seek(chapter + 1)}
              >
                <span className="arrow">
                  <svg
                    width="16"
                    height="20"
                    viewBox="0 0 16 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    aria-hidden
                  >
                    <path d="M8 1v17m-6-6 6 6 6-6" />
                  </svg>
                </span>
                <span>{chapter === 2 ? "About us" : "Scroll to explore"}</span>
              </button>
            </footer>
          </Hero>
        </div>
      </section>
      {children}
    </Navigation>
  );
}
