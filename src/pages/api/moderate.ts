import type { APIRoute } from "astro";
import { bustCache, cfEnv, clean } from "../../lib";
import { checkModeration } from "../../notify";

export const prerender = false;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const page = (title: string, inner: string, status = 200) =>
  new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)}</title>
<style>body{margin:0;background:#FCF6EA;color:#0B2231;font:17px/1.5 Georgia,serif}main{max-width:560px;margin:0 auto;padding:32px 20px}h1{font-size:1.5rem;margin:0 0 14px}
blockquote{margin:0 0 20px;padding:12px 16px;background:#fff;border-left:4px solid #780000}button{font:bold 17px system-ui,sans-serif;color:#fff;border:0;border-radius:6px;padding:14px 26px;cursor:pointer}
.approve{background:#1f6f43}.reject{background:#A61926}a{color:#003049}</style></head><body><main>${inner}</main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "x-frame-options": "DENY", "referrer-policy": "no-referrer" } });

const read = (p: URLSearchParams | FormData) => ({
  id: Number(p.get("id")), a: clean(p.get("a"), 10), exp: Number(p.get("exp")), sig: clean(p.get("sig"), 80),
});
const bad = () => page("Link expired", `<h1>This link has expired or isn't valid.</h1><p>Review comments on the <a href="/admin">admin page</a> instead.</p>`, 403);

// GET only shows a confirm page, so email scanners that open links can't approve anything.
export const GET: APIRoute = async ({ url }) => {
  const q = read(url.searchParams);
  if (!(await checkModeration(q.id, q.a, q.exp, q.sig))) return bad();
  const c = await cfEnv.DB.prepare("SELECT name, city, body, status FROM comments WHERE id = ?").bind(q.id)
    .first<{ name: string; city: string | null; body: string; status: string }>();
  if (!c) return page("Not found", `<h1>That comment was deleted.</h1><p><a href="/admin">Admin page</a></p>`, 404);
  const verb = q.a === "approve" ? "Approve" : "Reject";
  return page(`${verb} comment`, `<h1>${verb} this comment?</h1>
    <p><strong>${esc(c.city ? `${c.name}, ${c.city}` : c.name)}</strong> · currently ${esc(c.status)}</p>
    <blockquote>${esc(c.body).replace(/\n/g, "<br>")}</blockquote>
    <form method="post" action="/api/moderate">
      <input type="hidden" name="id" value="${q.id}"><input type="hidden" name="a" value="${esc(q.a)}">
      <input type="hidden" name="exp" value="${q.exp}"><input type="hidden" name="sig" value="${esc(q.sig)}">
      <button class="${q.a}" type="submit">Yes, ${verb.toLowerCase()} it</button>
    </form>
    <p style="margin-top:22px"><a href="/admin">Open the admin page instead</a></p>`);
};

export const POST: APIRoute = async ({ request }) => {
  let form: FormData;
  try { form = await request.formData(); } catch { return bad(); }
  const q = read(form);
  if (!(await checkModeration(q.id, q.a, q.exp, q.sig))) return bad();
  const status = q.a === "approve" ? "approved" : "rejected";
  const r = await cfEnv.DB.prepare("UPDATE comments SET status = ? WHERE id = ?").bind(status, q.id).run();
  if (!r.meta.changes) return page("Not found", `<h1>That comment was deleted.</h1>`, 404);
  await bustCache("comments");
  return page("Done", `<h1>${status === "approved" ? "Approved. It's live on the site now." : "Rejected. It won't appear on the site."}</h1>
    <p><a href="/#voices">See the comment feed</a> · <a href="/admin">Admin page</a></p>`);
};
