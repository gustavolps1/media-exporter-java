export interface Job {
  id: string;
  status: "pending" | "downloading" | "converting" | "completed" | "error";
  progress: number;
  filePath?: string;
  fileName?: string;
  error?: string;
  createdAt: number;
}

const jobs = new Map<string, Job>();

export function createJob(id: string): Job {
  const job: Job = {
    id,
    status: "pending",
    progress: 0,
    createdAt: Date.now(),
  };
  jobs.set(id, job);
  return job;
}

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function updateJob(id: string, updates: Partial<Job>): Job | undefined {
  const job = jobs.get(id);
  if (!job) return undefined;
  Object.assign(job, updates);
  return job;
}

export function deleteJob(id: string): void {
  jobs.delete(id);
}

// Limpa jobs antigos (mais de 1 hora)
export function cleanupOldJobs(): void {
  const oneHour = 60 * 60 * 1000;
  const now = Date.now();
  for (const [id, job] of jobs) {
    if (now - job.createdAt > oneHour) {
      jobs.delete(id);
    }
  }
}
