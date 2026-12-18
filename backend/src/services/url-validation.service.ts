import { AppError } from "../errors/app-error.js";
import type { NormalizedVideoUrl, Platform } from "../domain/platform.js";
import { detectPlatform } from "./platform-detection.service.js";

const MAX_URL_LENGTH = 2_048;
const identifier = /^[A-Za-z0-9_-]{1,128}$/;

function invalidUrl(message: string): never {
  throw new AppError(400, "invalid_url", message);
}

function safeIdentifier(value: string | null, message: string): string {
  if (!value || !identifier.test(value)) invalidUrl(message);
  return value;
}

function parseResource(url: URL, platform: Platform): Omit<NormalizedVideoUrl, "platform" | "normalizedUrl"> {
  const parts = url.pathname.split("/").filter(Boolean);

  if (platform === "instagram") {
    const resourceType = parts[0];
    if (resourceType !== "reel" && resourceType !== "p" && resourceType !== "tv") {
      return invalidUrl("Use a direct Instagram reel, post, or video URL.");
    }
    return { resourceType: resourceType === "reel" ? "reel" : resourceType === "p" ? "post" : "video", resourceId: safeIdentifier(parts[1] ?? null, "Instagram media ID is invalid.") };
  }

  if (platform === "facebook") {
    const videoIndex = parts.indexOf("videos");
    const isReel = parts[0] === "reel" || parts[1] === "reel";
    const resourceId = videoIndex >= 0 ? parts[videoIndex + 1] : isReel ? parts[parts.indexOf("reel") + 1] : url.pathname === "/watch/" ? url.searchParams.get("v") : null;
    return { resourceType: isReel ? "reel" : "video", resourceId: safeIdentifier(resourceId ?? null, "Use a direct Facebook video, reel, or watch URL.") };
  }

  const videoIndex = parts.indexOf("video");
  if (videoIndex === -1 || !parts[0]?.startsWith("@")) return invalidUrl("Use a direct TikTok video URL.");
  return { resourceType: "video", resourceId: safeIdentifier(parts[videoIndex + 1] ?? null, "TikTok video ID is invalid.") };
}

export function normalizeVideoUrl(value: string): NormalizedVideoUrl {
  const input = value.trim();
  if (!input || input.length > MAX_URL_LENGTH) invalidUrl("The URL must be between 1 and 2048 characters.");

  let url: URL;
  try { url = new URL(input); } catch { return invalidUrl("Enter an absolute HTTPS URL."); }

  if (url.protocol !== "https:") invalidUrl("Only HTTPS URLs are accepted.");
  if (url.username || url.password) invalidUrl("URLs with embedded credentials are not accepted.");
  if (url.port) invalidUrl("URLs with custom ports are not accepted.");
  if (url.hash) invalidUrl("URLs with fragments are not accepted.");

  const platform = detectPlatform(url.hostname);
  if (!platform) invalidUrl("This domain is not supported. Use a direct Instagram, Facebook, or TikTok URL.");

  const resource = parseResource(url, platform);
  const canonicalHost = platform === "instagram" ? "www.instagram.com" : platform === "facebook" ? "www.facebook.com" : "www.tiktok.com";
  const normalized = new URL(`https://${canonicalHost}${url.pathname.replace(/\/+$/, "") || "/"}`);
  if (platform === "facebook" && url.pathname === "/watch/" && resource.resourceId) normalized.searchParams.set("v", resource.resourceId);

  return { platform, ...resource, normalizedUrl: normalized.toString() };
}
