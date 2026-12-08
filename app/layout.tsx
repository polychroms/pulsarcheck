import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { UniversalTruncateExpander } from "@/components/UniversalTruncateExpander";
import { ScrollToTop } from "@/components/ScrollToTop";

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "PulsarCheck — Brand & Domain Availability Engine",
  description:
    "Instantly check domain availability, 12+ social networks, developer package registries, and trademark conflicts in real-time.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sansFont.variable} ${monoFont.variable} dark overflow-x-hidden`} suppressHydrationWarning>
      <body className="relative min-h-screen w-full max-w-full overflow-x-hidden bg-[var(--background)] text-slate-900 dark:text-slate-100 font-sans antialiased transition-colors duration-200">
        <div className="liquid-backdrop" aria-hidden="true">
          <div className="liquid-orb liquid-orb-1" />
          <div className="liquid-orb liquid-orb-2" />
          <div className="liquid-orb liquid-orb-3" />
          <div className="liquid-mesh" />
        </div>
        {children}
        <FeedbackWidget />
        <UniversalTruncateExpander />
        <ScrollToTop />
      </body>
    </html>
  );
}
