import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  checkRateLimit,
  verifySameOrigin,
  resetRateLimitsForTests,
} from "../src/lib/api-guard.js";
import { readSiriReply } from "../src/module/siri/groq-client.js";

const root = process.cwd();

test("api-guard enforces sliding-window rate limits and same-origin verification", () => {
  resetRateLimitsForTests();
  const makeReq = (headers = {}) => ({
    headers: new Headers(headers),
  });

  const req = makeReq({ "x-forwarded-for": "203.0.113.10", host: "harrymofoka.dev", origin: "https://harrymofoka.dev" });
  assert.equal(verifySameOrigin(req), true);
  assert.equal(
    verifySameOrigin(makeReq({ host: "harrymofoka.dev", origin: "https://evil.example" })),
    false,
  );

  assert.equal(checkRateLimit(req, { key: "unit", limit: 2, windowMs: 60_000 }).allowed, true);
  assert.equal(checkRateLimit(req, { key: "unit", limit: 2, windowMs: 60_000 }).allowed, true);
  const third = checkRateLimit(req, { key: "unit", limit: 2, windowMs: 60_000 });
  assert.equal(third.allowed, false);
  assert.ok(third.retryAfterSeconds >= 1);
});

test("readSiriReply tolerates malformed SSE JSON frames without throwing", async () => {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"Hello "}}]}\n'));
      controller.enqueue(encoder.encode("data: {malformed-json\n"));
      controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"world!"}}]}\n'));
      controller.enqueue(encoder.encode("data: [DONE]\n"));
      controller.close();
    },
  });

  const updates = [];
  const reply = await readSiriReply({ body: stream }, (text) => updates.push(text));
  assert.equal(reply, "Hello world!");
  assert.equal(updates.length, 2);
});

test("Safari has no dead /api/proxy route and SettingsAppearancePane has no coming-soon stub", () => {
  const safari = fs.readFileSync(
    path.join(root, "src/module/desktop/apps/safari/ui/components/SafariContentView.jsx"),
    "utf8",
  );
  const desktopAppearance = fs.readFileSync(
    path.join(root, "src/module/desktop/apps/settings/ui/components/SettingsAppearancePane.jsx"),
    "utf8",
  );
  const mobileAppearance = fs.readFileSync(
    path.join(root, "src/module/mobile/apps/settings/ui/components/SettingsAppearancePane.jsx"),
    "utf8",
  );
  assert.doesNotMatch(safari, /\/api\/proxy\?url=/);
  assert.doesNotMatch(desktopAppearance, /Dark mode is coming soon/i);
  assert.doesNotMatch(mobileAppearance, /Dark mode is coming soon/i);
});

test("weatherUtils is consolidated in src/module/shared and free of Math.random()", () => {
  const shared = fs.readFileSync(path.join(root, "src/module/shared/data/weatherUtils.jsx"), "utf8");
  const desktop = fs.readFileSync(
    path.join(root, "src/module/desktop/apps/weather/data/weatherUtils.jsx"),
    "utf8",
  );
  const mobile = fs.readFileSync(
    path.join(root, "src/module/mobile/apps/weather/data/weatherUtils.jsx"),
    "utf8",
  );
  assert.doesNotMatch(shared, /Math\.random/);
  assert.match(desktop, /@module\/shared\/data\/weatherUtils/);
  assert.match(mobile, /@module\/shared\/data\/weatherUtils/);
});

test("CSP header, /api/contact route, and guarded /api/groq routes are present", () => {
  const nextConfig = fs.readFileSync(path.join(root, "next.config.mjs"), "utf8");
  const contactRoute = fs.readFileSync(path.join(root, "src/app/api/contact/route.js"), "utf8");
  const groqChat = fs.readFileSync(path.join(root, "src/app/api/groq/chat/route.js"), "utf8");
  assert.match(nextConfig, /Content-Security-Policy/);
  assert.match(contactRoute, /export async function POST/);
  assert.match(groqChat, /checkRateLimit/);
  assert.match(groqChat, /verifySameOrigin/);
});
