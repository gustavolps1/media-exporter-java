"use client";

interface DownloadProgressProps {
  status: string;
  progress: number;
  fileName?: string;
  error?: string;
  jobId?: string;
}

const statusLabels: Record<string, string> = {
  pending: "Iniciando...",
  downloading: "Baixando...",
  converting: "Convertendo...",
  completed: "Concluído!",
  error: "Erro",
};

export function DownloadProgress({
  status,
  progress,
  fileName,
  error,
  jobId,
}: DownloadProgressProps) {
  const label = statusLabels[status] || status;
  const isError = status === "error";
  const isCompleted = status === "completed";

  return (
    <div className="mt-6 space-y-3">
      {/* Barra de progresso */}
      <div className="flex items-center justify-between text-sm">
        <span className={isError ? "text-red-400" : "text-zinc-300"}>
          {label}
        </span>
        <span className="text-zinc-400">{Math.round(progress)}%</span>
      </div>
      <div className="w-full bg-zinc-800 rounded-full h-3 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isError
              ? "bg-red-500"
              : isCompleted
                ? "bg-green-500"
                : "bg-blue-500"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Erro */}
      {isError && error && (
        <p className="text-red-400 text-sm bg-red-950/50 p-3 rounded-lg">
          {error}
        </p>
      )}

      {/* Botão de download */}
      {isCompleted && jobId && (
        <a
          href={`/api/download/${jobId}/file`}
          download={fileName}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Baixar {fileName}
        </a>
      )}
    </div>
  );
}
