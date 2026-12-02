import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistPixelSquare } from "geist/font/pixel";
import { Bricolage_Grotesque, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { Frame } from "../components/Frame";
import { Navbar } from "../components/Navbar";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Payday", template: "%s · Payday" },
  description: "Pay your team in local currency. An agent sends the money, your wallet sets the limits.",
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Payday", description: "Pay your team in local currency.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0a0c0b" };

export default function RootLayout({ children }: { children: ReactNode }) {
  const fonts = [bricolage.variable, space.variable, GeistMono.variable, GeistPixelSquare.variable].join(" ");
  return (
    <html lang="en" className={fonts}>
      <body>
        <Frame />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
