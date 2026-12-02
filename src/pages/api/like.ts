import type { APIRoute } from "astro";
import { cfEnv, json, hashIp, readJson } from "../../lib";

export const prerender = false;
const COOKIE = "jwa_dev";
const MAX_PER_HOUR = 40; // per network

export const POST: APIRoute = async ({ request }) => {
  const data = await readJson(request);
  const id = Number(data?.id);
  if (!Number.isInteger(id) || id < 1) return json({ error: "Invalid request." }, 400);

  const m = (request.headers.get("cookie") || "").match(/(?:^|;\s*)jwa_dev=([a-f0-9-]{36})/);
  const device = m ? m[1] : crypto.randomUUID();
  const ipHash = await hashIp(request.headers.get("cf-connecting-ip") || "unknown");

  const DB = cfEnv.DB;
  const recent = await DB.prepare(
    "SELECT COUNT(*) AS n FROM comment_likes WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-60 minutes')",
  ).bind(ipHash).first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_PER_HOUR) return json({ error: "Lots of likes from your network. Try again later." }, 429);

  const c = await DB.prepare("SELECT status FROM comments WHERE id = ?").bind(id).first<{ status: string }>();
  if (!c || c.status !== "approved") return json({ error: "Comment not found." }, 404);

  const ins = await DB.prepare("INSERT OR IGNORE INTO comment_likes (comment_id, device_id, ip_hash) VALUES (?, ?, ?)")
    .bind(id, device, ipHash).run();
  const row = await DB.prepare("SELECT likes FROM comments WHERE id = ?").bind(id).first<{ likes: number }>();
  const res = json({ ok: true, liked: true, already: !ins.meta.changes, likes: row?.likes ?? 0 });
  if (!m) res.headers.append("set-cookie", `${COOKIE}=${device}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
  return res;
};
