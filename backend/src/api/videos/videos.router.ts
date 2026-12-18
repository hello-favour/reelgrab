import { Router } from "express";
import type { ProviderRegistry } from "../../providers/provider-registry.js";
import { validateBody } from "../../middleware/validate.middleware.js";
import { createResolveVideoController } from "./videos.controller.js";
import { resolveVideoSchema } from "./videos.schema.js";

export function createVideosRouter(providers: ProviderRegistry): Router {
  const router = Router();
  router.post("/resolve", validateBody(resolveVideoSchema), createResolveVideoController(providers));
  return router;
}
