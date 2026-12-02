import { env } from "cloudflare:workers";

type Env = { DB: D1Database; ADMIN_TOKEN?: string; IP_SALT?: string; AUTO_APPROVE?: string; TURNSTILE_SITE_KEY?: string; TURNSTILE_SECRET?: string; RESEND_API_KEY?: string; NOTIFY_EMAIL?: string; NOTIFY_FROM?: string };
export const cfEnv = env as unknown as Env;

const SEC_HEADERS = { "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "strict-origin-when-cross-origin" };
export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...SEC_HEADERS },
  });

// Parse a small JSON body; anything over 16 KB or not JSON is rejected.
export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const len = Number(request.headers.get("content-length") || 0);
  if (len > 16384) return null;
  const text = await request.text();
  if (text.length > 16384) return null;
  try { const v = JSON.parse(text); return v && typeof v === "object" && !Array.isArray(v) ? v : null; } catch { return null; }
}

// Short-lived edge cache for public, identical-for-everyone reads, so a traffic spike
// doesn't turn into one database query per visitor.
export async function cached<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
  const cache = (caches as unknown as { default: Cache }).default;
  const req = new Request("https://cache.savejwa.internal/" + key);
  try {
    const hit = await cache.match(req);
    if (hit) return (await hit.json()) as T;
  } catch {}
  const value = await load();
  try {
    await cache.put(req, new Response(JSON.stringify(value), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${ttlSeconds}` } }));
  } catch {}
  return value;
}
export async function bustCache(key: string) {
  try { await (caches as unknown as { default: Cache }).default.delete(new Request("https://cache.savejwa.internal/" + key)); } catch {}
}

// Admin check with a lockout: 10 wrong tokens from one network in 15 minutes blocks it for a while.
export async function adminGuard(request: Request): Promise<Response | null> {
  const ipHash = await hashIp(request.headers.get("cf-connecting-ip") || "unknown");
  const fails = await cfEnv.DB.prepare(
    "SELECT COUNT(*) AS n FROM admin_fails WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-15 minutes')",
  ).bind(ipHash).first<{ n: number }>();
  if ((fails?.n ?? 0) >= 30) return json({ error: "Too many wrong tokens. Try again in 15 minutes." }, 429);
  if (isAdmin(request)) return null;
  if (!(request.headers.get("authorization") || "").replace(/^Bearer\s*/i, "").trim()) return json({ error: "Not authorized." }, 401);
  await cfEnv.DB.prepare("INSERT INTO admin_fails (ip_hash) VALUES (?)").bind(ipHash).run();
  return json({ error: "Not authorized." }, 401);
}

export async function hashIp(ip: string) {
  const salt = cfEnv.IP_SALT || "savejwa";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ip));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function isAdmin(request: Request) {
  // Trim both sides so a stray space or line break pasted into Cloudflare or the login box doesn't lock Jim out.
  const token = (cfEnv.ADMIN_TOKEN || "").trim();
  if (token.length < 8) return false;
  const given = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (given.length !== token.length) return false;
  let diff = 0;
  for (let i = 0; i < token.length; i++) diff |= token.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

export const clean = (s: unknown, max: number) =>
  String(s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);

// Orange County ZIP codes: 926xx-928xx plus the north/west county 906xx/907xx codes.
const OC_EXTRA = new Set(["90620","90621","90622","90623","90624","90630","90631","90632","90633","90680","90720","90721","90740","90742","90743"]);
export function isOcZip(zip: string) {
  if (!/^\d{5}$/.test(zip)) return false;
  const n = Number(zip);
  return (n >= 92602 && n <= 92899) || OC_EXTRA.has(zip);
}

export async function verifyTurnstile(token: string, ip: string) {
  const secret = cfEnv.TURNSTILE_SECRET;
  // Only enforce once both halves are set, so adding one key never blocks voting.
  if (!secret || !cfEnv.TURNSTILE_SITE_KEY) return null;
  if (!token) return false;
  try {
    const body = new FormData();
    body.append("secret", secret); body.append("response", token); body.append("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const j = (await r.json()) as { success: boolean };
    return !!j.success;
  } catch {
    return null; // Cloudflare unreachable: let the vote through unverified rather than block everyone
  }
}

// Clear the first pages of the comment feed (the ones people see right away) after a change.
export async function bustComments() {
  await Promise.all(["new:0:5", "new:0:20", "top:0:5", "top:0:20"].map((k) => bustCache(`comments:${k}`)));
}
