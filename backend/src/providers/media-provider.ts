import type { NormalizedVideoUrl, Platform } from "../domain/platform.js";

export type ProviderUnavailableResult = {
  status: "unavailable";
  platform: Platform;
  reason: "authorized_integration_required";
};

export interface MediaProvider {
  readonly platform: Platform;
  resolve(resource: NormalizedVideoUrl): Promise<ProviderUnavailableResult>;
}
