import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppStateProvider } from "@/context/AppStateContext";
import { Overlays } from "@/components/Overlays";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Movy - Watch Free Movies & TV Shows Online",
  description:
    "Watch free movies and TV shows online in HD on Movy. Stream the latest films, series and anime for free on Movy, no signup required.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#0f0f0f] text-[#f2f2f2] antialiased">
        <AppStateProvider>
          {children}
          <Overlays />
        </AppStateProvider>
      </body>
    </html>
  );
}
