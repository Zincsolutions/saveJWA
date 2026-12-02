// Emails the site owner about new comments, with one-click (confirmed) approve/reject links.
// Turned on only when the RESEND_API_KEY and NOTIFY_EMAIL secrets are both set in Cloudflare.
import { cfEnv } from "./lib";

const SITE = "https://savejohnwayneairport.com";
const LINK_DAYS = 7;
const MAX_PER_HOUR = 20;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function hmac(msg: string) {
  const secret = (cfEnv.ADMIN_TOKEN || "").trim();
  if (secret.length < 8) return null;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret + ":moderate-link"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function signModeration(id: number, action: "approve" | "reject", exp: number) {
  return hmac(`${id}:${action}:${exp}`);
}

export async function checkModeration(id: number, action: string, exp: number, sig: string) {
  if (action !== "approve" && action !== "reject") return false;
  if (!Number.isInteger(id) || !Number.isInteger(exp) || exp < Date.now() / 1000) return false;
  const want = await signModeration(id, action, exp);
  if (!want || want.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

async function send(subject: string, html: string, text: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${cfEnv.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: cfEnv.NOTIFY_FROM || "Save JWA <onboarding@resend.dev>", to: [cfEnv.NOTIFY_EMAIL], subject, html, text }),
  });
  if (!r.ok) console.log("notify: email failed", r.status, (await r.text()).slice(0, 300));
}

export async function notifyNewComment(c: { id: number; name: string; city: string | null; body: string }) {
  if (!cfEnv.RESEND_API_KEY || !cfEnv.NOTIFY_EMAIL) return;
  try {
    // Flood guard: at most MAX_PER_HOUR emails, then one heads-up email, then quiet until the hour passes.
    const n = (await cfEnv.DB.prepare(
      "SELECT COUNT(*) AS n FROM comments WHERE created_at > strftime('%Y-%m-%dT%H:%M:%SZ','now','-60 minutes')",
    ).first<{ n: number }>())?.n ?? 0;
    if (n > MAX_PER_HOUR + 1) return;
    if (n === MAX_PER_HOUR + 1) {
      await send("Lots of new comments on Save JWA",
        `<p>More than ${MAX_PER_HOUR} comments came in during the last hour, so I've paused these emails for now.</p><p><a href="${SITE}/admin">Review them in the admin page</a>.</p>`,
        `More than ${MAX_PER_HOUR} comments came in during the last hour. Review them at ${SITE}/admin`);
      return;
    }
    const exp = Math.floor(Date.now() / 1000) + LINK_DAYS * 86400;
    const link = async (a: "approve" | "reject") => {
      const sig = await signModeration(c.id, a, exp);
      return sig ? `${SITE}/api/moderate?id=${c.id}&a=${a}&exp=${exp}&sig=${sig}` : `${SITE}/admin`;
    };
    const [ok, no] = [await link("approve"), await link("reject")];
    const who = c.city ? `${c.name}, ${c.city}` : c.name;
    const btn = (href: string, label: string, bg: string) =>
      `<a href="${href}" style="display:inline-block;padding:12px 22px;margin:0 8px 8px 0;background:${bg};color:#fff;text-decoration:none;font-weight:bold;border-radius:4px">${label}</a>`;
    await send(`New comment from ${who.slice(0, 60)}`,
      `<div style="font-family:Georgia,serif;font-size:16px;color:#0B2231;max-width:560px">
        <p style="margin:0 0 6px;color:#3E5666">New comment waiting for approval on savejohnwayneairport.com</p>
        <p style="margin:0 0 4px"><strong>${esc(who)}</strong></p>
        <blockquote style="margin:0 0 18px;padding:12px 16px;background:#FCF6EA;border-left:4px solid #780000">${esc(c.body).replace(/\n/g, "<br>")}</blockquote>
        ${btn(ok, "Approve", "#1f6f43")}${btn(no, "Reject", "#A61926")}
        <p style="font-size:13px;color:#3E5666">Each button opens a page where you confirm with one more tap. Links expire in ${LINK_DAYS} days. You can also use the <a href="${SITE}/admin">admin page</a>.</p>
      </div>`,
      `New comment from ${who}:\n\n${c.body}\n\nApprove: ${ok}\nReject: ${no}\n\nOr review at ${SITE}/admin`);
  } catch (e) {
    console.log("notify: error", String(e));
  }
}
