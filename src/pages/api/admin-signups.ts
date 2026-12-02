import type { APIRoute } from "astro";
import { cfEnv, json, adminGuard } from "../../lib";

export const prerender = false;

const csvCell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // keep spreadsheets from running formulas
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const GET: APIRoute = async ({ request, url }) => {
  { const denied = await adminGuard(request); if (denied) return denied; }
  const { results } = await cfEnv.DB.prepare(
    "SELECT email, name, zip, is_oc, choice, created_at FROM signups ORDER BY created_at DESC",
  ).all<Record<string, unknown>>();
  if (url.searchParams.get("format") === "csv") {
    const cols = ["email", "name", "zip", "is_oc", "choice", "created_at"];
    const body = [cols.join(","), ...results.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\n");
    return new Response(body, { headers: { "content-type": "text/csv; charset=utf-8", "cache-control": "no-store",
      "content-disposition": `attachment; filename="savejwa-signups.csv"` } });
  }
  return json({ total: results.length, oc: results.filter((r) => r.is_oc).length, recent: results.slice(0, 50) });
};
