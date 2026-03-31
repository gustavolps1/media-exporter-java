"use client";

import {
  type Platform,
  platformLabels,
  platformColors,
} from "@/lib/url-detector";

interface PlatformBadgeProps {
  platform: Platform;
}

export function PlatformBadge({ platform }: PlatformBadgeProps) {
  if (platform === "unknown") return null;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white ${platformColors[platform]}`}
    >
      {platformLabels[platform]}
    </span>
  );
}
