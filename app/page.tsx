import { DownloadForm } from "@/components/download-form";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-zinc-100 mb-2">
            Media Downloader
          </h1>
          <p className="text-zinc-400">
            Baixe vídeos e áudios do YouTube, Instagram, TikTok e Facebook
          </p>
        </div>

        {/* Card do formulário */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl">
          <DownloadForm />
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <div className="flex items-center justify-center gap-4 text-xs text-zinc-600">
            <span>YouTube</span>
            <span>·</span>
            <span>Instagram</span>
            <span>·</span>
            <span>TikTok</span>
            <span>·</span>
            <span>Facebook</span>
          </div>
        </div>
      </div>
    </main>
  );
}
