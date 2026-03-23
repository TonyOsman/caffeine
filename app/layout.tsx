import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Web Obsidian",
    template: "%s | Web Obsidian"
  },
  description: "Cinematic knowledge publishing vault.",
  openGraph: {
    title: "Web Obsidian",
    description: "Draft fast. Link deeply. Publish beautifully.",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <a href="/" className="brand">WEB OBSIDIAN</a>
          <nav>
            <a href="/vault">Vault</a>
            <a href="/rss.xml">RSS</a>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}