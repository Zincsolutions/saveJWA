import type { APIRoute } from "astro";
import { cfEnv, json, hashIp, clean, isOcZip, verifyTurnstile, readJson } from "../../lib";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let data: Record<string, unknown>;
  const parsed = await readJson(request); if (!parsed) return json({ error: "Invalid request." }, 400); data = parsed;
  if (clean(data.website, 200)) return json({ ok: true }); // honeypot
  const email = clean(data.email, 120).toLowerCase();
  const name = clean(data.name, 60) || null;
  const zip = clean(data.zip, 5);
  const choice = ["keep", "change"].includes(String(data.choice)) ? String(data.choice) : null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);
  if (zip && !/^\d{5}$/.test(zip)) return json({ error: "ZIP code should be 5 digits." }, 400);
  if (data.consent !== true) return json({ error: "Please check the box so we can email you." }, 400);

  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if ((await verifyTurnstile(clean(data.token, 4000), ip)) === false)
    return json({ error: "We couldn't confirm you're a person. Refresh the page and try again." }, 403);
  const ipHash = await hashIp(ip);
  const recent = await cfEnv.DB.prepare(
    "SELECT COUNT(*) AS n FROM signups WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-1 hour')",
  ).bind(ipHash).first<{ n: number }>();
  if ((recent?.n ?? 0) >= 5) return json({ error: "Too many signups from this network. Try again later." }, 429);

  await cfEnv.DB.prepare(
    `INSERT INTO signups (email, name, zip, is_oc, choice, source, ip_hash) VALUES (?, ?, ?, ?, ?, 'post-vote', ?)
     ON CONFLICT(email) DO UPDATE SET name = COALESCE(excluded.name, name), zip = COALESCE(NULLIF(excluded.zip, ''), zip)`,
  ).bind(email, name, zip || null, zip && isOcZip(zip) ? 1 : 0, choice, ipHash).run();
  return json({ ok: true }, 201);
};
