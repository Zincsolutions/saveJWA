import type { APIRoute } from "astro";
import { cached, bustCache, cfEnv, json, hashIp, clean, isOcZip, verifyTurnstile, readJson } from "../../lib";

export const prerender = false;
const COOKIE = "jwa_statue";

// Counted sign-ons only (held ones are excluded until reviewed in /admin).
async function counts() {
  const r = await cfEnv.DB.prepare(
    "SELECT COUNT(*) AS n, COALESCE(SUM(is_oc), 0) AS oc FROM statue_signers WHERE status = 'counted'",
  ).first<{ n: number; oc: number }>();
  return { total: r?.n ?? 0, oc: r?.oc ?? 0 };
}
const publicCounts = (fresh = false) => (fresh ? counts() : cached("statue-counts", 15, counts));

function signerIdFrom(request: Request) {
  const m = (request.headers.get("cookie") || "").match(/(?:^|;\s*)jwa_statue=([a-f0-9-]{36})/);
  return m ? m[1] : null;
}

const HOSTING = /amazon|aws|google cloud|googlecloud|microsoft|azure|digitalocean|ovh|hetzner|linode|akamai|vultr|m247|datacamp|choopa|leaseweb|contabo|oracle|alibaba|tencent|scaleway|hostinger|ionos|psychz|quadranet|colocrossing|cdn77|zenlayer|packethub|nordvpn|expressvpn|private internet|mullvad|proton/i;

export const GET: APIRoute = async ({ request }) => {
  const id = signerIdFrom(request);
  let signed = false;
  if (id) signed = !!(await cfEnv.DB.prepare("SELECT 1 AS x FROM statue_signers WHERE signer_id = ?").bind(id).first());
  return json({ ...(await publicCounts()), signed, turnstileSiteKey: cfEnv.TURNSTILE_SITE_KEY || null });
};

export const POST: APIRoute = async ({ request }) => {
  const data = await readJson(request);
  if (!data) return json({ error: "Invalid request." }, 400);
  if (clean(data.website, 200)) return json({ ok: true, ...(await publicCounts()) }); // honeypot
  const name = clean(data.name, 60);
  const zip = clean(data.zip, 5);
  const email = clean(data.email, 120).toLowerCase();
  if (name.length < 2) return json({ error: "Please enter your name." }, 400);
  if (!/^\d{5}$/.test(zip)) return json({ error: "Enter a 5-digit ZIP code." }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: "That email doesn't look right. You can also leave it blank." }, 400);

  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const verified = await verifyTurnstile(clean(data.token, 4000), ip);
  if (verified === false) return json({ error: "We couldn't confirm you're a person. Refresh and try again." }, 403);

  let id = signerIdFrom(request);
  if (id && (await cfEnv.DB.prepare("SELECT 1 AS x FROM statue_signers WHERE signer_id = ?").bind(id).first()))
    return json({ error: "You've already signed from this device. Thank you!", signed: true, ...(await publicCounts()) }, 409);

  const ipHash = await hashIp(ip);
  const n = async (mins: number) => ((await cfEnv.DB.prepare(
    `SELECT COUNT(*) AS n FROM statue_signers WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-${mins} minutes')`,
  ).bind(ipHash).first<{ n: number }>())?.n ?? 0);
  // A household can sign, but repeat sign-ons from one network are capped, same as the poll.
  if ((await n(1440)) >= 6) return json({ error: "Too many sign-ons from this network today." }, 429);

  const cf = (request as Request & { cf?: { asOrganization?: string; country?: string } }).cf || {};
  const org = String(cf.asOrganization || "").slice(0, 120);
  const country = String(cf.country || request.headers.get("cf-ipcountry") || "").slice(0, 2);
  let reason: string | null = null;
  if (country && country !== "US") reason = `Outside the US (${country})`;
  else if (org && HOSTING.test(org)) reason = `Data center or VPN (${org})`;
  else if ((await n(60)) >= 3) reason = "Several sign-ons from one network within an hour";

  id = id || crypto.randomUUID();
  const oc = isOcZip(zip) ? 1 : 0;
  await cfEnv.DB.prepare(
    "INSERT INTO statue_signers (name, zip, is_oc, email, signer_id, ip_hash, verified, status, hold_reason, as_org, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  ).bind(name, zip, oc, email || null, id, ipHash, verified ? 1 : 0, reason ? "held" : "counted", reason, org || null, country || null).run();
  // Optional email joins the campaign email list (CSV in /admin → Signups).
  if (email && data.consent === true) {
    await cfEnv.DB.prepare(
      `INSERT INTO signups (email, name, zip, is_oc, choice, source, ip_hash) VALUES (?, ?, ?, ?, NULL, 'statue', ?)
       ON CONFLICT(email) DO UPDATE SET name = COALESCE(excluded.name, name), zip = COALESCE(NULLIF(excluded.zip, ''), zip)`,
    ).bind(email, name, zip, oc, ipHash).run();
  }
  await bustCache("statue-counts");
  const res = json({ ok: true, signed: true, ...(await publicCounts(true)) }, 201);
  res.headers.append("set-cookie", `${COOKIE}=${id}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
  return res;
};
