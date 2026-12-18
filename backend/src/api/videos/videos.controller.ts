import type { RequestHandler } from "express";
import { ProviderUnavailableError } from "../../errors/app-error.js";
import { ProviderRegistry } from "../../providers/provider-registry.js";
import { normalizeVideoUrl } from "../../services/url-validation.service.js";

export function createResolveVideoController(providers: ProviderRegistry): RequestHandler {
  return async (request, response, next) => {
    try {
      const resource = normalizeVideoUrl(request.body.url as string);
      const provider = providers.get(resource.platform);
      const result = await provider.resolve(resource);
      throw new ProviderUnavailableError(result.platform);
    } catch (error) { next(error); }
  };
}
