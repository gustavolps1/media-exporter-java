import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { createJob, cleanupOldJobs } from "@/lib/jobs";
import { startDownload } from "@/lib/downloader";
import { detectPlatform } from "@/lib/url-detector";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, format, quality, bitrate } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL é obrigatória" }, { status: 400 });
    }

    // Validação básica de URL
    try {
      new URL(url);
    } catch {
      return NextResponse.json({ error: "URL inválida" }, { status: 400 });
    }

    if (!["mp3", "mp4"].includes(format)) {
      return NextResponse.json(
        { error: "Formato deve ser mp3 ou mp4" },
        { status: 400 }
      );
    }

    const platform = detectPlatform(url);
    if (platform === "unknown") {
      return NextResponse.json(
        { error: "Plataforma não suportada. Use YouTube, Instagram, TikTok ou Facebook" },
        { status: 400 }
      );
    }

    // Limpeza periódica
    cleanupOldJobs();

    const jobId = uuidv4();
    createJob(jobId);

    startDownload(jobId, {
      url,
      format,
      quality: quality || "best",
      bitrate: bitrate || "128",
    });

    return NextResponse.json({ jobId, platform });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
