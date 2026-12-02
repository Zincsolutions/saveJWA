import type { APIRoute } from "astro";
import { cached, cfEnv, json, hashIp, clean, isOcZip, verifyTurnstile, readJson } from "../../lib";

export const prerender = false;
const COOKIE = "jwa_voter";

async function totals() {
  const { results } = await cfEnv.DB.prepare(
    "SELECT choice, is_oc, SUM(n) AS n FROM vote_daily GROUP BY choice, is_oc",
  ).all<{ choice: string; is_oc: number; n: number }>();
  const t = { all: { keep: 0, change: 0 }, oc: { keep: 0, change: 0 } };
  for (const r of results) {
    const c = r.choice as "keep" | "change";
    t.all[c] += r.n;
    if (r.is_oc) t.oc[c] += r.n;
  }
  return t;
}

// Live counted totals (held/rejected votes are excluded until reviewed).
async function publicTotals(fresh = false) {
  const t = fresh ? await totals() : await cached("vote-totals", 10, totals);
  return { count: t.all.keep + t.all.change, totals: t };
}

function voterIdFrom(request: Request) {
  const m = (request.headers.get("cookie") || "").match(/(?:^|;\s*)jwa_voter=([a-f0-9-]{36})/);
  return m ? m[1] : null;
}

export const GET: APIRoute = async ({ request }) => {
  const id = voterIdFrom(request);
  let mine: string | null = null;
  if (id) {
    const row = await cfEnv.DB.prepare("SELECT choice FROM votes WHERE voter_id = ?").bind(id).first<{ choice: string }>();
    mine = row?.choice ?? null;
  }
  return json({ ...(await publicTotals()), recent: await recentVotes(), mine, turnstileSiteKey: cfEnv.TURNSTILE_SITE_KEY || null });
};

// Latest counted votes for the live ticker: choice, ZIP and time only. Reads 8 rows by primary key, cached 15s.
async function recentVotes() {
  return cached("vote-recent", 15, async () => (await cfEnv.DB.prepare(
    "SELECT choice, zip, created_at FROM votes WHERE status = 'counted' ORDER BY id DESC LIMIT 8",
  ).all<{ choice: string; zip: string; created_at: string }>()).results);
}

// Hosting and VPN networks: real residents rarely vote from these.
const HOSTING = /amazon|aws|google cloud|googlecloud|microsoft|azure|digitalocean|ovh|hetzner|linode|akamai|vultr|m247|datacamp|choopa|leaseweb|contabo|oracle|alibaba|tencent|scaleway|hostinger|ionos|psychz|quadranet|colocrossing|cdn77|zenlayer|packethub|nordvpn|expressvpn|private internet|mullvad|proton/i;

// Decide whether a new vote should be held for review. Same rules for every choice.
async function holdReason(o: { ipHash: string; zip: string; asn: number | null; org: string; country: string }) {
  const DB = cfEnv.DB;
  if (o.country && o.country !== "US") return `Outside the US (${o.country})`;
  if (o.org && HOSTING.test(o.org)) return `Data center or VPN (${o.org})`;
  const ago = (m: number) => `strftime('%Y-%m-%dT%H:%M:%SZ','now','-${m} minutes')`;
  const one = async (sql: string, ...b: unknown[]) => ((await DB.prepare(sql).bind(...b).first<{ n: number }>())?.n ?? 0);
  if ((await one(`SELECT COUNT(*) AS n FROM votes WHERE ip_hash = ? AND created_at > ${ago(60)}`, o.ipHash)) >= 3)
    return "Several votes from one network within an hour";
  if ((await one(`SELECT COUNT(*) AS n FROM votes WHERE zip = ? AND created_at > ${ago(10)}`, o.zip)) >= 30)
    return `Burst of votes from ZIP ${o.zip}`;
  if (o.asn) {
    const total = await one(`SELECT COUNT(*) AS n FROM votes WHERE created_at > ${ago(10)}`);
    const same = await one(`SELECT COUNT(*) AS n FROM votes WHERE asn = ? AND created_at > ${ago(10)}`, o.asn);
    if (same >= 40 && same > total * 0.5) return `Burst from one provider (${o.org || "AS" + o.asn})`;
  }
  return null;
}

export const POST: APIRoute = async ({ request }) => {
  let data: Record<string, unknown>;
  const parsed = await readJson(request); if (!parsed) return json({ error: "Invalid request." }, 400); data = parsed;
  const choice = clean(data.choice, 10);
  const zip = clean(data.zip, 5);
  if (choice !== "keep" && choice !== "change") return json({ error: "Pick an option." }, 400);
  if (!/^\d{5}$/.test(zip)) return json({ error: "Enter a 5-digit ZIP code." }, 400);

  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const verified = await verifyTurnstile(clean(data.token, 4000), ip);
  if (verified === false) return json({ error: "We couldn't confirm you're a person. Refresh and try again." }, 403);

  let id = voterIdFrom(request);
  if (id) {
    const row = await cfEnv.DB.prepare("SELECT choice FROM votes WHERE voter_id = ?").bind(id).first<{ choice: string }>();
    if (row) return json({ error: "You've already voted from this device.", mine: row.choice, ...(await publicTotals()) }, 409);
  }
  const ipHash = await hashIp(ip);
  // Allow a household or office to vote, but cap repeat votes from one network.
  const recent = await cfEnv.DB.prepare(
    "SELECT COUNT(*) AS n FROM votes WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-1 day')",
  ).bind(ipHash).first<{ n: number }>();
  if ((recent?.n ?? 0) >= 6) return json({ error: "Too many votes from this network today." }, 429);

  id = id || crypto.randomUUID();
  const cf = (request as Request & { cf?: { asn?: number; asOrganization?: string; country?: string } }).cf || {};
  const asn = typeof cf.asn === "number" ? cf.asn : null;
  const org = String(cf.asOrganization || "").slice(0, 120);
  const country = String(cf.country || request.headers.get("cf-ipcountry") || "").slice(0, 2);
  const reason = await holdReason({ ipHash, zip, asn, org, country });
  await cfEnv.DB.prepare("INSERT INTO votes (choice, zip, is_oc, voter_id, ip_hash, verified, status, hold_reason, asn, as_org, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(choice, zip, isOcZip(zip) ? 1 : 0, id, ipHash, verified ? 1 : 0, reason ? "held" : "counted", reason, asn, org || null, country || null).run();

  const res = json({ ok: true, mine: choice, ...(await publicTotals(true)) }, 201);
  res.headers.append("set-cookie", `${COOKIE}=${id}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
  return res;
};
