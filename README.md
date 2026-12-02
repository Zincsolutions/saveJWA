# Save John Wayne Airport

Advocacy site for savejohnwayneairport.com. Astro on Cloudflare Workers, with a D1 database for a moderated comment feed.

## Edit content
All facts, supervisors, timeline and the email template live in `src/data/site.ts`. Styles are in `src/styles/global.css`.

## Local dev
```
npm install
npm run db:migrate:local
echo "ADMIN_TOKEN=some-long-local-token" > .dev.vars
npm run dev
```

## Cloudflare setup
- D1 database `savejwa-comments` (id in `wrangler.jsonc`). Schema: `migrations/0001_comments.sql`.
- Secret `ADMIN_TOKEN` (16+ characters): your password for `/admin`, where comments are approved.
- Optional variable `AUTO_APPROVE=true` publishes comments without review.
- Build command `npm run build`, deploy command `npx wrangler deploy`.
