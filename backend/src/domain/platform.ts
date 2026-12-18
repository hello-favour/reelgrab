export const supportedPlatforms = ["instagram", "facebook", "tiktok"] as const;
export type Platform = (typeof supportedPlatforms)[number];

export type NormalizedVideoUrl = {
  platform: Platform;
  resourceType: "reel" | "video" | "post";
  resourceId: string;
  normalizedUrl: string;
};
