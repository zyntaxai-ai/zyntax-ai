import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Zyntax AI for Real Estate — 60-Second Speed-to-Lead & Showing Booker",
  description:
    "AI voice & SMS assistant that responds to Zillow, Realtor.com, and Meta property inquiries in 60 seconds, qualifies buyers, and books site visits.",
};

export default function RealEstateLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

