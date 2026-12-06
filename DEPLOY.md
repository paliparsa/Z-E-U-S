# Deploy — Blue Worker panel

Production Worker: **zeus-panel** (https://zeus-panel.paliparsa.workers.dev/panel)

All deploy settings live in this repo (`wrangler.toml`): Worker name,
compatibility date/flags, the D1 binding `DB` (database `blue-worker-db`),
the `WORKER_NAME` var, workers.dev subdomain, and observability.
Nothing needs to be configured manually in the Cloudflare dashboard per deploy.

## Automatic deploy from GitHub (Workers Builds) — one-time setup

1. Cloudflare dashboard → Workers & Pages → **zeus-panel** → Settings → Builds.
2. Connect the GitHub repository **paliparsa/Z-E-U-S**.
3. Build configuration:
   - Production branch: `main`
   - Build command: `npm run check`
   - Deploy command: `npx wrangler deploy`
   - Root directory: `/`
4. Save. From now on, every push to `main` builds and deploys automatically.
   Non-production branches get preview deployments only.

## Manual deploy (fallback)

```bash
npm install
npx wrangler deploy
```

## Secrets (one-time, never in this repo)

Optional Worker secrets are set once and survive deploys (`keep_vars = true`):

```bash
npx wrangler secret put CF_API_TOKEN
npx wrangler secret put CF_ACCOUNT_ID
```

Panel settings and users live in D1 and are untouched by deploys.

## Installer bot

The Telegram installer bot is a separate Worker (`blue-worker-installer-bot`)
with its own config, `wrangler.installer.toml`. Deploy it separately:

```bash
npm run deploy:installer
```

Its KV namespace id and secrets (`BOT_TOKEN`, `WEBHOOK_SECRET`, `STATE_SECRET`)
are one-time setup; see `INSTALLER.md`.

## Rollback

Cloudflare dashboard → zeus-panel → Deployments → roll back to a previous
version, or `npx wrangler rollback`.
