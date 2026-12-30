"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let frame = 0;
    let position = 0;
    let target = 0;
    let last = 0;

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function tick(time: number) {
      frame = 0;
      // Give up control if a link, scrollbar or another animation moved the page.
      if (
        Math.abs(window.scrollY - position) > 1 ||
        getComputedStyle(root).overflowY === "hidden"
      )
        return;
      const elapsed = Math.min(64, Math.max(4, time - last));
      last = time;
      // Time-based easing keeps the same short glide on 60 and 120 Hz screens.
      position += (target - position) * (1 - Math.exp(-elapsed / 85));
      if (Math.abs(target - position) < 0.5) position = target;
      window.scrollTo({ top: position, behavior: "instant" });
      if (position !== target) frame = requestAnimationFrame(tick);
    }

    function wheel(event: WheelEvent) {
      if (
        reduced.matches ||
        !event.cancelable ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        (event.target instanceof Element &&
          event.target.closest(
            "input, textarea, select, [contenteditable], [data-native-scroll]",
          )) ||
        getComputedStyle(root).overflowY === "hidden"
      ) {
        stop();
        return;
      }
      const max = root.scrollHeight - root.clientHeight;
      if (max <= 0) return;
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? root.clientHeight
            : 1;
      const delta = event.deltaY * unit * 0.88;
      event.preventDefault();
      if (!frame || Math.abs(window.scrollY - position) > 1) {
        position = target = window.scrollY;
      }
      // Reverse immediately instead of finishing the previous wheel gesture.
      if ((target - position) * delta < 0) target = position;
      target = Math.min(max, Math.max(0, target + delta));
      if (!frame && target !== position) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    const interrupt = [
      "pointerdown",
      "touchstart",
      "keydown",
      "blur",
      "resize",
      "hashchange",
      "popstate",
    ];
    interrupt.forEach((name) =>
      window.addEventListener(name, stop, { passive: true }),
    );
    reduced.addEventListener("change", stop);
    window.addEventListener("wheel", wheel, { passive: false });
    return () => {
      stop();
      window.removeEventListener("wheel", wheel);
      reduced.removeEventListener("change", stop);
      interrupt.forEach((name) => window.removeEventListener(name, stop));
    };
  }, [pathname]);

  return null;
}
