import { env } from "cloudflare:workers";

type Env = { DB: D1Database; ADMIN_TOKEN?: string; IP_SALT?: string; AUTO_APPROVE?: string; TURNSTILE_SITE_KEY?: string; TURNSTILE_SECRET?: string };
export const cfEnv = env as unknown as Env;

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export async function hashIp(ip: string) {
  const salt = cfEnv.IP_SALT || "savejwa";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ip));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function isAdmin(request: Request) {
  const token = cfEnv.ADMIN_TOKEN;
  if (!token || token.length < 16) return false;
  const given = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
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
