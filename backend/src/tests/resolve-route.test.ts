import assert from "node:assert/strict";
import test from "node:test";
import type { Server } from "node:http";
import { createApp } from "../app.js";
import type { Environment } from "../config/env.js";

const environment: Environment = {
  NODE_ENV: "test",
  PORT: 0,
  TRUST_PROXY: false,
  FRONTEND_ORIGINS: ["http://localhost:3000"],
  RATE_LIMIT_WINDOW_MS: 60_000,
  RATE_LIMIT_MAX: 100,
  MAX_JSON_BODY: "16kb",
  LOG_LEVEL: "error",
};

async function withServer(callback: (baseUrl: string) => Promise<void>): Promise<void> {
  const server = createApp(environment).listen(0, "127.0.0.1") as Server;
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Test server did not expose a TCP address.");
  try { await callback(`http://127.0.0.1:${address.port}`); }
  finally { await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); }
}

test("resolve validates a URL then reports an unavailable authorized provider", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/videos/resolve`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: "https://www.tiktok.com/@creator/video/123456789" }) });
    const body = await response.json() as { success: boolean; error: { code: string; message: string; details: { platform: string } }; meta: { requestId: string } };
    assert.equal(response.status, 503);
    assert.equal(body.success, false);
    assert.equal(body.error.code, "provider_unavailable");
    assert.equal(body.error.details.platform, "tiktok");
    assert.ok(body.meta.requestId);
  });
});

test("resolve rejects untrusted URLs", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/videos/resolve`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: "https://127.0.0.1/admin" }) });
    const body = await response.json() as { success: boolean; error: { code: string } };
    assert.equal(response.status, 400);
    assert.equal(body.error.code, "invalid_url");
  });
});
