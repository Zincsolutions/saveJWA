import type { APIRoute } from "astro";

export const prerender = false;

// First-party relay for PostHog analytics. Ad blockers and privacy browsers block
// *.posthog.com, which hid most real visitors; same-site requests are not blocked.
// Static SDK files come from the asset host; everything else goes to the US ingest host.
const API_HOST = "us.i.posthog.com";
const ASSET_HOST = "us-assets.i.posthog.com";

export const ALL: APIRoute = async ({ request, params }) => {
  const url = new URL(request.url);
  const path = "/" + (params.path ?? "");
  const target = path + url.search;

  if (path.startsWith("/static/") || path.startsWith("/array/")) {
    const res = await fetch(`https://${ASSET_HOST}${target}`, { cf: { cacheEverything: true, cacheTtl: 3600 } } as RequestInit);
    return new Response(res.body, res);
  }

  const headers = new Headers(request.headers);
  headers.delete("cookie");
  if (!/^Bearer ph[csx]_/.test(headers.get("authorization") ?? "")) headers.delete("authorization");
  // Pass the visitor's IP so PostHog shows their real city, not Cloudflare's data center.
  headers.set("X-Forwarded-For", request.headers.get("cf-connecting-ip") || "");
  headers.delete("host");

  const res = await fetch(`https://${API_HOST}${target}`, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? null : await request.arrayBuffer(),
  });
  return new Response(res.body, res);
};
