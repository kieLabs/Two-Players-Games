import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://gamerkie.com"),
  title: "Gamerkie — 50 free two-player games",
  description:
    "Play 50 free two-player game modes on Gamerkie. Challenge a friend locally or practice against AI.",
  applicationName: "Gamerkie",
  keywords: ["two player games", "free games", "play with friends", "AI games", "strategy games"],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Gamerkie — 50 free two-player games",
    description: "Pick a game. Challenge a friend or take on the AI.",
    url: "https://gamerkie.com",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
