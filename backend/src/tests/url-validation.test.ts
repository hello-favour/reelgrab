import assert from "node:assert/strict";
import test from "node:test";
import { AppError } from "../errors/app-error.js";
import { normalizeVideoUrl } from "../services/url-validation.service.js";

test("normalizes a direct Instagram reel URL", () => {
  const result = normalizeVideoUrl("https://instagram.com/reel/Abc_123/?utm_source=test");
  assert.deepEqual(result, { platform: "instagram", resourceType: "reel", resourceId: "Abc_123", normalizedUrl: "https://www.instagram.com/reel/Abc_123" });
});

test("normalizes direct Facebook and TikTok video URLs", () => {
  assert.equal(normalizeVideoUrl("https://www.facebook.com/watch/?v=12345").resourceId, "12345");
  assert.equal(normalizeVideoUrl("https://www.tiktok.com/@creator/video/123456789").platform, "tiktok");
});

test("rejects unsafe and unsupported URLs before any provider call", () => {
  for (const input of ["http://www.instagram.com/reel/abc", "https://127.0.0.1/admin", "https://www.instagram.com@evil.example/reel/abc", "https://vm.tiktok.com/abc"]) {
    assert.throws(() => normalizeVideoUrl(input), (error: unknown) => error instanceof AppError && error.code === "invalid_url");
  }
});
