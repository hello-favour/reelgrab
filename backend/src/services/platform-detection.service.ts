import type { Platform } from "../domain/platform.js";

const platformHosts: Record<Platform, readonly string[]> = {
  instagram: ["instagram.com", "www.instagram.com"],
  facebook: ["facebook.com", "www.facebook.com", "m.facebook.com"],
  tiktok: ["tiktok.com", "www.tiktok.com", "m.tiktok.com"],
};

export function detectPlatform(hostname: string): Platform | null {
  const normalizedHost = hostname.toLowerCase().replace(/\.$/, "");
  for (const [platform, hosts] of Object.entries(platformHosts) as [Platform, readonly string[]][]) {
    if (hosts.includes(normalizedHost)) return platform;
  }
  return null;
}

export function isApprovedPlatformHost(hostname: string): boolean {
  return detectPlatform(hostname) !== null;
}
