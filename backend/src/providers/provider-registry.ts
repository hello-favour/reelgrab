import type { Platform } from "../domain/platform.js";
import { FacebookProvider } from "./facebook.provider.js";
import { InstagramProvider } from "./instagram.provider.js";
import type { MediaProvider } from "./media-provider.js";
import { TikTokProvider } from "./tiktok.provider.js";

export class ProviderRegistry {
  private readonly providers: Map<Platform, MediaProvider>;

  constructor(providers: MediaProvider[] = [new InstagramProvider(), new FacebookProvider(), new TikTokProvider()]) {
    this.providers = new Map(providers.map((provider) => [provider.platform, provider]));
  }

  get(platform: Platform): MediaProvider {
    const provider = this.providers.get(platform);
    if (!provider) throw new Error(`Provider registry has no adapter for ${platform}.`);
    return provider;
  }
}
