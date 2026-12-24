import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { PocketTermProvider } from "@/store/PocketTermContext";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PocketTerm — Financial Runway & Allowance Optimizer for Students",
  description: "Your semester, budgeted.",
};

export const viewport: Viewport = {
  themeColor: "#1F5C3A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${dmSans.variable}`}
    >
      <body className="antialiased">
        <ThemeProvider>
          <PocketTermProvider>{children}</PocketTermProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
