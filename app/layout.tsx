import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Zyntax AI — Sub-800ms AI Voice & SMS Receptionist for Dental Practices",
  description:
    "Sub-800ms AI receptionist that answers missed dental calls, books appointments directly to your calendar, and automates inactive patient reactivation.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Zyntax AI — Sub-800ms AI Voice & SMS Receptionist for Dental Practices",
    description:
      "Sub-800ms AI receptionist that answers missed dental calls, books appointments directly to your calendar, and automates inactive patient reactivation.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} bg-[#05080c] text-slate-100 antialiased min-h-screen selection:bg-emerald-500/30 selection:text-emerald-400`}
      >
        {children}
      </body>
    </html>
  );
}
