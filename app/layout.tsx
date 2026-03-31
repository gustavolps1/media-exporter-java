import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Media Downloader",
  description: "Baixe vídeos e áudios do YouTube, Instagram, TikTok e Facebook",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-zinc-950 text-zinc-100">
        {children}
      </body>
    </html>
  );
}
