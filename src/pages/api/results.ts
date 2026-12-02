import type { APIRoute } from "astro";
import { cached, cfEnv, json } from "../../lib";

export const prerender = false;

// Expanded, public results: counted votes only (held/rejected votes are excluded until reviewed).
async function load() {
  const byGroup = await cfEnv.DB.prepare(
    "SELECT choice, is_oc, COUNT(*) AS n FROM votes WHERE status = 'counted' GROUP BY choice, is_oc",
  ).all<{ choice: string; is_oc: number; n: number }>();
  const t = { all: { keep: 0, change: 0 }, oc: { keep: 0, change: 0 }, outside: { keep: 0, change: 0 } };
  for (const r of byGroup.results) {
    const c = r.choice as "keep" | "change";
    t.all[c] += r.n;
    t[r.is_oc ? "oc" : "outside"][c] += r.n;
  }
  // Votes per day, Pacific time (approximated as UTC-8), last 30 days.
  const daily = await cfEnv.DB.prepare(
    `SELECT date(created_at, '-8 hours') AS day,
            SUM(choice = 'keep') AS keep, SUM(choice = 'change') AS change
       FROM votes
      WHERE status = 'counted' AND created_at >= strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-30 days')
      GROUP BY day ORDER BY day`,
  ).all<{ day: string; keep: number; change: number }>();
  return { totals: t, daily: daily.results, updated: new Date().toISOString() };
}

export const GET: APIRoute = async () => json(await cached("vote-results", 30, load));
