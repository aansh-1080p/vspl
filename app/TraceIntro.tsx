"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

const ease = (t: number, from: number, to: number) => {
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return x * x * x * (10 + x * (6 * x - 15));
};

// Dimensions use the logo's visible 230 x 98 oval as the coordinate system.
function trace(g: CanvasRenderingContext2D, t: number) {
  const e = (a: number, b: number) => ease(t, a, b);
  const turn = e(0.28, 1.86);
  const r = 115 + 40 * (1 - e(1.14, 2.29));
  const h = r * Math.cos(Math.acos(49 / 115) * turn);
  const y = 51 * Math.sin(Math.PI * e(0.19, 2.32));
  const ink = e(0, 0.4) * (1 - e(1.93, 2.37));
  const edge = ink * (1 - e(1.43, 2.22));
  const orange = "#ff500d",
    white = "#faf5ec";
  const pi = Math.PI;
  const stroke = (color: string, opacity: number, width: number) => {
    g.strokeStyle = color;
    g.globalAlpha = opacity;
    g.lineWidth = width;
    g.stroke();
  };
  g.save();
  g.rotate(-0.16 * Math.sin(pi * e(0.06, 2.32)));
  g.beginPath();
  g.ellipse(0, y, r, h, 0, 0, pi);
  stroke(white, edge * 0.72, 2);
  g.beginPath();
  g.ellipse(0, y, r, h, 0, pi, 2 * pi);
  stroke(white, edge * 0.22, 1.6);
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(s * r, -y);
    g.lineTo(s * r, y);
    stroke(white, edge * 0.74, 2);
    const start = (s * pi) / 2,
      end = start + pi * e(-0.04, 1.04);
    g.beginPath();
    g.ellipse(0, -y, r, h, 0, start, end);
    stroke(orange, ink, 2.6);
    g.beginPath();
    g.arc(r * Math.cos(end), -y + h * Math.sin(end), 3.5, 0, 2 * pi);
    g.fillStyle = white;
    g.globalAlpha = ink * (1 - e(0.66, 1.12));
    g.fill();
  }
  g.beginPath();
  g.ellipse(0, -y, r * 0.72, h * 0.72, 0, 0, 2 * pi);
  stroke(white, edge * e(0.35, 1), 2.1);
  g.restore();

  const gap = r + 17 + 64 * (1 - e(0.08, 1.89)) + 515 * e(2.38, 3.86);
  const alpha = e(0, 0.4) * (1 - e(2.59, 3.48)) * (1 - e(2.38, 3.03));
  for (const side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    g.translate(gap, 0);
    g.beginPath();
    g.moveTo(0, -47);
    g.lineTo(0, 47);
    stroke(white, alpha * 0.64, 1.8);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(22, 0);
    stroke(orange, alpha, 2.7);
    g.beginPath();
    g.moveTo(-10, 0);
    g.lineTo(0, -5);
    g.lineTo(0, 5);
    g.fillStyle = orange;
    g.fill();
    g.restore();
  }
}

export default function TraceIntro({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d");
    const hero = canvas.closest(".hero")!;
    hero.classList.add("tracing");
    let frame = 0;
    const size = () => {
      canvas.width = canvas.height = Math.round(
        canvas.clientWidth * Math.min(window.devicePixelRatio, 3),
      );
    };
    size();
    const start = performance.now();
    function tick(now: number) {
      const t = (now - start) / 1000;
      if (!g) return;
      const scale = canvas.width / 690;
      g.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
      g.clearRect(-345, -345, 690, 690);
      if (t >= 3.03) return;
      trace(g, t);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    window.addEventListener("resize", size);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", size);
      hero.classList.remove("tracing");
    };
  }, []);
  return (
    <div className="trace-intro" aria-hidden="true">
      <canvas ref={ref} />
      {children}
    </div>
  );
}
