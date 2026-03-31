"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { detectPlatform, type Platform } from "@/lib/url-detector";
import { PlatformBadge } from "./platform-badge";
import { DownloadProgress } from "./download-progress";

type Format = "mp3" | "mp4";

const videoQualities = [
  { value: "best", label: "Melhor" },
  { value: "1080", label: "1080p" },
  { value: "720", label: "720p" },
  { value: "480", label: "480p" },
  { value: "360", label: "360p" },
  { value: "worst", label: "Pior" },
];

const audioBitrates = [
  { value: "320", label: "320 kbps" },
  { value: "256", label: "256 kbps" },
  { value: "128", label: "128 kbps" },
  { value: "96", label: "96 kbps" },
  { value: "64", label: "64 kbps" },
];

export function DownloadForm() {
  const [url, setUrl] = useState("");
  const [format, setFormat] = useState<Format>("mp3");
  const [quality, setQuality] = useState("best");
  const [bitrate, setBitrate] = useState("128");
  const [platform, setPlatform] = useState<Platform>("unknown");
  const [isLoading, setIsLoading] = useState(false);

  // Estado do progresso
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  const eventSourceRef = useRef<EventSource | null>(null);

  // Auto-detectar plataforma
  useEffect(() => {
    setPlatform(detectPlatform(url));
  }, [url]);

  // Limpar EventSource no unmount
  useEffect(() => {
    return () => {
      eventSourceRef.current?.close();
    };
  }, []);

  const listenToProgress = useCallback((id: string) => {
    eventSourceRef.current?.close();

    const es = new EventSource(`/api/download/${id}/events`);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setStatus(data.status);
      setProgress(data.progress || 0);
      if (data.fileName) setFileName(data.fileName);
      if (data.error) setError(data.error);

      if (data.status === "completed" || data.status === "error") {
        es.close();
        setIsLoading(false);
      }
    };

    es.onerror = () => {
      es.close();
      setIsLoading(false);
      setStatus("error");
      setError("Conexão com o servidor perdida");
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || isLoading) return;

    // Reset
    setIsLoading(true);
    setJobId(null);
    setStatus("");
    setProgress(0);
    setFileName("");
    setError("");

    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, format, quality, bitrate }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Erro ao iniciar download");
        setStatus("error");
        setIsLoading(false);
        return;
      }

      setJobId(data.jobId);
      listenToProgress(data.jobId);
    } catch {
      setError("Erro de conexão com o servidor");
      setStatus("error");
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* URL Input */}
      <div>
        <label htmlFor="url" className="block text-sm font-medium text-zinc-300 mb-2">
          URL do vídeo
        </label>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <input
              id="url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            />
            {platform !== "unknown" && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <PlatformBadge platform={platform} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Formato */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          Formato
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFormat("mp3")}
            disabled={isLoading}
            className={`flex-1 py-2.5 px-4 rounded-lg font-medium transition-colors ${
              format === "mp3"
                ? "bg-blue-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            MP3 (Áudio)
          </button>
          <button
            type="button"
            onClick={() => setFormat("mp4")}
            disabled={isLoading}
            className={`flex-1 py-2.5 px-4 rounded-lg font-medium transition-colors ${
              format === "mp4"
                ? "bg-blue-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            MP4 (Vídeo)
          </button>
        </div>
      </div>

      {/* Qualidade / Bitrate */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          {format === "mp3" ? "Bitrate" : "Qualidade"}
        </label>
        {format === "mp4" ? (
          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {videoQualities.map((q) => (
              <option key={q.value} value={q.value}>
                {q.label}
              </option>
            ))}
          </select>
        ) : (
          <select
            value={bitrate}
            onChange={(e) => setBitrate(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {audioBitrates.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Botão de Download */}
      <button
        type="submit"
        disabled={isLoading || !url.trim() || platform === "unknown"}
        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white rounded-lg font-semibold transition-colors"
      >
        {isLoading ? "Processando..." : "Baixar"}
      </button>

      {/* Progresso */}
      {(status || error) && (
        <DownloadProgress
          status={status}
          progress={progress}
          fileName={fileName}
          error={error}
          jobId={jobId || undefined}
        />
      )}
    </form>
  );
}
