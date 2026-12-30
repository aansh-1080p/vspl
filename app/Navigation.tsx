"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import SiteFooter from "./SiteFooter";
import { HomePreview, IntroMark, Logo } from "./Hero";
import { AboutHeroPreview } from "./about-us/Company";
import { ProductsHeroPreview } from "./products/Products";
import Contact from "./contact-us/Contact";
import {
  PageTransition,
  titles,
  type Destination,
  type Route,
} from "./PageLink";
import styles from "./navigation.module.css";

const previews = {
  "/": HomePreview,
  "/about-us": AboutHeroPreview,
  "/products": ProductsHeroPreview,
  "/contact-us": Contact,
};
const pages = [
  { label: titles["/about-us"], href: "/about-us" },
  { label: titles["/products"], href: "/products" },
  { label: titles["/contact-us"], href: "/contact-us" },
];

type Props = {
  children: ReactNode;
  enabled: boolean;
  onHome?: () => void;
};

export default function Navigation({ children, enabled, onHome }: Props) {
  const [transition, setTransition] = useState<
    "idle" | "opening" | "sliding" | "replaying"
  >("idle");
  const committed = useRef(false);
  const [compact, setCompact] = useState(false);
  const replaying = transition === "replaying";
  const shifting = transition === "sliding";
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [hidden, setHidden] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const [target, setTarget] = useState<Destination>("/");
  const destination = target.split("#")[0] as Route;
  const Preview = previews[destination];
  const trigger = useRef<HTMLButtonElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const afterClose = useRef<(() => void) | null>(null);
  const open = phase === "open";
  const active = phase !== "closed";

  useEffect(() => {
    if (active) return;
    let anchor = window.scrollY;
    const scroll = () => {
      // Ignore fractional trackpad jitter and elastic overscroll.
      const y = Math.max(
        0,
        Math.min(
          window.scrollY,
          document.documentElement.scrollHeight - innerHeight,
        ),
      );
      if (y <= 4 || Math.abs(y - anchor) >= 5) {
        setHidden(y > 4 && y > anchor);
        anchor = y;
      }
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, [active]);

  function commit() {
    if (committed.current) return;
    committed.current = true;
    router.push(target);
  }

  function shiftTo(route: Destination) {
    if (transition !== "idle") return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (route.split("#")[0] === pathname) {
      const reset = () => {
        if (route !== location.pathname + location.hash)
          window.history.replaceState(null, "", route);
        if (route.endsWith("#enquiry"))
          document.getElementById("enquiry")?.scrollIntoView();
        else if (onHome) onHome();
        else window.scrollTo({ top: 0, behavior: "instant" });
      };
      if (open && !reduced && route === pathname) {
        setTransition("replaying");
        setPhase("closed");
        setHidden(false);
        reset();
      } else if (open) close(reset);
      else reset();
      return;
    }
    setTarget(route);
    if (reduced) {
      router.push(route);
      return;
    }
    router.prefetch(route.split("#")[0]);
    setCompact(!open);
    if (!open) show();
    setTransition("opening");
  }

  // Both entry points wait for the same lowered page, even mid-transition.
  useLayoutEffect(() => {
    if (transition !== "opening") return;
    let cancelled = false;
    const pending: Promise<unknown>[] = page
      .current!.getAnimations()
      .map((a) => a.finished);
    // Wait for the actual CSS hero photo before moving the new screen into view.
    const hero = preview.current?.querySelector("article > header");
    let timeout: number | undefined;
    if (hero) {
      const url =
        getComputedStyle(hero).backgroundImage.match(
          /url\(["']?([^"')]+)/,
        )?.[1];
      if (url) {
        const photo = new Image();
        photo.src = url;
        pending.push(
          Promise.race([
            photo.decode(),
            new Promise<void>((resolve) => {
              timeout = window.setTimeout(resolve, 1500);
            }),
          ]),
        );
      }
    }
    Promise.allSettled(pending).then(() => {
      if (!cancelled) setTransition("sliding");
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [transition]);

  useEffect(() => {
    if (replaying) {
      const fallback = window.setTimeout(() => setTransition("idle"), 3500);
      return () => window.clearTimeout(fallback);
    }
    if (!shifting) return;
    // A cancelled animation must never strand the visitor in the preview.
    const fallback = window.setTimeout(commit, 3000);
    return () => window.clearTimeout(fallback);
  }, [shifting, replaying, router, target]);

  function show() {
    afterClose.current = null;
    page.current!.style.setProperty("--page-y", window.scrollY + "px");
    setHidden(false);
    setPhase("open");
  }

  function close(action?: () => void) {
    afterClose.current = action ?? null;
    trigger.current?.focus({ preventScroll: true });
    setPhase("closing");
  }

  useEffect(() => {
    if (!open || transition !== "idle") return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, transition]);

  // Wait for the live page to return before unlocking scroll and seeking.
  // No timeout is needed when transitions are disabled or interrupted.
  useLayoutEffect(() => {
    if (phase === "closed") {
      const action = afterClose.current;
      afterClose.current = null;
      action?.();
    }
    if (phase !== "closing") return;
    let cancelled = false;
    const transitions = page.current!.getAnimations();
    Promise.allSettled(transitions.map((a) => a.finished)).then(() => {
      if (!cancelled) setPhase("closed");
    });
    return () => {
      cancelled = true;
    };
  }, [phase]);

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    // Keep standard link behavior for new tabs and modified clicks.
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    const { origin, href, pathname: destination } = event.currentTarget;
    if (
      origin === window.location.origin &&
      Object.hasOwn(titles, destination)
    ) {
      shiftTo(destination as Route);
    } else {
      close(() => window.location.assign(href));
    }
  }

  return (
    <div
      className={styles.shell}
      data-replaying={replaying}
      data-compact={compact}
      data-phase={phase}
      data-shifting={shifting}
    >
      <header
        className={styles.header}
        data-hidden={hidden && !active}
        inert={!enabled || transition !== "idle"}
        onFocusCapture={(e) => {
          if (e.target.matches(":focus-visible")) setHidden(false);
        }}
      >
        <button
          className={styles.brand}
          aria-label="VSPL home"
          onClick={() => shiftTo("/")}
        >
          <Logo />
          <span aria-hidden="true" className={styles.roll}>
            {["V", "S", "P", "L"].map((letter) => (
              <span key={letter} />
            ))}
          </span>
        </button>
        <button
          className={styles.toggle}
          ref={trigger}
          aria-expanded={open && !compact && !shifting}
          aria-controls="site-menu"
          aria-label={open && !compact ? "Close menu" : "Menu"}
          onClick={() => (open ? close() : show())}
        >
          <span className={styles.label} aria-hidden="true">
            <span>Menu</span>
          </span>
          <span aria-hidden="true" className={styles.icon} />
        </button>
        {compact && (
          <div className={styles.titles} aria-hidden="true">
            <span>{titles[pathname as Route]}</span>
            <span>{titles[destination]}</span>
          </div>
        )}
        <nav
          id="site-menu"
          className={styles.panel}
          aria-label="Site navigation"
          inert={!open}
        >
          <ul>
            {pages.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={navigate}
                  aria-current={href === pathname ? "page" : undefined}
                >
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {open && (
          <button
            tabIndex={-1}
            className={styles.dismiss}
            onClick={() => close()}
            aria-label="Return to page"
          />
        )}
      </header>
      <div
        ref={page}
        className={styles.page}
        inert={active || shifting || replaying}
      >
        <PageTransition.Provider value={shiftTo}>
          <main>{children}</main>
          <SiteFooter />
        </PageTransition.Provider>
      </div>
      {replaying && (
        <div
          className="repeat-intro"
          aria-hidden="true"
          onAnimationEnd={(event) => {
            if (
              event.target === event.currentTarget &&
              event.animationName === "repeat-oval"
            )
              setTransition("idle");
          }}
        >
          <IntroMark />
        </div>
      )}
      {(transition === "opening" || shifting) && (
        <div
          ref={preview}
          className={styles.preview}
          data-contact={destination === "/contact-us"}
          inert
          onAnimationEnd={(event) => {
            if (
              !event.currentTarget
                .getAnimations({
                  subtree:
                    !!event.currentTarget.querySelector("article > header"),
                })
                .some((animation) => animation.playState === "running")
            )
              commit();
          }}
        >
          {destination === "/contact-us" ? (
            <Contact preview enquiry={target.endsWith("#enquiry")} />
          ) : (
            <Preview />
          )}
        </div>
      )}
    </div>
  );
}
