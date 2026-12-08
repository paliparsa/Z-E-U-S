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

## GitHub Actions deploy (one or two Cloudflare accounts)

`.github/workflows/deploy.yml` deploys on every push to `main` that touches
`Source.js`/`wrangler.toml`/`package.json`, after a syntax check. Unlike
Workers Builds, this works with the same GitHub repo deploying to two
different Cloudflare accounts.

One-time setup — GitHub repo → Settings → Secrets and variables → Actions:

Account 1 (required):
- Secret `CLOUDFLARE_API_TOKEN` — Cloudflare dashboard → My Profile →
  API Tokens → Create Token → "Edit Cloudflare Workers" template.
- Secret `CLOUDFLARE_ACCOUNT_ID` — Cloudflare dashboard → Workers & Pages
  (Account ID in the right sidebar / dashboard URL).

Account 2 (optional):
- Variable `DEPLOY_ACCOUNT_2` = `true`
- Secrets `CLOUDFLARE_API_TOKEN_2`, `CLOUDFLARE_ACCOUNT_ID_2` (same as above,
  created while logged into the second account).
- Variables `WORKER_NAME_2`, `D1_DATABASE_NAME_2`, `D1_DATABASE_ID_2`
  (the Worker name and D1 database that exist on account 2; create the D1
  database there first — schema is auto-created on first request).

Do not paste tokens into chat or commit them; GitHub secrets only.

## Versioning

Versions were renumbered from 1 (current: **v1.8.0** = generation 1, eighth
update, fix counter 0). Scheme: feature update = minor+1 (`1.4.0 -> 1.5.0`),
fix = patch+1 (`1.4.0 -> 1.4.1`), big rewrite = major+1 (`1.x -> 2.0.0`).
`CURRENT_VERSION` in `Source.js` is the single source of truth; keep
`package.json` version in sync. Update checks are manual only (update button);
the panel never auto-popups an update announcement.

Changelog: 1.1.0 3x-ui integration + subscription merge + shared quota;
1.2.0 dashboard hotfix + free-notice removal; 1.3.0 auto-deploy setup;
1.4.0 local/3x-ui user tabs + full 3x-ui client management;
1.4.1 two-way shared quota (local usage counts against linked client
total, write-back to 3x-ui, both sides deactivate/reactivate together);
1.5.0 mirror provisioning (every 3x-ui client auto-creates a same-name
local user with multi-country proxies, external subscription added back
to the 3x-ui client, 1-minute cron reconciliation via `[triggers]`
in wrangler.toml; toggles + sync log in panel settings);
1.5.1 mirror users get VIP proxies from a curated 12-country default
(TR AZ DE NL GB FR FI SE RO SG JP CA; countries setting 0/empty =
curated 12, -1 = all available countries, explicit positive number
still limits), existing managed mirrors are topped up with missing
curated countries on reconcile (throttled hourly / on list change).
1.5.2 performance fix: reconcile is batched (max 10 provisions / 10
top-ups / 10 external-sub attempts, ~20s budget per run, rest continues
next cron minute) and no longer runs in the /api/users or
/api/xui/clients request path (cron + manual button only); conflicts
and errors back off exponentially via the xui_retry table, legacy
panels without externalLinks support are negative-cached for 24h
(cleared on client update), sync log deduped (same event+client+message
at most once/hour, capped 200); users list is server-paginated
(default 50, max 100) with server search/filter/sort and a slim payload
(full user fetched on edit via GET /api/users/:username; backup uses
?full=1); D1 indexes added; mirrors use a single selectable clean
IP/domain for all clients (xui settings dropdown + manual entry,
default first clean IP; existing managed mirrors normalized on
reconcile, auto-rotate off) so each client gets ~12 local configs
(one per country) instead of ~130.

1.5.3 provisioning-repair fix: reconcile processes unlinked clients
first (then mirrors needing proxy repair, then routine linked updates)
so the ~20s deadline can no longer starve new mirror creation;
generic/external-error backoff no longer blocks first-time provision
(only provision conflicts back off), stale reconcile locks clear after
45s, and provision never fails on proxy/clean-IP selection (mirror is
created, proxies/IP repaired on later runs). Mirrors with empty/missing
VIP proxies are repaired to the curated 12 countries on reconcile
(throttle bypassed for repair). Clean IP is auto-selected from the
clean-IP lists and stored in settings when unset/invalid, then applied
to all managed mirrors (still manually changeable). Both user tabs
paginate 10 per page with counts; local/Sanaei tabs stay separated
during periodic refresh; prominent «همگام‌سازی ثنایی و لوکال» button in
the tab header loops reconcile (max 30 rounds, progress toast) until
pending work drains, then refreshes both lists.

1.5.4 sync fix: no module-level promise is cached across requests
(reconcile/schema in-flight guards are data flags + the DB lock only),
fixing the cross-request promise error on the sync button. Reconcile
is active-only: disabled/expired 3x-ui clients get no
provision/proxy/external/update work and their managed mirror stays
inactive; reactivation/renewal in Sanaei is picked up automatically
on the next reconcile. Manual sync loop gained a «توقف همگام‌سازی»
stop button (checked between rounds; cron unaffected). Existing
managed mirrors get a cheap change-aware quota/expiry/enable
propagation pass every run plus a persisted reconcile cursor, so
routine updates are no longer starved by the deadline. External
subscription falls back to sending externalLinks inside the client
update payload when the dedicated endpoint is unsupported, is only
marked legacy when both paths fail as unsupported (exact errors in
the sync log), and the old legacy negative cache is cleared once on
upgrade so the fallback is retried.

1.6.0 manual-sync cleanup + progress + settings redesign: pressing
the sync button (manual reconcile with cleanup_inactive) first
deletes managed mirrors whose 3x-ui client is inactive/expired
(user row + link, counted as deletedInactive; manual attaches and
local-only users untouched, empty client list skips cleanup, cron
never cleans up inactive mirrors; reactivation re-provisions
fresh). Manual sync shows a progress bar (percent from
processed/(processed+pending), monotonic, 100% at end) with phase
label (cleanup/provision/proxy/external-sub/update), live counters
and the stop button. The 3x-ui settings section is redesigned into
connection / sync-behavior / status / collapsible-log sections with
a red/green connection capsule and mirror/pending counts; all
setting keys, ids and handlers preserved.
1.6.1 external-sub verification + progress accuracy: adding the local
subscription to a 3x-ui client (POST
{panelBase+webBasePath}/panel/api/clients/{email}/externalLinks, full
replacement set) now fetches the client's current externalLinks first
and preserves them, aborting if that fetch fails instead of wiping
other links; after the POST (and after the client-update fallback) it
reads the client back and only logs external_sub_added when the entry
is present and enabled, external_sub_added_unverified when the panel
does not expose externalLinks on read, and falls through to the
fallback when the read-back shows it missing/disabled. Failure logs
carry the exact endpoint + HTTP status. Manual-sync progress uses a
server totalWork estimate (active clients + cleanup candidates) with
per-round processed/total/phase/currentClient, percent =
processed/totalWork capped at 99 while pending, phase weights, ETA
and a smooth bar transition.

1.6.2 Sanaei safety rule: Blue Worker never modifies Sanaei/3x-ui
client traffic counters, totalGB/quota, or expiryTime, and never deletes
Sanaei clients. Automatic traffic reset and local-consumption write-back
are removed (local usage is counted internally only; a local volume
reset only rebases local accounting). External subscription uses only
the dedicated externalLinks endpoint (no client-update fallback).
Create/update/enable/delete/reset client mutations are disabled in UI
and API (403), the Sanaei tab is view/attach/detach/copy only, automatic
enable propagation to Sanaei is removed, and a central request guard
blocks every non-GET Sanaei request except externalLinks.

1.6.3 fragment toggle display fix: reopening a fragment-off user no
longer repopulates the length/interval inputs with defaults (they stay
empty, toggle off, inputs hidden/disabled, status خاموش); turning the
toggle on fills 200-3000/1-2 if blank, the track is clearly distinct
in light and dark themes, and a روشن/خاموش status capsule sits next
to the fragment title. Save/generation semantics unchanged: off stores
empty frag_len/frag_int and configs carry no fragment parameter.

1.6.4 iPhone connection fix: TLS WebSocket configs now carry
`alpn=http/1.1` on every generation surface (server text subscription,
client-generated dashboard/status links, and YAML/Clash vless/trojan
proxies as an `alpn: [http/1.1]` list plus `client-fingerprint`), so
iOS clients do not negotiate HTTP/2 with Cloudflare and fail the
WebSocket handshake. The default TLS fingerprint changed from `unsafe`
(rejected by many iOS clients) to `chrome` for mirror provisioning,
flash/quick create, and the create form; existing users with
`fingerprint='unsafe'` are migrated to `chrome` on schema init, and
generation maps missing/unsafe to chrome as a safety net. `unsafe`
remains selectable in the UI (labelled Android-only). Fragment
behavior is unchanged; non-TLS configs are unchanged.

1.7.0 split usage on the local user card: persistent
`users.local_used_gb` / `users.xui_used_gb` counters. Local relay
traffic increments only the local counter (all flush paths; the
in-memory cache is reflected live in the users list), 3x-ui sync
delta increments only the Sanaei counter, and volume reset /
auto-reset zeroes both with `used_gb`. Existing rows are backfilled
once (split columns NULL): Sanaei share = sum of linked clients'
stored `client_used_bytes`, local share = the rest of `used_gb`
(never negative); exact counters are never overwritten afterwards.
Mirror provisioning initializes local=0 / Sanaei=client usage;
attaching an existing client does not add its past usage (future
delta only). The main local card shows کل حجم / مصرف لوکال /
مصرف ثنایی / باقی‌مانده (∞ when unlimited). Caveat: for a manually
attached client whose past Sanaei usage was never part of `used_gb`,
the one-time backfill can make local+Sanaei exceed `used_gb` until
the next volume reset; from then on the split is exact.

1.8.0 quick settings on the local user card + instant subscription
propagation: expandable per-card controls (fragment on/off + operator
presets, fingerprint, iPhone mode = fragment off + Safari, ECH,
direct, clean IP, port, protocol, refresh country proxies, reset
volume/time, enable/disable) save immediately via the partial-update
endpoint `POST /api/users/:username/quick` (whitelisted fields only),
with config-status chips (fragment/fingerprint/ALPN) and a copy
test-config button (`POST /api/users/:username/test-config`). Every
local change (quick, full edit, toggle, reset) immediately rewrites
our Sanaei externalLinks entry to the local feed URL with a fresh
`?rev=<timestamp>` via the dedicated externalLinks endpoint only
(other links preserved, read-back verified, rapid changes coalesced);
failure never fails the local save. `profile-update-interval` is now
1 (was 12); feed/YAML keep `Cache-Control: no-store` and ignore the
`rev` query. Note: client apps may still cache until their own
subscription refresh.


1.8.1 quick-settings popup: the expandable per-card row is replaced by
config-status chips plus a clear «تنظیمات سریع» button on each local
user card (mobile + desktop). Clicking opens a modal matching the
edit-user modal (blurred overlay, black/white theme, dark mode,
header with username + close X, icon sections for fragment,
fingerprint/iPhone mode, ECH/direct, clean IP/port/protocol,
proxies/reset/enable, copy test config, footer close; bottom-sheet
on mobile, scrollable, >=40px touch targets, Escape/overlay/X close).
Controls populate from the full user record and save immediately via
the existing quick endpoint; the modal stays open with updated state
and the card chips refresh. All v1.8.0 accounting/propagation and
Sanaei read-only behavior is unchanged.

1.8.2 load fixes: defined the missing qChip helper that broke local
user-list rendering; silent 5s refresh no longer aborts an in-flight
loadUsers; /api/users no longer blocks on traffic flush or Cloudflare
usage stats (background flush, 3s usage timeout, 60s cache, 2.5s race);
user fields normalized before render and load failures show a retry
button + toast. Sanaei GETs use a 25s timeout with one retry on
abort/network errors, clients+inbounds load in parallel, timeouts no
longer fall through to the legacy list call, stale client cache is
served on failure, and errors are friendly Persian instead of raw
"operation aborted". Version badges are single-sourced from
BLUE_WORKER_VERSION. Sanaei read-only rules unchanged.

1.8.3 quick-settings feedback: every popup control updates
optimistically on click (toggle/capsule/selected value/card chips)
with a saving spinner and inline status; success shows
«اعمال شد ✓» toast + saved time, failure reverts to the last
confirmed state with a red toast/status. Rapid clicks queue in
order (same-control queued changes coalesce to the latest) so the
final state is preserved. Sanaei read-only rules unchanged.

1.9.0 per-client sync: «همگام‌سازی» button on every Sanaei client
card and every linked local user card opens a graphical step popup
(pending/running/done/skipped/error with Persian detail, per-step
duration, overall progress, stop/retry/close, final summary and
copy-test-config). POST /api/xui/sync-client processes only that
client through 8 real steps: read from Sanaei, active check,
create/find local user, quota/expiry alignment (read-only),
local/Sanaei usage split, VIP proxies + clean IP, externalLinks
add with read-back verification, final summary. Inactive/expired
clients skip work with a clear reason (managed mirror deactivated,
no Sanaei mutation). Sanaei read-only rules unchanged.

1.9.1 audit fix package 1 (critical data/function): Sanaei client
card click fixed (ensureXuiInbounds fetch+cache); user edit opens
only with the full record (fetch failure shows a Persian retryable
error and never wipes ips/user_socks5); server backup snapshot
GET /api/backup (all users + xui_links + non-secret settings +
SHA-256 checksum, no silent current-page fallback) and atomic
restore POST /api/backup/restore (one D1 batch of upserts, mirror
email usernames accepted, managed/baselines/external state
preserved, exact restored/skipped/failed counts); sync concurrency
via D1 CAS lock with heartbeat for reconcile and atomic conditional
delta update on previous last_up/last_down (no double-count across
isolates); externalLinks unknown current set stops the POST,
full entries preserved, per-client lock, propagation no longer
assumes an empty list. Sanaei read-only rules unchanged.


1.10.0 persisted sync jobs: per-client and overall sync run as
server-side jobs in D1 (sync_jobs) via ctx.waitUntil, updating
before/after each real step; the same popup polls the job (<1s),
reopens on refresh at the same step, supports stop and resume
from the current step (stale heartbeat = resumable), and shows
the last result on client cards. Overall sync uses the same
popup (cleanup/provision/proxies/external/update/finish, live
current client, done/total, counters, real percent); the old
progress bar is removed. External-sub stage uses a longer
timeout with backoff retries; POST-sent-but-verify-timeout is
'sent, verification unknown' (sent_unverified), next run
read-verifies first without blind re-POST, other links and prior
state are preserved, and the popup shows the exact error with a
copy-error report button. Note: Workers waitUntil is
best-effort for very long background work; persisted state +
resume covers a cut runner. Sanaei read-only rules unchanged.

1.10.2 sync speed + display: single client fetch per sync job
shared across quota/usage/external steps (usage split needs no
extra SELECT), external read paths race in parallel with the
first exposing source winning, the whole external stage (lock +
read + POST + verify incl. retries) has a hard 45s deadline and
persists live attempt/elapsed detail, step timer ticks live in
the popup, and tab switch/focus/visibility return re-reads the
active job and reopens the popup with the latest state; poll
failures retry with backoff and show a note. Sanaei read-only
rules and externalLinks protections unchanged.

1.10.1 externalLinks multi-path read: current links are read from
clients/get, clients/list and inbounds/list (aliases
externalLinks/external_links/links), first source exposing the
list wins; absent everywhere but explicit [] for other clients
proves empty and POST proceeds; truly unknown still stops the
POST with a shape-only diagnostic of paths tried (no link
values). Existing entries preserved with all fields, dedicated
externalLinks POST only, read-back verify and sent_unverified
slow-Sanaei behavior unchanged. Sanaei read-only rules unchanged.

1.38.0 Local users linear rows + card toggle.
Compact Sanaei-like linear rows are the default on desktop,
tablet and phone (checkbox/drag, identity/status, Sanaei link,
volume/time/request/online, protocol/port/features, quick
settings, sync, subscription and icon actions); a persisted
خطی/کارتی switch restores polished large cards. Same DOM and
handlers, so bulk select, bulk change, manual drag, search,
filter, sort and pagination work in both views. Header cleanup
and light staggered/hover/live-dot animation with
prefers-reduced-motion. No sync/quota/Sanaei logic change;
Sanaei read-only rules unchanged.

1.37.1 Dashboard polish + light animation (no overlap, tablet 2-col, expandable events).
1.37.0 Sanaei-like dashboard (own monochrome/SVG design).
System status cards (panel version/update, Sanaei connection,
region, Cloudflare token), real Cloudflare request and D1 quota
bars with no fake CPU/RAM, clickable main stats opening filtered
local/Sanaei sections, sync status, recent sync events, quick
actions and real warnings only. Data rides the existing stats
response; no extra Sanaei or Cloudflare request. Responsive
desktop/tablet/phone with closed menu full width. No
sync/quota/Sanaei logic change; Sanaei read-only unchanged.

1.36.3 menu fully closed fix.
Closed menu is fully offscreen (translateX(-105%), visibility
hidden, no pointer events) and takes no content space in every
section on desktop, tablet and phone; the leftover narrow rail
is removed. Tablet/phone drawer is closed by default and opens
as overlay; desktop toggle hides completely and persists;
reopen via header menu button. No sync/quota/Sanaei logic
change; Sanaei read-only rules unchanged.

1.36.2 responsive fix (tablet/phone).
Tablet landscape keeps the narrow rail with content offset by the
rail width (no clipping/overflow) and cards capped at two columns
until desktop width; Sanaei capsule is dot-only in the rail;
drawer header no longer overlaps and the collapse button is hidden
in the mobile drawer; ads megaphone emoji renders as SVG. Phone
portrait and short-height landscape use the closed-by-default
drawer, one column portrait and at most two landscape. Desktop
unchanged. No sync/quota/Sanaei logic change; Sanaei read-only
rules unchanged.

1.36.1 menu close + platform optimization.
Desktop sidebar collapses to an icon rail (persisted across
refresh); mobile drawer closes via its close button, section
select, outside tap, Escape and swipe-left with no overlay left;
tablet and narrow laptop default to the narrow rail and expand
as an overlay; rotation/resize reapplies the layout without a
refresh. Panel UI emojis replaced with SVG icons where
reasonable and every sidebar item has an SVG icon; country
flags and subscription remarks kept. No sync/quota/Sanaei logic change; Sanaei read-only
rules unchanged.

1.36.0 sidebar layout (Sanaei-style).
Fixed left full-height menu with separate sections: dashboard,
local users, Sanaei clients, create user, sync, tools and the
four settings subsections; header items categorized into the
menu, header keeps only the section title and sync indicator.
Active section persists in the URL hash, list state survives
section switches, mobile gets a left drawer and tablet a narrow
icon menu. Popups and all sync/quota/Sanaei logic unchanged;
Sanaei read-only rules unchanged.

1.35.1 uuid NOCASE index (D1 read fix).
Relay user lookup uses uuid = ? COLLATE NOCASE, which the binary
unique uuid index cannot serve, so every connection full-scanned
users (live D1 Insights: 507k of 577k reads, 88%). Schema v11 adds
idx_users_uuid_nocase ON users(uuid COLLATE NOCASE) in the same DDL
list that runs on upgrade (schema gate) and fresh installs; each
connection now reads one row. Username NOCASE lookups already had a
matching index. Sanaei read-only rules unchanged.

1.35.0 internal usage endpoint for the shop.
POST /api/internal/usage (server-to-server) requires the shared secret
in the X-Internal-Secret header (constant-time compare, rate limited).
Generate/rotate it in panel settings > Sanaei tab > internal usage
report; the full value shows once for copying into the shop, settings
afterwards only show it masked. Body {email} or {subId}; response is
only {success, workerUsedBytes, sanaeiCountedBytes, totalUsedBytes}
where workerUsedBytes is this link's local delta since attach/reset
baseline including unflushed live traffic, so shop total = Sanaei
usage + workerUsedBytes without double counting. Unknown client and
missing identifier return the same 404; missing/wrong/unconfigured
secret the same 401. No Sanaei call, no config/sub token in response,
Cache-Control no-store, two D1 reads and zero writes per request.
Sanaei read-only rules unchanged.

1.34.2 direct-config fix for multi-location users.
Multi-location creation now stores enable_direct:true (single-location
and Sanaei mirrors unchanged). The direct config carries the explicit
remark «🌐 مستقیم | username», comes first in text and YAML
subscriptions, and its path has no /loc-N. The quick-settings direct
toggle treats string "0"/false/null/unknown as off, so the first
click truly turns direct on. Sanaei read-only rules unchanged.

1.34.1 quota package 1 (D1 read/write reduction).
Usage cron no longer writes the Sanaei-tab snapshot (tab overlays
fresh counters from xui_links on read; tab refresh still persists
snapshot diffs) and reads links first, loading users only for
changed links instead of a JOIN over every user each minute.
noteExternalPace writes only on real level/streak/cooldown change.
Cron timestamps and volatile state update the settings cache in
place instead of invalidating it. External-queue COUNT(*) is
skipped when nothing is due and no caller needs the remaining
count. Telegram proxy config is read only on its own routes.
Sub/status read only the 5 Sanaei connection keys. Periodic
stale-link detection is hourly and SQL candidate-filtered; forced
paths keep the full exact check. Settings writes are real upserts
(no REPLACE delete+insert). Schema v10 drops duplicate/unused
indexes (users uuid duplicate, created_at, sync-log ts, retry
next, sync-jobs email/username) after a query audit. Per-minute
usage check, externalLinks read-back, sub freshness and Sanaei
read-only rules unchanged.

1.34.0 bulk change (تغییر کاربر کلی) for Sanaei-linked local users.
Toolbar + Sanaei settings shortcut opens a flat black/white modal:
scope mirror/manual + status (all or active/pending), tri-state
fields (direct, fragment off/on-preserving-custom/operator preset,
ECH preserving custom, fingerprint, iPhone mode, clean IP
custom/settings/clear, port, protocols, block ads/porn, optional
proxy refresh default off), live preview with scope counts and
current distribution, direct-off no-proxy warning, confirm summary.
Apply runs as a persisted bulk_change job in the shared progress
popup: counters, per-user error, retry failed (all or one row),
stop between 25-user chunks, undo restoring stored previous values,
idempotency key, one active job (409 otherwise). Config writes are
batched per chunk and only changed rows are written; a failed batch
falls back per user to isolate errors. Proxy refresh is a separate
phase and its failure never rolls back config. Propagation uses
only the existing externalLinks queue (max 3 drained, rest cron,
429 cooldown respected). Schema v9 adds last_frag_len/last_frag_int/
last_ech so custom fragment/ECH survive off/on in quick settings,
full edit and bulk change; backup/restore carries them. Audit log
records fields/scope/counters without clean-IP values or secrets;
public job payload strips previous values. Sanaei read-only rules
unchanged; creation-tools redesign step 9 remains paused.

1.33.0 redesign step 8: header + stats strip.
Flat black/white header with no blur/shadow/amber; only the main
header row is sticky on desktop/tablet, the stats strip below it
scrolls away, and mobile header+stats are both non-sticky. The
sync indicator has a reserved slot so it never shifts the layout,
and an unseen error/warning sync result stays in the header until
opened. The version pill opens Settings on the system tab (update
check stays manual), and the tools popover holds copy panel
address, install app, black/white mode with its state, current
region from the existing cache plus change, open Sanaei panel when
a saved URL exists, manual update check and GitHub; restart and
the dead Telegram/bot links left the header, and the closed menu
is out of the Tab order (Escape/outside click close, focus
returns). The Sanaei capsule is a button to the Sanaei settings
tab with honest states (checking/configured/not configured/stale,
connected/disconnected only after a real test) and the last usage
check in its title. Four equal stats cards (users, traffic,
Cloudflare requests, D1) show an em dash before data arrives,
last-update time with an explicit stale label, manual refresh
through the existing /api/users force-stats path (no new Sanaei
request), readable percents with progressbar values, red only
near the cap, and 44px quota/connection warning buttons with no
bounce/pulse. Deferred loading and heavy stats at most every 60s
are preserved; Sanaei read-only rules unchanged.

1.32.0 redesign step 7: sync popups.
Single, overall and sub-links sync keep ONE shared focused progress
popup (no tabs/dashboard): flat black/white frame with no amber,
header type/target/status capsule, one progress bar with percent,
elapsed and approximate remaining time, compact step/phase rows,
equal readable counters and a separate 429 cooldown line.
Filter/search/jump-to-current-or-first-failed on row lists,
per-row retry for a failed sub-link client (retry-failed accepts an
optional email; global cooldown still respected), masked old/new
links only when a row is expanded, always-available full report
copy, local-user/Sanaei-client links after single sync, direct
go-to-Sanaei-settings on configuration/auth errors, and a header
running indicator that reopens the same job after closing with
"close and continue in background". The 500ms tick updates only
elapsed/ETA and the running row duration, never re-renders the
list, so scroll/filter/selection do not jump; stale shows the age
of the last activity. Persisted jobs, stop/resume, retry-failed,
429 cooldown/backoff and Sanaei read-only rules unchanged: no
client mutation, only dedicated externalLinks with preserve,
stop-on-unknown and read-back verification.

1.31.0 redesign step 6: lean quick settings popup.
Single compact flat black/white screen, deliberately NOT tabbed or
heavy like edit/settings: one-line header (username, status capsule,
neutral close), toggle row (fragment/ECH/direct/iPhone), operator
preset + full fingerprint list, clean IP/port/protocol chips and a
small actions row (refresh proxies, local reset volume/time, local
enable/disable, copy test config), footer one-line status plus small
rotate-token danger text and full-edit link. No five boxes, no
duplicate chips/descriptions, no desktop scroll; mobile compact
bottom sheet, 44px targets, pure-black dark, red/green only for
status/error/danger, monochrome switches. Opens instantly from card
data with controls clickable; the full record loads silently and
corrects only untouched controls (request-order guard), typing in
clean IP/port is never overwritten, Enter/blur applies with inline
error and an unsaved dot. Custom fragment/ECH values survive off/on.
Refresh proxies reports the real result (fresh count, zero, or
failure) in the status line. Per-user queue, optimistic instant
feedback, same-control merge and revert with exact reason unchanged.
Reset/enable are explicitly local-only; Sanaei read-only rules
unchanged: no client mutation, only dedicated externalLinks.

1.30.0 redesign step 5: settings popup.
Flat black/white four-tab frame (general/appearance, Sanaei/sync,
security/backup, system/tools) with version/Sanaei/Cloudflare-token/
region/dirty header and one sticky Sanaei-save footer. Immediate
controls are labeled with where they are stored; the Sanaei form
stays unsaved until the footer save. Sixteen added capabilities:
theme, grayscale, manual update check/changelog/apply, Cloudflare
token status/register/change (save-only, auto-update untouched),
current region, restart, PWA install, copy panel address, logout,
Telegram proxy, external-sub link sync, open Sanaei, delete stored
Sanaei secret, suggested clean IPs, show/hide passwords, current
version plus Cloudflare/D1 usage. Browser-preference reset touches
only list UI, refresh rate and grayscale. Pending secret clear is
reversible until save and connection test honors it without saving;
secrets are never displayed. Equal Sanaei status metrics, both sync
actions through the progress popup, structured/filterable/copyable
sync log, password change with repeat and inline errors (other
sessions revoked, fresh session for this browser), backup counts
with secret-exclusion note, restore drop/preview/options/inline
report with existing checksum/atomic server restore. Settings opens
immediately; Sanaei/token/region load independently with section
errors/retry and a request-order guard. Child update/token/region/
Telegram/PWA popups share the flat frame. Sanaei read-only rules
unchanged: no client mutation, only dedicated externalLinks.

1.29.0 redesign step 4: Sanaei client popup.
Flat black/white frame/header with textual status, mirror/linked/
unlinked badge and stale-data marker; explicit read-only note and
no fake readonly inputs or inbound checkboxes. Three tabs: specs/
usage (four metrics, email/Sub ID copy, comment as display),
inbounds/configs (only this client's inbound chips, Sanaei sub
copy/QR or absence reason, labeled configs with copy/QR and
copy-all), local-link/operations (searchable local-user picker,
attach/detach/move with preserved consumption accounting, manual
same-name mirror creation, local edit/quick-settings/test-config
shortcuts, single sync, external-sub status/retry, recent sync
history with copyable report, open Sanaei panel). Opens instantly
from card data with updating/stale states and a request-order
guard; operations keep the popup open with inline errors. Detach
queues removal of only our external-sub entry. Sanaei read-only
rules unchanged: no client mutation, only dedicated externalLinks.

1.28.0 redesign step 3: Sanaei users section + client card.
The Sanaei section now lives inside the shared flat black/white
users frame: labeled search (email, comment, Sub ID, inbound,
linked user) with clear button, labeled status/sort with the full
filter set (active, inactive, expired volume, expired time,
expired, pending first connect, linked, unlinked), filter chips,
result range and a refresh button with in-progress state. The two
dashed boxes became a freshness row (last update, stale badge,
updating indicator, cron-vs-unlinked note) and a uniform error
banner with retry preserving the stored list. One flat card
template with equal dimensions at every width (mobile 1 column,
tablet 2, desktop 3): identity with textual status badges
(disabled+expired shows both), reserved link slot, four metrics
(volume with mono bar red only near exhaustion, up/down, time,
IP limit), inbound chips capped with +N, reserved comment and
last-sync slots, view-client primary action and sync ghost only
for linked clients (unlinked shows a connect hint), keyboard
open via Enter/Space. Skeleton loading, distinct
not-configured/no-clients/no-result/error empty states and
pagination range with single-page bar hidden. Snapshot diff,
per-minute usage cron, list persistence, the Sanaei client popup
(step 4) and Sanaei read-only rules unchanged.

1.27.0 redesign step 2: local edit popup.
Flat black/white frame and header with status capsule, Sanaei badge,
dirty marker and short volume/time/sync summary; tabs renamed to
specs/limits, network/fragment and proxy/Sanaei with error badges;
a fourth operations/links tab in edit mode only carrying the twelve
capabilities that lived elsewhere (enable/disable, volume/request/
time resets, delete in a danger zone, sub-token rotation, country
proxy refresh re-reading the proxy section, one-click iPhone preset
applied to the form, copy test config, copy user config, status/
text/QR/YAML links, single Sanaei sync with state and last-sync
time). Immediate operations act on the saved user and are labeled
as excluding unsaved form changes; resets/delete/token rotation
keep separate confirmation. One sticky footer save button on every
width (duplicate desktop save removed), inline field errors with
tab navigation instead of alerts, mirror locks and hidden-field
preservation kept, quick settings untouched, Sanaei read-only
rules unchanged.

1.26.0 redesign step 1: local users section + user card.
One flat black/white frame for tabs/syncs/search/filter/sort/tools
(labeled create tools, placement inside the direct group, ghost sync
buttons, single primary add-user, search clear, filter chips, result
range, manual-order hint) and one card template for every width
(mobile 1 column, tablet 2 equal columns, desktop wide row-card)
replacing the mobile card + 11-column desktop table: rail with the
single selection checkbox and drag handle, identity with status
capsule (online/offline/manual-off/expired reason/pending first
connect), flags and Sanaei sync state, four equal metrics with mono
bars (red only near exhaustion) and labeled resets, meta row with
capped ports/flags, footer with quick settings, sync slot, sub group
and separated delete. Skeleton loading, distinct empty states, error
banner preserving the previous list as stale, pagination range with
single-page bar hidden, indeterminate select-all and solid inverted
bulk bar with safe-area. All handlers, drag/manual order, bulk,
filter/sort/page persistence and Sanaei read-only rules unchanged;
the local-card popup and Sanaei section are later redesign steps.

1.25.6 fix: black overlay / delayed panel load from closed modals.
The closed modal state is now fully self-contained in the panel
CSS (position:fixed; inset:0; opacity:0; visibility:hidden;
pointer-events:none) with no dark background and no
backdrop-filter, independent of Tailwind classes; the dark
backdrop and blur apply only under .bw-modal-open, and
visibility flips off after the close fade. A small critical
inline style in the panel head applies the same closed/open
contract before dashboard.css or Tailwind arrive, so no black
blocks paint during load. Modal open/close logic (Escape,
backdrop, scroll lock, focus) and all quota, sync, cron and
Sanaei logic are unchanged; Sanaei read-only rules unchanged.

1.25.5 functional fix: real manual order for local users.
users.sort_order (schema v8, backfilled by id) backs a new
"manual" sort option that persists across refresh; drag is
active only in manual sort and saves to D1 via
POST /api/users/order with saving/success feedback and DOM
revert on failure. Dragging inside a page or a filtered/
searched subset swaps only the global sort_order slots those
visible users already occupied, so other users keep their
positions and pagination/filtering stay stable. New local
users and fresh Sanaei mirrors go to the end of the manual
order; rename and backup/restore preserve sort_order (an old
backup without it keeps an existing user's position and puts
new users at the end). Existing sorts, quota, sync, cron and
Sanaei logic are unchanged; Sanaei read-only rules unchanged.

1.25.4 performance: dashboard JS/CSS are served as versioned
same-origin assets (/panel-assets/1.25.4/dashboard.js|css),
only with a valid panel session, with private immutable
browser caching; the authenticated HTML shell stays no-store,
so repeat panel loads skip re-downloading the inline
dashboard. Sortable loads lazily after the first list render
and QRCodeStyling only when a QR is opened (single-flight,
safe fallback on load failure); both are removed from the
login/dashboard head and from the PWA precache (cache v2).
Tailwind is unchanged. No quota, sync, cron or Sanaei logic
changes; Sanaei read-only rules unchanged.

1.25.3 recovery takeover fix: custom-domain recovery now
requires a Cloudflare zone whose status is exactly "active"
(pending/initializing/moved same-name zones no longer prove
ownership). The recovery form collects the new password and
its confirmation up front; after ownership proof the server
replaces the stored password hash directly (never deletes it,
so there is no passwordless window a visitor could claim),
revokes all sessions and clears the stale cookie; the owner
then logs in with the new password. workers.dev and pages.dev
recovery paths, the 5-per-15-min rate limit, and all quota,
sync and Sanaei logic are unchanged.

1.25.2 desktop readability scale: desktop root font steps
up by viewport width only (16.5px at 1025-1279px, 18px at
1280-1439px, 18.5px and 76rem content width at 1440px+), so
header, lists, cards, quick settings and modals are readable
on Windows desktop. Card row height (282/304/312px), sync
slot and icon buttons grow proportionally and the fixed
desktop table columns are rebalanced against clipping and
horizontal overflow. Mobile and tablet keep the v1.24 scale;
no save, sync, quota or Sanaei logic changes.

1.25.1 local filter/sort fix: the local users filter now
uses the same expired meaning as the user card — volume,
request limit, or time expiry from creation / first
connection. Active = manually on and not expired, expired =
really expired, inactive = manually off; the filtered total
and pagination share that definition, and the expiry sort
orders by the calculated expiry instant with unlimited and
not-started users last. No quota, sync or Sanaei logic
changes and no writes in the list GET.

1.25.0 unified modals: every dashboard modal shares one
open/close manager (stack, Escape and backdrop close for the top
modal only, unsaved-changes warning for settings/user forms,
scroll lock, initial focus, Tab trap, focus return, role/aria),
one black/white look and animation, and a mobile bottom-sheet.
Blocking notices (loop warning, update success, global message
hold-to-acknowledge) stay non-dismissible. Save, sync, quota and
Sanaei logic are unchanged.

1.24.0 compact panel scale: the global header/main zoom
(1.25 desktop/tablet, 0.90 mobile) is removed and the dashboard
uses one root-font scale instead (15.5px desktop, 15px tablet,
14.5px mobile), so header, lists, modals, quick settings and sync
popups share the same smaller scale. Spacing tokens trim card,
tab, control and header padding/gaps by roughly 8-12% and the
desktop card row height shrinks proportionally, while local cards
stay equal-sized with no horizontal overflow at mobile, tablet and
desktop widths. Touch targets remain a real 44px, text has a
~10px floor, and mobile inputs stay 16px so focus does not
auto-zoom. Login and status pages are untouched.

1.23.0 external-subscription fix + tab-return fix: one central
desired sub link (with token) and exact host/path/token comparison
with a stored format version, so no-token/old-token/old-host/legacy
links are detected as stale. Stale links are auto-detected locally
(no Sanaei call, throttled periodic check) after deploy and on token
rotation, rename, host change, attach and feature enable, and queued
persistently. A queue row is removed only after read-back verifies
the exact link (or the exact active link is confirmed);
sent_unverified is read/verified first, and legacy/no-host rows get
a scheduled retry instead of being dropped. Processing is
sequential and gentle with a per-run cap; HTTP 429 / Retry-After
sets a global cooldown, shrinks the batch and grows spacing, with
gradual recovery after success. A separate
«همگام‌سازی لینک‌های ساب» button opens a detailed per-client popup
(live status, masked old/new link, exact error, next retry,
progress/ETA, stop/resume, retry failed only) that survives
close/refresh while cron keeps draining the queue. Returning from
the Sanaei tab to the local tab now restores the cached local list
immediately and forces a render (the v1.22 unchanged-poll skip no
longer blanks it). Sanaei read-only rules unchanged: only the
dedicated externalLinks endpoint, other links preserved, unknown
current list means no POST, read-back verifies.

1.22.0 audit package 6 (performance / resilience): the per-minute
Sanaei usage cron processes only changed users and writes changed
snapshot rows with one DB.batch; repeated Sanaei failures back the
cron off briefly (2m/4m/8m, cap 15m) with a stale-data badge, and
cron stage errors are recorded (throttled) and shown in sync status.
The local user list renders first; VIP cache, placement, sync-job
status, Sanaei settings, auto-update check, global message and ads
load at idle (settings also reload on modal open). Subscription and
status read DB counters only and never wait on Sanaei usage sync
(cron/manual sync own usage); theme/gfx settings are cached.
Remaining external fetches (Cloudflare API, ip-api, public proxies,
app releases) have timeouts, caches and stale fallbacks; global
message/ads are cacheable and poll every 5 minutes. The external
queue uses exponential backoff with jitter and re-enqueue no longer
defeats an active backoff. Unchanged silent polls skip the card
rerender (scroll/selection preserved) and smoothCache is pruned.
Sanaei read-only rules unchanged.

1.21.0 audit package 5 (dashboard flows + card dimensions): managed
mirror name/quota/expiry/start-on-first-connect are locked in the edit
form and enforced server-side; the Sanaei attach picker lists local
users from all pages. Quick settings queue/status/revert are per user,
multi clean IPs, multi protocol and custom ECH survive quick edits,
hidden rotate_time/user_proxy_ip survive full-form saves, and quick
resets ask for confirmation. Bulk enable/disable/reset/delete really
apply across pages (idempotent set_active) with limited concurrency
and an honest success/failure report; failures stay selected, clear
selection exists, and select-all is labeled current-page only. Test
connection uses unsaved form values (blank secret = stored) without
polluting caches; overall sync finishes as completed_with_warnings
when errors or queued work remain; the settings save button really
saves unsaved Sanaei settings. Local cards share one layout at
<=1024px (mobile 1 column, tablet 2 equal columns) and fixed table
columns on desktop: uniform dimensions, no overflow or stretch.
Sanaei read-only rules unchanged.

1.20.0 audit package 4 (configs + subscription): text and YAML
subscriptions share one proxy-entry resolver; loc-N is the original
user_socks5 index (stable vs the relay, direct removal never shifts
it) and country flags come only from stored country data (no guessed
geo lookup). Direct off with no proxies yields no local configs in
either format (YAML proxies: []). ECH is emitted in YAML as mihomo
ech-opts (enable + query-server-name) for vless/trojan; fragment is
noted as a YAML comment because clash/mihomo has no fragment option,
while the text subscription carries it. Explicit tls=off is honored,
Shadowsocks links carry sni/alpn/fp + fragment/ECH params, and
Subscription-Userinfo download is clamped to the effective total.
New users get a full crypto.randomUUID() (existing uuids unchanged).
Copy-config from a card fetches the full user record first (clean IP +
country proxies) and refuses to copy an incomplete config. Existing
customer links and Sanaei read-only rules unchanged.

1.19.0 audit package 3 (quota + mirrors): per-link accounting
(schema v6 counted_bytes + missing_since; local_baseline_gb is now an
independent per-link snapshot of local_used_gb, converted on migrate).
Sanaei counter reset lowers counted usage and restores local quota
(re-enabling quota-disabled users); local volume reset zeroes counted
so pre-reset Sanaei counters never re-disable the user. Traffic flush
subtracts the in-memory cache only after a successful DB write (no
silent loss) and cron awaits flush + auto-reset. Auto-reset never
revives manually disabled or date-expired users. Mirror deletion has
a 24h grace period: a client missing from one (partial) Sanaei list
is stamped missing_since and only deleted/unlinked if still missing
after the grace; reappearance clears the stamp. Provision/attach/
rename are transactional D1 batches. Deleting a local user queues
removal of only Blue Worker's externalLinks entry via the dedicated
endpoint, preserving all other entries. Sanaei read-only rules
unchanged (traffic/quota/expiry never modified, clients never deleted).

1.18.0 audit package 2 (critical security): fail-closed auth (no
password / DB error is never admin; atomic setup), PBKDF2 salted
password hash with legacy SHA-256 login migration, random revocable
30-day sessions (cookie is no longer the password hash; logout and
password change revoke), per-user rotatable sub/status token
(schema v5; legacy /sub/<username> links keep working until that
user's token is rotated from quick settings, which sets strict mode
and queues the Sanaei external-sub update), XSS escaping + CSP and
security headers, settings/bulk allowlist (panel_theme/gfx_enabled
only), CSRF Origin/Sec-Fetch-Site checks on mutations, rate-limited
recovery, SSRF guards (public test-proxy rate limit + private-host
reject + no unauthenticated replace; public-proxies country
validation; private Sanaei URL rejected on save, existing stored
URL untouched until re-saved), DevTools trap/right-click block and
Zeus status branding removed. Existing password keeps working;
everyone must log in once again. New/changed passwords need 8+
characters. Sanaei read-only rules unchanged.

1.17.1 volume-calc + fast-save fix: manual attach (and existing-user
link) now seeds the client's existing Sanaei usage into
used_gb/xui_used_gb (was baseline-only, so card Sanaei stayed 0 while
proxy tab showed usage; schema v4 one-time heal for manual-only
links). Cron usage check runs before new-client detection/external
drain so slow Sanaei cannot starve it. Quick/full edit/toggle/reset
saves return after the local DB write; external-sub propagation
drains in background via waitUntil/queue (toast: queued). Volume
reset marks links with a -1 counter sentinel so the next usage sync
rebases with delta 0. Sanaei read-only rules unchanged.

1.17.0 per-minute Sanaei usage cron: scheduled() fetches
clients/list once and shares it between new-client detection and
syncUsageCron, which adds each linked client's usage delta (atomic
last_up/last_down claim in syncUser, counter-reset safe, no double
count vs manual sync) to users.xui_used_gb + used_gb so the local
card split stays current without manual sync. Writes only changed
users/links (no-change minute ~0 writes; last-usage-check setting
at most every 5 minutes, shown in Sanaei settings). Changed
clients' snapshot up/down refreshed without touching snapshot age.
List UI state (active tab, search, filter, sort, page for both
lists) persists in localStorage and restores on refresh; local
page is clamped server-side and Sanaei page in render so a stale
page never blanks the list. Sanaei read-only rules unchanged.

1.16.0 persistent Sanaei client snapshot: clients are stored in
D1 (xui_client_snapshot, display fields only, no uuid/password);
panel refresh serves the stored snapshot immediately, background/
manual refresh diffs by email and writes only new/changed rows,
deletes only on a successful non-empty fetch (empty keeps snapshot).
Sanaei tab shows last-updated time + stale badge; refresh on tab
open only when stale >60s or manual. Sanaei read-only unchanged.

1.15.0 D1/request minimization + Sanaei slow-load + tablet/mobile
layout: 30s list refresh (paused on hidden tab, immediate on
focus/actions/sync end), heavy stats at most every 60s, denormalized
last-sync/derived fields instead of sync_jobs/heavy columns per poll,
idle-cron fast path (one due-check, COUNT(*) queue, candidate-only
link lookup, change-only known/last-check writes), uuid/trojan_hash
indexes and split lookups, links/config read once per subscription
with last_sync_at throttle and change-only link updates, 45s settings
cache, schema_version gate, 300s heartbeat, slower sync/stop polls.
Sanaei tab renders localStorage/server SWR cache immediately, no
inbounds/list on tab load, slow inbounds capped so clients are not
blocked, 15s frontend timeout with cache kept on error. Tablet
640-1024px local list uses cards with minmax(0,1fr) and no horizontal
overflow; on mobile the header/stats chips scroll away (not sticky).
Sanaei read-only rules unchanged.

1.14.0 user-list redesign: local and Sanaei lists share the top-bar/login
glass black/white design language — unified tabs, search/filter/sort
controls and pagination, two-level local cards (status/volume/expiry
first, usage split/config chips/countries below), unified Sanaei cards,
44px card/tool/pagination buttons with delete separated in red, and a
single-column mobile layout without horizontal scroll. All existing
handlers and flows (quick settings, per-client/overall sync, copy,
edit, attach/detach, bulk, drag) are preserved. Sanaei read-only rules
unchanged.

1.13.0 top bar redesign: the dashboard header is replaced with a
sticky glass black/white bar in the login design language (new logo,
Blue Worker name + version badge, no Zeus look), compact stat chips
(traffic, online, daily requests, D1 quota) with minimal progress bars
that wrap to a tidy two-column row on mobile without horizontal
scroll, unified 44px settings/theme/logout/new-user buttons (new-user
primary), and a green/red Sanaei status capsule fed from the existing
settings state (no extra polling). All previous header actions and
stat ids/handlers are preserved. Sanaei read-only rules unchanged.

1.12.2 external-sub queue fix:
Current externalLinks are read only from the official
GET clients/get/{email} payload {client, inboundIds, externalLinks};
a missing field is an exact keys-only error (check Sanaei >= v3.4.0
and admin-scope token), never treated as empty, and no replacement
POST is sent. Bulk propagation / overall sync only enqueue into the
persistent D1 xui_external_queue; each invocation/cron drains at most
3 clients under a 9-subrequest Sanaei budget, so bulk work cannot hit
the Worker subrequest cap. No more ?rev= rewriting: POST only when
the stored URL differs (legacy /feed/ -> /sub/ once) or state is truly
unknown; added_unverified is terminal, sent_unverified gets real
exponential backoff, success clears retry + queue. Legacy negative
cache only on explicit route/method-unsupported answers. One-client
manual sync still verifies directly: clients/get read, POST only if
missing/different, then clients/get read-back. Sanaei read-only rules
unchanged (dedicated externalLinks POST only).

1.12.1 Sanaei-style subscription links:
New sub link is https://<host>/sub/<username> (base64 body of config
lines only, profile info in headers: subscription-userinfo with
upload/download/total/expire, profile-title, profile-update-interval,
no-store cache headers) and https://<host>/clash/<username> for YAML.
Legacy /feed/<username> and /yaml/<username> keep working. Panel copy
buttons give the new links and the Sanaei externalLinks entry is
rewritten to /sub/ on propagation/sync (other links preserved,
dedicated endpoint only). Sub load never waits on a slow Sanaei:
usage sync is capped at 1.5s and the Sanaei config merge at 2.5s, local
configs are always served. Inactive/expired/quota-exhausted users get
a single understandable placeholder line (text) or empty-proxies YAML,
with no Sanaei configs. Sanaei read-only rules unchanged.

1.11.1 sync cancel fix:
Stopping a per-client or overall sync job aborts in-flight Sanaei
fetches/waits/retries immediately (AbortController threaded through
the job runner; cross-isolate stops are noticed via a short DB
poll). 'stopping' lasts at most a few seconds: a dead/stale runner
is force-closed as 'stopped' on stop/poll/active, completed steps
and partial counters are preserved, the interrupted step returns
to pending, and resume continues from there. An externalLinks POST
aborted mid-flight is recorded sent_unverified so resume verifies
before any re-POST. Sanaei read-only rules unchanged.

1.11.0 clean-IP list + new-client-only cron + login redesign:
settings xui section has an editable clean-IP list (one IP/domain
per line, xui_clean_ips; the old single xui_clean_ip migrates into
it) with invalid-line reporting, and an apply button
(POST /api/xui/clean-ips/apply) that writes ONLY users.ips for
local users linked to Sanaei plus sub rev propagation — no full
sync, proxies/other settings untouched, updated count reported.
New mirrors are provisioned with the list. Cron no longer
reconciles everyone: it only checks Sanaei client identities
(xui_known_clients + first-run baseline so existing clients are
not treated as new) and provisions/links + external-subs only
newly appeared active clients; existing clients change only via
manual per-client/overall sync. Settings show last check and
last new client. Login/setup pages redesigned black/white with
lightweight CSS animated background (no WebGL), glass card,
logo/version, password show toggle, loading state, shake +
Persian error, autofocus, dark/light, prefers-reduced-motion.
Sanaei read-only rules and externalLinks protections unchanged.

1.38.1 Direct config + counter fix.
Direct enabled is first in text/YAML with explicit unique
remark so Sanaei external-sub merge and apps do not drop it as a
duplicate name; copy-config direct is first and named; config
counter adds direct separately from proxy_count. Sanaei
read-only rules unchanged.

1.39.0 Sanaei clients linear/card.
Linear compact view is default with a persisted linear/card
switch, expanded status categories with real counts, and
linked clients show Sanaei usage, local delta usage, total
and remaining without double counting. Sanaei read-only
rules unchanged.

- v1.40.0: create-user preview/customize popup.
- v1.41.1: allow @ in local usernames (create/edit/rename), URL-encoded in sub/status/external links.
- v1.41.0: browser clean-IP scanner (zero Worker requests during scan, legacy method kept), region popup above create with global warning/confirm, create switches framed.
- v1.45.0: overall sync redesign; one snapshot/unique-client queue, no repeat routine/refetch rounds, chunked provision/repair with shared proxy pick, slow/error isolation, waiting reasons/next retry finish as completed_with_warnings, real progress, stop/resume cursor; Sanaei read-only/external readback/subrequest caps preserved.
- v1.44.0: fragment FinalMask compatibility; generated fm from simple fragment for VLESS/Trojan TLS, legacy fragment preserved, valid advanced_frag precedence without double fragment, server range/JSON validation, unified subscription/copy/test generation, no generated fm on non-TLS or Shadowsocks.
- v1.43.0: unified global clean-IP list edited/applied only in bulk change to all local users; settings/create/edit/quick show count+shortcut; admin scanner feeds bulk; new/mirror use same list.
- v1.42.0: public /scanner customer clean-IP page (no auth/admin/settings/Sanaei access or apply; IP list visible/copy/download before local browser scan; zero Worker requests during scan); admin copy-link button.
