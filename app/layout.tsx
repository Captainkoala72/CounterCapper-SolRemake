import type { Metadata } from "next";
import "./globals.css";
import { AdminPanel } from "@/components/admin-panel";

export const metadata: Metadata = {
  title: {
    default: "CounterCapper — Free CS2 Betting Research AI",
    template: "%s — CounterCapper",
  },
  description:
    "Free AI-powered Counter-Strike 2 betting research with live web search, matchup analysis, current odds, and transparent confidence ratings.",
  metadataBase: new URL("https://countercapper.com"),
  openGraph: {
    title: "CounterCapper — Find the edge. Make the call.",
    description: "One free AI for live CS2 betting research and matchup analysis.",
    type: "website",
  },
  icons: { icon: "/countercapper-logo.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>
        {children}
        <AdminPanel />
      </body>
    </html>
  );
}
