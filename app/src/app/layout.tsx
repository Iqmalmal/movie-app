import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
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
  title: "Mal-VHS - Movies, series, anime, and official trailers",
  description:
    "Browse movies, series, and anime on Mal-VHS. Read details, save a watchlist, and watch official YouTube trailers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#0f0f0f] text-[#f2f2f2] antialiased">
        <ClerkProvider
          appearance={{
            variables: {
              colorPrimary: "#c9fb00",
            },
          }}
        >
          <AppStateProvider>
            {children}
            <Overlays />
          </AppStateProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
