"use client";

import Link from "next/link";
import { createContext, useContext, type ReactNode } from "react";

export const titles = {
  "/": "Home",
  "/about-us": "About Us",
  "/products": "Products",
  "/contact-us": "Contact Us",
};
export type Route = keyof typeof titles;
export type Destination = Route | "/contact-us#enquiry";
export const PageTransition = createContext<
  ((route: Destination) => void) | null
>(null);

export default function PageLink({
  href,
  children,
  className,
}: {
  href: Destination;
  children: ReactNode;
  className?: string;
}) {
  const shift = useContext(PageTransition);
  return (
    <Link
      className={className}
      href={href}
      onNavigate={(event) => {
        if (!shift) return;
        event.preventDefault();
        shift(href);
      }}
    >
      {children}
    </Link>
  );
}
