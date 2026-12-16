import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import webhook from "../api/whatsapp-webhook.mjs";

test("verifies Meta webhook and sends the QRIS image once for an order request", async () => {
  const originalEnvironment = { ...process.env };
  const originalFetch = globalThis.fetch;
  const redisKeys = new Set();
  const sentMessages = [];

  Object.assign(process.env, {
    META_APP_SECRET: "test-app-secret",
    WHATSAPP_ACCESS_TOKEN: "test-access-token",
    WHATSAPP_PHONE_NUMBER_ID: "test-phone-id",
    WHATSAPP_VERIFY_TOKEN: "test-verify-token",
    WHATSAPP_GRAPH_API_VERSION: "v99.0",
    UPSTASH_REDIS_REST_URL: "https://redis.example.test",
    UPSTASH_REDIS_REST_TOKEN: "test-redis-token"
  });

  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url === "https://redis.example.test") {
      const [command, key] = JSON.parse(init.body);
      if (command === "SET") {
        if (redisKeys.has(key)) return Response.json({ result: null });
        redisKeys.add(key);
        return Response.json({ result: "OK" });
      }
      if (command === "DEL") {
        redisKeys.delete(key);
        return Response.json({ result: 1 });
      }
      throw new Error("Unexpected Redis command.");
    }

    if (url === "https://graph.facebook.com/v99.0/test-phone-id/messages") {
      sentMessages.push(JSON.parse(init.body));
      return Response.json({ messages: [{ id: "test-outgoing-message" }] });
    }
    throw new Error("Unexpected external request.");
  };

  try {
    const verification = await webhook.fetch(new Request(
      "https://example.test/api/whatsapp-webhook?hub.mode=subscribe&hub.verify_token=test-verify-token&hub.challenge=12345"
    ));
    assert.equal(verification.status, 200);
    assert.equal(await verification.text(), "12345");

    const payload = JSON.stringify({
      object: "whatsapp_business_account",
      entry: [{
        changes: [{
          field: "messages",
          value: {
            metadata: { phone_number_id: "test-phone-id" },
            messages: [{
              id: "test-inbound-message",
              from: "628123456789",
              type: "text",
              text: { body: "Mohon kirim QRIS otomatis untuk pembayaran pesanan ini." }
            }]
          }
        }]
      }]
    });
    const signature = createHmac("sha256", "test-app-secret").update(payload).digest("hex");
    const notification = () => webhook.fetch(new Request("https://example.test/api/whatsapp-webhook", {
      method: "POST",
      headers: { "content-type": "application/json", "x-hub-signature-256": `sha256=${signature}` },
      body: payload
    }));

    const invalidSignature = await webhook.fetch(new Request("https://example.test/api/whatsapp-webhook", {
      method: "POST",
      headers: { "content-type": "application/json", "x-hub-signature-256": "sha256=invalid" },
      body: payload
    }));
    assert.equal(invalidSignature.status, 401);

    delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    const unconfiguredNotification = await notification();
    assert.equal(unconfiguredNotification.status, 503);
    process.env.WHATSAPP_PHONE_NUMBER_ID = "test-phone-id";

    const firstNotification = await notification();
    assert.equal(firstNotification.status, 200);
    assert.equal(sentMessages.length, 1);
    assert.equal(sentMessages[0].to, "628123456789");
    assert.equal(sentMessages[0].type, "image");
    assert.equal(
      sentMessages[0].image.link,
      "https://kopi-kita-teman-cerita.vercel.app/assets/images/kopi-kita-qris.jpeg"
    );

    const retryNotification = await notification();
    assert.equal(retryNotification.status, 200);
    assert.equal(sentMessages.length, 1);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of Object.keys(process.env)) {
      if (!(key in originalEnvironment)) delete process.env[key];
    }
    Object.assign(process.env, originalEnvironment);
  }
});
