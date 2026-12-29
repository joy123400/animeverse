import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ANIMEVERSE — Your Anime Universe",
  description: "Discover anime, explore details and find official streaming sources.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
