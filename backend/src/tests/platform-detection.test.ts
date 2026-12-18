import assert from "node:assert/strict";
import test from "node:test";
import { detectPlatform } from "../services/platform-detection.service.js";

test("detects only approved direct platform hosts", () => {
  assert.equal(detectPlatform("www.instagram.com"), "instagram");
  assert.equal(detectPlatform("m.facebook.com"), "facebook");
  assert.equal(detectPlatform("www.tiktok.com"), "tiktok");
  assert.equal(detectPlatform("instagram.com.evil.example"), null);
  assert.equal(detectPlatform("localhost"), null);
});
