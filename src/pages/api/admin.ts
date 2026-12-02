import type { APIRoute } from "astro";
import { bustCache, cfEnv, json, readJson, adminGuard } from "../../lib";

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  { const denied = await adminGuard(request); if (denied) return denied; }
  const status = ["pending", "approved", "rejected"].includes(url.searchParams.get("status") || "")
    ? url.searchParams.get("status") : "pending";
  const { results } = await cfEnv.DB.prepare(
    "SELECT id, name, city, body, status, created_at FROM comments WHERE status = ? ORDER BY created_at DESC LIMIT 200",
  ).bind(status).all();
  return json({ comments: results });
};

export const POST: APIRoute = async ({ request }) => {
  { const denied = await adminGuard(request); if (denied) return denied; }
  const { id, action } = ((await readJson(request)) || {}) as { id?: number; action?: string };
  if (!Number.isInteger(id)) return json({ error: "Missing id." }, 400);
  if (action === "delete") {
    await cfEnv.DB.prepare("DELETE FROM comments WHERE id = ?").bind(id).run();
  } else if (action === "approve" || action === "reject") {
    await cfEnv.DB.prepare("UPDATE comments SET status = ? WHERE id = ?").bind(action === "approve" ? "approved" : "rejected", id).run();
  } else return json({ error: "Unknown action." }, 400);
  await bustCache("comments");
  return json({ ok: true });
};
