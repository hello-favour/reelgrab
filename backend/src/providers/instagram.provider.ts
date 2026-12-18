import type { NormalizedVideoUrl } from "../domain/platform.js";
import type { MediaProvider, ProviderUnavailableResult } from "./media-provider.js";

export class InstagramProvider implements MediaProvider {
  readonly platform = "instagram" as const;
  async resolve(_resource: NormalizedVideoUrl): Promise<ProviderUnavailableResult> {
    return { status: "unavailable", platform: this.platform, reason: "authorized_integration_required" };
  }
}
