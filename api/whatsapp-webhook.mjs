import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const orderQrRequest = "mohon kirim qris otomatis untuk pembayaran pesanan ini";
const qrisImageUrl = "https://kopi-kita-teman-cerita.vercel.app/assets/images/kopi-kita-qris.jpeg";
const deduplicationTtlSeconds = 172800;
const maxWebhookBytes = 1_000_000;

class IntegrationError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}

function secureStringEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function verifySignature(rawBody, signature, appSecret) {
  const match = /^sha256=([a-f0-9]{64})$/i.exec(signature || "");
  if (!match) return false;

  const expected = createHmac("sha256", appSecret).update(rawBody).digest();
  const received = Buffer.from(match[1], "hex");
  return timingSafeEqual(expected, received);
}

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new IntegrationError("REDIS_NOT_CONFIGURED");

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new IntegrationError("REDIS_URL_INVALID");
  }
  if (parsedUrl.protocol !== "https:") throw new IntegrationError("REDIS_URL_INVALID");

  return { url: url.replace(/\/+$/, ""), token };
}

async function redisCommand(config, command) {
  let response;
  try {
    response = await fetch(config.url, {
      method: "POST",
      headers: {
        authorization: `Bearer ${config.token}`,
        "content-type": "application/json"
      },
      body: JSON.stringify(command)
    });
  } catch {
    throw new IntegrationError("REDIS_UNAVAILABLE");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !result || result.error) {
    throw new IntegrationError("REDIS_COMMAND_FAILED");
  }
  return result.result;
}

async function sendQris(recipient, inboundMessageId) {
  const version = process.env.WHATSAPP_GRAPH_API_VERSION;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!version || !/^v\d+\.\d+$/.test(version) || !phoneNumberId || !accessToken) {
    throw new IntegrationError("WHATSAPP_NOT_CONFIGURED");
  }

  let response;
  try {
    response = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${accessToken}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: recipient,
        context: { message_id: inboundMessageId },
        type: "image",
        image: {
          link: qrisImageUrl,
          caption: "Terima kasih sudah mengirim pesanan ke Kopi Kita. Ini QRIS untuk pembayaran. Mohon tunggu konfirmasi total akhir dari tim, lalu masukkan nominal sesuai konfirmasi. Setelah membayar, kirim bukti transaksi di chat ini."
        }
      })
    });
  } catch {
    throw new IntegrationError("WHATSAPP_API_UNAVAILABLE");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("WhatsApp API rejected the QRIS reply.", {
      status: response.status,
      code: result && result.error && result.error.code
    });
    throw new IntegrationError("WHATSAPP_SEND_FAILED");
  }
}

async function handleVerification(request) {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  if (!verifyToken) return new Response("Webhook is not configured.", { status: 503 });

  const params = new URL(request.url).searchParams;
  const mode = params.get("hub.mode");
  const challenge = params.get("hub.challenge");
  const suppliedToken = params.get("hub.verify_token");

  if (mode !== "subscribe" || challenge === null || !suppliedToken) {
    return new Response("Invalid verification request.", { status: 400 });
  }
  if (!secureStringEqual(suppliedToken, verifyToken)) {
    return new Response("Verification failed.", { status: 403 });
  }
  return new Response(challenge, { headers: { "content-type": "text/plain; charset=utf-8" } });
}

async function handleNotification(request) {
  const appSecret = process.env.META_APP_SECRET;
  if (!appSecret) return jsonResponse({ error: "Webhook is not configured." }, 503);

  const rawBody = Buffer.from(await request.arrayBuffer());
  if (rawBody.length > maxWebhookBytes) return jsonResponse({ error: "Webhook payload is too large." }, 413);
  if (!verifySignature(rawBody, request.headers.get("x-hub-signature-256"), appSecret)) {
    return jsonResponse({ error: "Invalid webhook signature." }, 401);
  }

  let payload;
  try {
    payload = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return jsonResponse({ error: "Invalid JSON payload." }, 400);
  }
  if (!payload || payload.object !== "whatsapp_business_account" || !Array.isArray(payload.entry)) {
    return jsonResponse({ error: "Unsupported webhook payload." }, 400);
  }

  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!phoneNumberId) return jsonResponse({ error: "Webhook is not configured." }, 503);

  let redisConfig;
  try {
    for (const entry of payload.entry) {
      for (const change of entry.changes || []) {
        const value = change.value;
        if (
          change.field !== "messages"
          || !value
          || !value.metadata
          || value.metadata.phone_number_id !== phoneNumberId
          || !Array.isArray(value.messages)
        ) continue;

        for (const message of value.messages) {
          const text = message.type === "text" && message.text && message.text.body;
          const recipient = message.from_user_id || message.from;
          if (
            typeof text !== "string"
            || !text.toLowerCase().includes(orderQrRequest)
            || typeof recipient !== "string"
            || !recipient
            || typeof message.id !== "string"
            || !message.id
          ) continue;

          redisConfig = redisConfig || getRedisConfig();
          const messageHash = createHash("sha256").update(message.id).digest("hex");
          const idempotencyKey = `kopikita:qris:${messageHash}`;
          const claimed = await redisCommand(redisConfig, [
            "SET",
            idempotencyKey,
            "sending",
            "NX",
            "EX",
            deduplicationTtlSeconds
          ]);
          if (claimed !== "OK") continue;

          try {
            await sendQris(recipient, message.id);
          } catch (error) {
            try {
              await redisCommand(redisConfig, ["DEL", idempotencyKey]);
            } catch {
              console.error("Unable to release QRIS webhook deduplication key.");
            }
            throw error;
          }
        }
      }
    }
  } catch (error) {
    console.error("QRIS webhook processing failed.", {
      code: error instanceof IntegrationError ? error.code : "UNEXPECTED_ERROR"
    });
    return jsonResponse({ error: "Unable to process QRIS webhook; Meta may retry." }, 502);
  }

  return jsonResponse({ received: true });
}

export default {
  async fetch(request) {
    if (request.method === "GET") return handleVerification(request);
    if (request.method === "POST") return handleNotification(request);
    return new Response("Method not allowed.", {
      status: 405,
      headers: { allow: "GET, POST" }
    });
  }
};
