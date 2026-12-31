import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource/newsreader/400.css";
import "./globals.css";

export const metadata: Metadata = { title: "Agent", description: "Ask your ERP, offline" };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" suppressHydrationWarning><body>{children}</body></html>);
}
