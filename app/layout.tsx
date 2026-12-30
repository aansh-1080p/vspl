import SmoothScroll from "./SmoothScroll";
import { IntroVisit } from "./Hero";
import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource/anton/latin-400.css";
import "./globals.css";
import "./hero.css";

export const metadata: Metadata = {
  title: "Vardhman Sintered Products | VSPL",
  description:
    "Vardhman Sintered Products makes self-lubricating bronze and iron bushes for appliances and vehicles. See how a bush supports a mixer grinder’s blade shaft.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <SmoothScroll />
        <IntroVisit>{children}</IntroVisit>
      </body>
    </html>
  );
}
