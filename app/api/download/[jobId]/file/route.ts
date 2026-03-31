import { NextRequest, NextResponse } from "next/server";
import { getJob, deleteJob } from "@/lib/jobs";
import fs from "fs";

export async function GET(
  _request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  const { jobId } = params;
  const job = getJob(jobId);

  if (!job) {
    return NextResponse.json({ error: "Job não encontrado" }, { status: 404 });
  }

  if (job.status !== "completed" || !job.filePath || !job.fileName) {
    return NextResponse.json(
      { error: "Arquivo ainda não está pronto" },
      { status: 400 }
    );
  }

  if (!fs.existsSync(job.filePath)) {
    deleteJob(jobId);
    return NextResponse.json(
      { error: "Arquivo expirou ou foi removido" },
      { status: 410 }
    );
  }

  const fileBuffer = fs.readFileSync(job.filePath);
  const ext = job.fileName.split(".").pop() || "mp4";
  const mimeType =
    ext === "mp3" ? "audio/mpeg" : "video/mp4";

  return new Response(fileBuffer, {
    headers: {
      "Content-Type": mimeType,
      "Content-Disposition": `attachment; filename="${encodeURIComponent(job.fileName)}"`,
      "Content-Length": fileBuffer.length.toString(),
    },
  });
}
