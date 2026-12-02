import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: "Payday" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-xl p-6 font-sans">{children}</body>
    </html>
  );
}
