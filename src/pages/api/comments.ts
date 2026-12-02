import type { APIRoute } from "astro";
import { notifyNewComment } from "../../notify";
import { holdReason } from "../../moderation";
import { bustComments, cached, verifyTurnstile, cfEnv, json, hashIp, clean, readJson } from "../../lib";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  // Paged feed. sort=new (default) or top (most liked); limit up to 30; offset capped to keep reads small.
  const sort = url.searchParams.get("sort") === "top" ? "top" : "new";
  const limit = Math.min(30, Math.max(1, Number(url.searchParams.get("limit")) || 20));
  const offset = Math.min(3000, Math.max(0, Number(url.searchParams.get("offset")) || 0));
  const order = sort === "top" ? "likes DESC, created_at DESC, id DESC" : "created_at DESC, id DESC";
  const data = await cached(`comments:${sort}:${offset}:${limit}`, 15, async () => {
    const rows = (await cfEnv.DB.prepare(
      `SELECT id, name, city, body, likes, created_at FROM comments WHERE status = 'approved' ORDER BY ${order} LIMIT ? OFFSET ?`,
    ).bind(limit + 1, offset).all()).results;
    const total = (await cfEnv.DB.prepare("SELECT COUNT(*) AS n FROM comments WHERE status = 'approved'").first<{ n: number }>())?.n ?? 0;
    return { comments: rows.slice(0, limit), more: rows.length > limit, total };
  });
  return json({ ...data, turnstileSiteKey: cfEnv.TURNSTILE_SITE_KEY || null });
};

export const POST: APIRoute = async ({ request }) => {
  let data: Record<string, unknown>;
  const parsed = await readJson(request); if (!parsed) return json({ error: "Invalid request." }, 400); data = parsed;

  // Honeypot: bots fill the hidden "website" field. Pretend success.
  if (clean(data.website, 200)) return json({ status: "pending" });

  const name = clean(data.name, 40);
  const city = clean(data.city, 40) || null;
  const body = clean(data.body, 500);
  if (name.length < 2) return json({ error: "Please add your name." }, 400);
  if (body.length < 3) return json({ error: "Please write a comment." }, 400);
  if (/https?:\/\/|www\./i.test(body)) return json({ error: "Links aren't allowed in comments." }, 400);

  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if ((await verifyTurnstile(clean(data.token, 4000), ip)) === false)
    return json({ error: "We couldn't confirm you're a person. Refresh the page and try again." }, 403);
  const ipHash = await hashIp(ip);
  const recent = await cfEnv.DB.prepare(
    "SELECT COUNT(*) AS n FROM comments WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-10 minutes')",
  ).bind(ipHash).first<{ n: number }>();
  if ((recent?.n ?? 0) >= 3) return json({ error: "You're posting fast. Please wait a few minutes." }, 429);

  // AUTO_APPROVE (wrangler.jsonc vars) publishes comments right away; the automatic guard still holds
  // slurs, threats, profanity, personal info, spam and repeat posts for review in /admin.
  const dupe = await cfEnv.DB.prepare(
    "SELECT COUNT(*) AS n FROM comments WHERE body = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-1 day')",
  ).bind(body).first<{ n: number }>();
  const flagged = holdReason(`${name} ${city ?? ""} ${body}`) || ((dupe?.n ?? 0) > 0 ? "duplicate" : null);
  const status = cfEnv.AUTO_APPROVE === "true" && !flagged ? "approved" : "pending";
  const ins = await cfEnv.DB.prepare("INSERT INTO comments (name, city, body, status, ip_hash) VALUES (?, ?, ?, ?, ?)")
    .bind(name, city, body, status, ipHash).run();
  if (status === "approved") await bustComments();
  if (status === "pending") await notifyNewComment({ id: Number(ins.meta.last_row_id), name, city, body });
  return json({ status }, 201);
};
