import { spawn, type ChildProcess } from "child_process";
import path from "path";
import fs from "fs";
import { updateJob, type Job } from "./jobs";

const YT_DLP = process.env.YT_DLP_PATH || "yt-dlp";
const FFMPEG = process.env.FFMPEG_PATH || "ffmpeg";
const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR || "/tmp/media-downloads";
const TIMEOUT = parseInt(process.env.DOWNLOAD_TIMEOUT || "600", 10) * 1000;

export interface DownloadOptions {
  url: string;
  format: "mp3" | "mp4";
  quality: string; // "best", "1080", "720", "480", "360", "worst"
  bitrate: string; // "320", "256", "128", "96", "64"
}

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function parseProgress(line: string): number | null {
  if (!line.includes("[download]")) return null;
  const match = line.match(/(\d+\.?\d*)%/);
  if (match) return parseFloat(match[1]);
  return null;
}

export function startDownload(jobId: string, options: DownloadOptions): void {
  const jobDir = path.join(DOWNLOAD_DIR, jobId);
  ensureDir(jobDir);

  const args: string[] = [];
  args.push("--ffmpeg-location", FFMPEG);
  args.push("--no-playlist");
  args.push("--output", path.join(jobDir, "%(title)s.%(ext)s"));

  // Não permitir execução de código externo
  args.push("--no-exec");

  if (options.format === "mp3") {
    args.push("-x", "--audio-format", "mp3");
    args.push("--audio-quality", options.bitrate + "K");
  } else {
    args.push("-f");
    const q = options.quality;
    if (q === "best") {
      args.push("bestvideo+bestaudio/best");
    } else if (q === "worst") {
      args.push("worst");
    } else {
      args.push(`bestvideo[height<=${q}]+bestaudio/best[height<=${q}]`);
    }
    args.push("--merge-output-format", "mp4");
  }

  args.push(options.url);

  updateJob(jobId, { status: "downloading", progress: 0 });

  let proc: ChildProcess;
  try {
    proc = spawn(YT_DLP, args, { cwd: jobDir });
  } catch (err) {
    updateJob(jobId, {
      status: "error",
      error: `Falha ao iniciar yt-dlp: ${err instanceof Error ? err.message : String(err)}`,
    });
    return;
  }

  const timeout = setTimeout(() => {
    proc.kill("SIGTERM");
    updateJob(jobId, { status: "error", error: "Download expirou (timeout)" });
  }, TIMEOUT);

  let output = "";

  proc.stdout?.on("data", (data: Buffer) => {
    const lines = data.toString().split("\n");
    for (const line of lines) {
      if (!line.trim()) continue;
      output += line + "\n";
      const progress = parseProgress(line);
      if (progress !== null) {
        updateJob(jobId, { progress: Math.min(progress, 99) });
      }
      if (line.includes("[ExtractAudio]") || line.includes("[Merger]")) {
        updateJob(jobId, { status: "converting" });
      }
    }
  });

  proc.stderr?.on("data", (data: Buffer) => {
    output += data.toString();
  });

  proc.on("close", (code) => {
    clearTimeout(timeout);

    if (code !== 0) {
      updateJob(jobId, {
        status: "error",
        error: `yt-dlp saiu com código ${code}`,
      });
      cleanup(jobDir);
      return;
    }

    // Encontrar o arquivo baixado
    const files = findDownloadedFiles(jobDir, options.format);
    if (files.length === 0) {
      updateJob(jobId, {
        status: "error",
        error: "Nenhum arquivo encontrado após download",
      });
      cleanup(jobDir);
      return;
    }

    const file = files[0];
    updateJob(jobId, {
      status: "completed",
      progress: 100,
      filePath: file.path,
      fileName: file.name,
    });

    // Agendar limpeza em 30 minutos
    setTimeout(() => cleanup(jobDir), 30 * 60 * 1000);
  });

  proc.on("error", (err) => {
    clearTimeout(timeout);
    updateJob(jobId, {
      status: "error",
      error: `Erro no processo: ${err.message}`,
    });
    cleanup(jobDir);
  });
}

function findDownloadedFiles(
  dir: string,
  format: "mp3" | "mp4"
): { path: string; name: string }[] {
  if (!fs.existsSync(dir)) return [];
  const ext = `.${format}`;
  return fs
    .readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith(ext))
    .map((f) => ({ path: path.join(dir, f), name: f }));
}

function cleanup(dir: string): void {
  try {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  } catch {
    // Ignora erros de limpeza
  }
}
