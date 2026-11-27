import "./globals.css";
import type { Metadata } from "next";
import { store } from "@/store.config";

export const metadata: Metadata = { title: { default: store.name, template: `%s | ${store.name}` }, description: store.tagline };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const t = store.theme;
  return (
    <html lang="pt-BR">
      <body style={{ ["--primary" as string]: t.primary, ["--accent" as string]: t.accent, ["--radius" as string]: t.radius, background: t.background }}
        className="min-h-screen text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
