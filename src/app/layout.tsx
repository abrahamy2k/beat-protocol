import type { Metadata } from "next";
import localFont from "next/font/local";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

// Display typeface. Two weights only: Black for titles and buttons, Regular for section headings.
const monument = localFont({
  src: [
    { path: "../fonts/PPMonumentExtended-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/PPMonumentExtended-Black.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-monument",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Beat Protocol",
  description:
    "Stake BEAT, deposit into structured vaults and swap. Non-custodial. Rate, term and risk on screen before you sign.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${monument.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
