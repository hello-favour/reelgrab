export type Platform = "instagram" | "facebook" | "tiktok";
export type DetectedPlatform = { id: Platform; label: string; hostname: string; accent: string };

export const platforms: Record<Platform, DetectedPlatform> = {
  instagram: { id: "instagram", label: "Instagram", hostname: "instagram.com", accent: "#db3e76" },
  facebook: { id: "facebook", label: "Facebook", hostname: "facebook.com", accent: "#1877f2" },
  tiktok: { id: "tiktok", label: "TikTok", hostname: "tiktok.com", accent: "#17191c" },
};

export function detectPlatform(value: string): DetectedPlatform | null {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;
  try {
    const hostname = new URL(normalized.startsWith("http") ? normalized : `https://${normalized}`).hostname.replace(/^www\./, "");
    if (hostname === "instagram.com") return platforms.instagram;
    if (hostname === "facebook.com" || hostname === "fb.watch") return platforms.facebook;
    if (hostname === "tiktok.com" || hostname.endsWith(".tiktok.com")) return platforms.tiktok;
  } catch { return null; }
  return null;
}

export function getPlatformPath(platform: Platform) { return `/${platform}-video-downloader`; }
