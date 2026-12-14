import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "ASE Prep — Accenture Associate Software Engineer Preparation Platform",
  description: "Intensive DSA, SQL, CS fundamentals, communication and mock assessment platform for ASE & Advanced ASE.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#060913] text-slate-200 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
