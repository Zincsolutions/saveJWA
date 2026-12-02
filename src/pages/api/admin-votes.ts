import type { APIRoute } from "astro";
import { cfEnv, json, readJson, adminGuard } from "../../lib";

export const prerender = false;

// Held votes, grouped by why they were held.
export const GET: APIRoute = async ({ request }) => {
  { const denied = await adminGuard(request); if (denied) return denied; }
  const { results: counts } = await cfEnv.DB.prepare(
    "SELECT status, choice, COUNT(*) AS n FROM votes GROUP BY status, choice",
  ).all<{ status: string; choice: string; n: number }>();
  const { results: groups } = await cfEnv.DB.prepare(
    `SELECT hold_reason AS reason, COUNT(*) AS n, SUM(choice = 'keep') AS keep, SUM(choice = 'change') AS change,
       SUM(is_oc) AS oc, MIN(created_at) AS first, MAX(created_at) AS last
     FROM votes WHERE status = 'held' GROUP BY hold_reason ORDER BY n DESC LIMIT 100`,
  ).all();
  return json({ counts, groups });
};

// Bulk approve (count) or reject every held vote with a given reason.
export const POST: APIRoute = async ({ request }) => {
  { const denied = await adminGuard(request); if (denied) return denied; }
  const { reason, action } = ((await readJson(request)) || {}) as { reason?: string; action?: string };
  if (typeof reason !== "string" || !reason) return json({ error: "Missing reason." }, 400);
  if (action !== "approve" && action !== "reject") return json({ error: "Unknown action." }, 400);
  const r = await cfEnv.DB.prepare("UPDATE votes SET status = ? WHERE status = 'held' AND hold_reason = ?")
    .bind(action === "approve" ? "counted" : "rejected", reason).run();
  return json({ ok: true, changed: r.meta.changes });
};
