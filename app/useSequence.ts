"use client";

import { useLayoutEffect, useState, type RefObject } from "react";
import { type MotionValue, transform } from "framer-motion";

const COUNT = 240;
const PACK_SIZE = 30;
// The navigation preview and the live canvas share the same decoded opening frame.
let poster: ImageBitmap | undefined;
let sequence: Blob[] | undefined;
// Hold the final bronze bush as the pinned section leaves the viewport.
const frameAt = transform(
  [0, 0.233, 0.567, 0.883, 0.95, 1],
  [0, 44, 141, 211, COUNT - 1, COUNT - 1],
);
const offset = transform(
  [0, 0.133, 0.3, 0.483, 0.7, 1],
  [0, 0, 0.115, 0.115, -0.07, -0.07],
  { ease: (t) => t * t * (3 - 2 * t) },
);
const portraitWidth = transform(
  [0, 68, 122, 153, 177, 211, COUNT - 1],
  [760, 820, 920, 1280, 1280, 900, 900],
);
const source = (i: number) =>
  "/frames/24fps/ezgif-frame-" + String(i + 1).padStart(3, "0") + ".webp";

// Keep all files in compressed form. Only decode a moving window around the
// playhead, with priority given to the requested frame and scroll direction.
function frameCache(files: Blob[], refresh: () => void, fail: () => void) {
  const decoded = new Map<number, ImageBitmap>();
  if (poster) decoded.set(0, poster);
  const pending = new Set<number>();
  let center = -1;
  let queue: number[] = [];
  let disposed = false;
  const radius = 9;

  function pump() {
    while (!disposed && pending.size < 3 && queue.length) {
      const i = queue.shift()!;
      if (i < 0 || i >= COUNT || !files[i] || pending.has(i) || decoded.has(i))
        continue;
      pending.add(i);
      createImageBitmap(files[i])
        .then((bitmap) => {
          pending.delete(i);
          if (disposed || Math.abs(i - center) > radius) bitmap.close();
          else {
            decoded.set(i, bitmap);
            if (Math.abs(i - center) <= 3 && !decoded.has(center)) refresh();
            else if (i === center) refresh();
          }
          pump();
        })
        .catch(() => {
          if (!disposed) fail();
        });
    }
  }

  return {
    get(index: number) {
      if (index !== center) {
        const direction = index > center ? 1 : -1;
        center = index;
        for (const [i, bitmap] of decoded) {
          if (i !== 0 && Math.abs(i - index) > radius) {
            bitmap.close();
            decoded.delete(i);
          }
        }
        queue = [index];
        for (let d = 1; d <= radius; d++) {
          queue.push(index + d * direction, index - d * direction);
        }
        pump();
      }
      // Allow a nearby sharp frame during a fast fling while the requested frame decodes.
      for (const delta of [0, -1, 1, -2, 2, -3, 3]) {
        const bitmap = decoded.get(index + delta);
        if (bitmap) return { bitmap, index: index + delta };
      }
    },
    dispose() {
      disposed = true;
      decoded.forEach((bitmap, i) => {
        if (i !== 0) bitmap.close();
      });
      decoded.clear();
    },
  };
}

export function useSequence(
  canvas: RefObject<HTMLCanvasElement | null>,
  progress: MotionValue<number>,
  firstFrameOnly = false,
) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);

  useLayoutEffect(() => {
    const element = canvas.current!;
    const ctx = element.getContext("2d");
    if (!ctx) {
      setStatus("failed");
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    const files: Blob[] = sequence ?? [];
    let loaded = false;
    let painted = false;
    let cleanup = () => {};

    function fail() {
      if (signal.aborted) return;
      controller.abort();
      cleanup();
      setStatus("failed");
    }

    async function loadPack(start: number) {
      const response = await fetch("/frames/packs/" + start + ".bin", { signal });
      if (!response.ok) throw new Error("Missing frame pack " + start);
      const buffer = await response.arrayBuffer();
      const sizes = new DataView(buffer);
      let cursor = 0;
      for (let index = start; index < Math.min(start + PACK_SIZE, COUNT); index++) {
        const size = sizes.getUint32(cursor, true);
        cursor += 4;
        if (!size || cursor + size > buffer.byteLength)
          throw new Error("Invalid frame pack " + start);
        files[index] = new Blob([new Uint8Array(buffer, cursor, size)], {
          type: "image/webp",
        });
        cursor += size;
      }
    }

    function activate(context: CanvasRenderingContext2D) {
      let ratio = 1;
      let portrait = false;
      let lastIndex = -1;
      let request = 0;

      const cache = frameCache(files, schedule, fail);
      function schedule() {
        if (!request && !signal.aborted) request = requestAnimationFrame(draw);
      }

      function draw() {
        request = 0;
        const p = loaded ? progress.get() : 0;
        const wanted = Math.round(frameAt(p));
        const frame = cache.get(wanted);
        if (!frame || frame.index === lastIndex) return;
        const { bitmap: image, index } = frame;
        lastIndex = index;
        const subjectWidth = portrait ? portraitWidth(index) : image.width;
        const scale = Math.min(
          element.width / subjectWidth,
          (element.height * (portrait ? 0.48 : 0.85)) / image.height,
        );
        const width = subjectWidth * scale;
        const height = image.height * scale;
        const x =
          (element.width - width) / 2 +
          (portrait ? 0 : offset(p) * element.width);
        const y =
          (element.height - height) / 2 +
          (portrait ? element.height * 0.093 : 0);
        element.style.setProperty("--fade", String(Math.min(1, index / 120)));
        element.style.setProperty("--y-inset", y / ratio + "px");
        element.style.setProperty("--x-inset", x / ratio + "px");
        element.style.setProperty("--fh", height / ratio + "px");
        element.style.setProperty("--fw", width / ratio + "px");
        context.clearRect(0, 0, element.width, element.height);
        context.drawImage(
          image,
          (image.width - subjectWidth) / 2,
          0,
          subjectWidth,
          image.height,
          x,
          y,
          width,
          height,
        );
        if (!painted) {
          painted = true;
          if (loaded) setStatus("ready");
        }
      }

      function resize() {
        const { clientWidth, clientHeight } = element;
        portrait = matchMedia(
          "(max-aspect-ratio: 19/20), (max-width: 740px) and (min-height: 531px)",
        ).matches;
        // Avoid a retina-sized backing store larger than the source detail.
        ratio = Math.min(
          window.devicePixelRatio,
          2,
          Math.max(1, 1280 / clientWidth, 720 / clientHeight),
        );
        element.width = Math.round(clientWidth * ratio);
        element.height = Math.round(clientHeight * ratio);
        element.style.setProperty("--edge", portrait ? ".085" : ".16");
        lastIndex = -1;
        cancelAnimationFrame(request);
        draw();
      }
      const observer = new ResizeObserver(resize);
      observer.observe(element);
      resize();
      const off = progress.on("change", schedule);
      cleanup = () => {
        observer.disconnect();
        off();
        cancelAnimationFrame(request);
        cache.dispose();
      };
      return schedule;
    }

    // Reveal the actual first frame while the rest of the sequence preloads.
    async function load(context: CanvasRenderingContext2D) {
      if (!poster) {
        const response = await fetch(source(0), { signal, priority: "high" });
        if (!response.ok) throw new Error("Missing first frame");
        const bitmap = await createImageBitmap(await response.blob());
        if (signal.aborted || poster) bitmap.close();
        else poster = bitmap;
        if (signal.aborted) return;
      }
      loaded = Boolean(sequence);
      const schedule = activate(context);
      if (firstFrameOnly || loaded) return;
      await Promise.all([
        ...Array.from({ length: Math.ceil((COUNT - 1) / PACK_SIZE) }, (_, i) =>
          loadPack(1 + i * PACK_SIZE),
        ),
      ]);
      if (signal.aborted) return;
      sequence = files;
      loaded = true;
      if (painted) setStatus("ready");
      schedule();
    }
    load(ctx).catch(fail);

    return () => {
      controller.abort();
      cleanup();
    };
  }, [canvas, progress, attempt, firstFrameOnly]);

  return {
    status,
    retry: () => {
      setStatus("loading");
      setAttempt((n) => n + 1);
    },
  };
}
