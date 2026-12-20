import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://kielabs.github.io/Two-Players-Games"),
  title: "Two Players Game | Gamerkie Present",
  description:
    "Play 50 free two-player game modes on Gamerkie. Challenge a friend locally or practice against AI.",
  applicationName: "Two Players Game",
  keywords: ["two player games", "free games", "play with friends", "AI games", "strategy games"],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Two Players Game | Gamerkie Present",
    description: "Pick a game. Challenge a friend or take on the AI.",
    url: "https://kielabs.github.io/Two-Players-Games/",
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
