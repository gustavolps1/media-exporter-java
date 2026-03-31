export type Platform = "youtube" | "instagram" | "tiktok" | "facebook" | "unknown";

const patterns: Record<Exclude<Platform, "unknown">, RegExp> = {
  youtube: /(?:youtube\.com|youtu\.be|youtube-nocookie\.com)/i,
  instagram: /(?:instagram\.com|instagr\.am)/i,
  tiktok: /(?:tiktok\.com|vm\.tiktok\.com)/i,
  facebook: /(?:facebook\.com|fb\.watch|fb\.com)/i,
};

export function detectPlatform(url: string): Platform {
  for (const [platform, regex] of Object.entries(patterns)) {
    if (regex.test(url)) {
      return platform as Platform;
    }
  }
  return "unknown";
}

export const platformLabels: Record<Platform, string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  unknown: "Desconhecido",
};

export const platformColors: Record<Platform, string> = {
  youtube: "bg-red-600",
  instagram: "bg-pink-600",
  tiktok: "bg-zinc-700",
  facebook: "bg-blue-600",
  unknown: "bg-zinc-600",
};
