import { formatTelegramMessage, parseLead } from "@/lib/lead";
import { SITE_URL } from "@/lib/site";

/** In-memory rate limit: max 5 submissions per IP per 10 minutes (single Node instance). */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_BODY_BYTES = 16 * 1024;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  recent.push(now);
  hits.set(ip, recent);
  // Forget the address once its window is over, as the privacy policy promises.
  setTimeout(() => {
    if ((hits.get(ip)?.at(-1) ?? 0) <= now) hits.delete(ip);
  }, WINDOW_MS).unref();
  return false;
}

function json(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function sendToTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error("[lead] TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID are not set");
    return false;
  }
  // The base URL can be overridden for local tests only; production leaves it unset.
  const base = process.env.TELEGRAM_API_BASE || "https://api.telegram.org";
  const response = await fetch(`${base}/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", link_preview_options: { is_disabled: true } }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("[lead] Telegram API error", response.status, detail.slice(0, 300));
  }
  return response.ok;
}

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > MAX_BODY_BYTES) return json({ ok: false, error: "too-large" }, 413);

  let raw: unknown;
  try {
    raw = JSON.parse(body);
  } catch {
    return json({ ok: false, error: "invalid-json" }, 400);
  }

  const { lead, errors, spam } = parseLead(raw);
  // Pretend success to bots so they do not retry with variations.
  if (spam) return json({ ok: true });
  if (Object.keys(errors).length > 0) return json({ ok: false, error: "validation", fields: errors }, 422);

  // nginx sets x-real-ip; see deploy/server-setup.sh.
  if (rateLimited(request.headers.get("x-real-ip") ?? "unknown")) {
    return json({ ok: false, error: "rate-limited" }, 429);
  }

  try {
    const sent = await sendToTelegram(formatTelegramMessage(lead, { site: SITE_URL.replace(/^https?:\/\//, "") }));
    return sent ? json({ ok: true }) : json({ ok: false, error: "delivery-failed" }, 502);
  } catch (error) {
    // Only the error name: fetch errors may carry the URL, which contains the bot token.
    console.error("[lead] delivery failed:", error instanceof Error ? error.name : "unknown");
    return json({ ok: false, error: "delivery-failed" }, 502);
  }
}
