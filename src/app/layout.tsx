import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/unbounded";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://beat-protocol.vercel.app"),
  title: { default: "Beat Protocol", template: "%s · Beat Protocol" },
  description:
    "Stake BEAT, deposit into structured vaults and swap. Non-custodial. Rate, term and risk on screen before you sign. Demo with simulated data.",
  // Demo with simulated data: keep it out of search results so nobody mistakes it for a live product.
  robots: { index: false, follow: false },
  openGraph: { type: "website", siteName: "Beat Protocol" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#03040f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
