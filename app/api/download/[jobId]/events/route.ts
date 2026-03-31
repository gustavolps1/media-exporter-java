import { NextRequest } from "next/server";
import { getJob } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  const { jobId } = params;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (data: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      let ticks = 0;
      const maxTicks = 600; // 10 minutos (polling a cada 1s)

      const interval = setInterval(() => {
        ticks++;
        const job = getJob(jobId);

        if (!job) {
          sendEvent({ status: "error", error: "Job não encontrado" });
          clearInterval(interval);
          controller.close();
          return;
        }

        sendEvent({
          status: job.status,
          progress: job.progress,
          fileName: job.fileName,
          error: job.error,
        });

        if (
          job.status === "completed" ||
          job.status === "error" ||
          ticks >= maxTicks
        ) {
          clearInterval(interval);
          controller.close();
        }
      }, 1000);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
