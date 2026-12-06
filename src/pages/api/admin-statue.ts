import type { APIRoute } from "astro";
import { cfEnv, json, readJson, adminGuard, bustCache } from "../../lib";

export const prerender = false;

const csvCell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // keep spreadsheets from running formulas
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// Statue sign-ons: counts, held groups, recent list, CSV export.
export const GET: APIRoute = async ({ request, url }) => {
  { const denied = await adminGuard(request); if (denied) return denied; }
  if (url.searchParams.get("format") === "csv") {
    const { results } = await cfEnv.DB.prepare(
      "SELECT name, zip, is_oc, email, status, hold_reason, created_at FROM statue_signers ORDER BY created_at",
    ).all<Record<string, unknown>>();
    const cols = ["name", "zip", "is_oc", "email", "status", "hold_reason", "created_at"];
    const body = [cols.join(","), ...results.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\n");
    return new Response(body, { headers: { "content-type": "text/csv; charset=utf-8", "cache-control": "no-store",
      "content-disposition": `attachment; filename="savejwa-statue-signers.csv"` } });
  }
  const { results: counts } = await cfEnv.DB.prepare(
    "SELECT status, COUNT(*) AS n, COALESCE(SUM(is_oc),0) AS oc FROM statue_signers GROUP BY status",
  ).all<{ status: string; n: number; oc: number }>();
  const { results: groups } = await cfEnv.DB.prepare(
    "SELECT hold_reason AS reason, COUNT(*) AS n, MIN(created_at) AS first, MAX(created_at) AS last FROM statue_signers WHERE status = 'held' GROUP BY hold_reason ORDER BY n DESC LIMIT 100",
  ).all();
  const { results: recent } = await cfEnv.DB.prepare(
    "SELECT name, zip, email, status, created_at FROM statue_signers ORDER BY id DESC LIMIT 50",
  ).all();
  return json({ counts, groups, recent });
};

export const POST: APIRoute = async ({ request }) => {
  { const denied = await adminGuard(request); if (denied) return denied; }
  const { reason, action } = ((await readJson(request)) || {}) as { reason?: string; action?: string };
  if (typeof reason !== "string" || !reason) return json({ error: "Missing reason." }, 400);
  if (action !== "approve" && action !== "reject") return json({ error: "Unknown action." }, 400);
  const r = await cfEnv.DB.prepare("UPDATE statue_signers SET status = ? WHERE status = 'held' AND hold_reason = ?")
    .bind(action === "approve" ? "counted" : "rejected", reason).run();
  await bustCache("statue-counts");
  return json({ ok: true, changed: r.meta.changes });
};
