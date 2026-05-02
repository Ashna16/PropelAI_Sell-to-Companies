import type { Metadata } from "next";
import { Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import DemoSafetyHotkey from "@/components/DemoSafetyHotkey";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PropelAI — Win Fortune 100 Contracts",
  description:
    "The unfair advantage for startups competing against enterprises. AI-powered RFP response engine that helps you win.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full bg-[#080808] text-[#E2E2E2] antialiased">
        <DemoSafetyHotkey />
        {children}
      </body>
    </html>
  );
}
