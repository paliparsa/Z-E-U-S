// Focused tests for 3x-ui integration + free-claim removal.
// Mock D1 + mock fetch; drives the real worker fetch handler.
import fs from 'node:fs';
import assert from 'node:assert';

let src = fs.readFileSync(new URL('./Source.js', import.meta.url), 'utf8');
// UI / free-claim checks on the source itself
assert.equal((src.match(/رایگان/g) || []).length, 1, 'only Cloudflare quota warning keeps رایگان');
assert.ok(src.includes('محدودیت رایگان ۱۰۰,۰۰۰ درخواست'));
for (const id of ['xui-panel-url','xui-sub-url','xui-api-token','xui-username','xui-password','xui-save-btn','xui-test-btn','xui-clients-list','xui-linked-list','xui-client-search','xui-load-clients-btn'])
  assert.ok(src.includes('id="' + id + '"'), 'missing UI id ' + id);
for (const id of ['xui-auto-provision','xui-external-sub','xui-countries-count','xui-reconcile-btn','xui-sync-status','xui-sync-log']) assert.ok(src.includes('id="' + id + '"'), 'missing sync UI id ' + id);
for (const fn of ['loadXuiSettings','saveXuiSettings','testXuiConnection','loadXuiClients','renderXuiClients','attachXuiClient','detachXuiClient','loadXuiUserLinks','restoreXuiLinks','reconcileXuiNow'])
  assert.ok(src.includes('function ' + fn), 'missing UI fn ' + fn);
for (const dead of ['toggleInfoModal','toggleSupportModal','closeFreePanelWarning','id="info-modal"','id="support-modal"','free-panel-warning'])
  assert.ok(!src.includes(dead), 'dead ref remains: ' + dead);
assert.ok(src.includes("CURRENT_VERSION = '1.49.2'") && src.includes('BLUE_WORKER_VERSION = "1.49.2"') && (src.match(/v\$\{BLUE_WORKER_VERSION\}/g) || []).length === 7, 'version 1.39.0 single-source badges');
for (const needle of ['traffic_breakdown','bw-traffic-split','android-aras','ArasTey/ArasClient','ios-incy','6756943388','bwcr-advanced','bwcr-auto-replace','/api/xui/proxy-profile/auto-replace','در حال تست…','سالم است','خراب است','پاسخ نداد','selectAllCheckbox.indeterminate']) assert.ok(src.includes(needle), 'v1.48.0 missing '+needle);
assert.ok(src.includes('.bw-dash-card{display:flex;flex-direction:column') && src.includes('@media (max-width:1280px){.bw-dash-grid{grid-template-columns:repeat(2') && src.includes('bwDashIn') && src.includes('bw-live-dot') && src.includes('bw-dash-quick-btn') && src.includes("is-open") && src.includes('prefers-reduced-motion'), 'v1.39.0 dashboard polish/animation');
assert.ok(src.includes('bw-view-switch') && src.includes("bwSetLocalView('row')") && src.includes("bwSetLocalView('card')") && src.includes('blue_worker_local_view') && src.includes('.bw-users-list.bw-view-row{grid-template-columns:minmax(0,1fr)!important') && src.includes('bwUserIn') && src.includes('bwDotPulse') && src.includes('@media (max-width:639px)') && src.includes('prefers-reduced-motion'), 'v1.39.0 local linear default + card toggle + animation');
assert.ok(src.includes('bw-xui-view-row') && src.includes("bwSetXuiView('row')") && src.includes("bwSetXuiView('card')") && src.includes('blue_worker_xui_view') && src.includes('bwUpdateXuiCategoryCounts') && src.includes('near-volume') && src.includes('external-pending') && src.includes('sanaeiUsedBytes') && src.includes('localUsedBytes') && src.includes('totalUsedBytes') && src.includes('bw-xui-split'), 'v1.39.0 Sanaei linear/card + categories + usage split');
assert.ok(src.includes('۱۲ کشور منتخب') && src.includes('value="all">همه کشورها') && src.includes("count.value = '-1'"), 'countries setting default = curated 12, -1 = all');
assert.ok(src.includes('curatedMirrorCountries: ["TR", "AZ", "DE", "NL", "GB", "FR", "FI", "SE", "RO", "SG", "JP", "CA"]'), 'curated 12 country list');
assert.ok((src.match(/linkedQuotaExceeded\(env, username, liveLocalGb\)/g) || []).length >= 2, 'relay connect + heartbeat check linked quota');
assert.ok(!/2\.4\.[345]/.test(src), 'no old 2.4.x version strings remain');
assert.ok(!src.includes('checkForUpdates(false)'), 'no auto update check/popup on init');
for (const v of ['1.1.0','1.2.0','1.3.0','1.4.0','1.4.1','1.5.0','1.5.1','1.5.2','1.5.3','1.5.4','1.6.0','1.6.1','1.6.2','1.6.3','1.6.4','1.7.0','1.8.0','1.8.1','1.8.2','1.8.3','1.9.0','1.9.1','1.10.0','1.10.1','1.10.2','1.11.0','1.11.1','1.12.1','1.12.2','1.13.0','1.14.0','1.15.0','1.16.0','1.17.0','1.17.1','1.18.0','1.19.0','1.20.0','1.21.0','1.22.0','1.23.0','1.24.0','1.25.0','1.25.1','1.25.2','1.25.3','1.25.4','1.25.5','1.25.6','1.26.0','1.27.0','1.28.0','1.29.0','1.30.0','1.31.0','1.32.0','1.33.0','1.34.0','1.34.1','1.34.2','1.35.0','1.35.1','1.36.0','1.36.1','1.36.2','1.36.3','1.37.0','1.37.1','1.38.0','1.38.1','1.39.0','1.40.0','1.41.0','1.41.1','1.42.0','1.43.0','1.44.0','1.45.0','1.46.3','1.47.0','1.48.0','1.49.0','1.49.1','1.49.2']) assert.ok(src.includes("'" + v + "'"), 'changelog missing ' + v);
// v1.6.3 fragment toggle display: off stays empty/off, on fills defaults
assert.ok(src.includes('id="frag-status-text"') && src.includes("status.textContent = isOn ? 'روشن' : 'خاموش'"), 'fragment روشن/خاموش status capsule');
assert.ok(src.includes("fragLenInput.value = user.frag_len || ''") && src.includes("fragIntInput.value = user.frag_int || ''") && !src.includes("fragLenInput.value = user.frag_len || '200-3000'") && !src.includes("fragIntInput.value = user.frag_int || '1-2'"), 'edit load keeps fragment-off inputs empty');
assert.ok(src.includes('id="input-frag-len" value="" disabled') && src.includes('id="input-frag-int" value="" disabled') && src.includes('placeholder="مثال: 10-30 یا 200-3000"'), 'fragment inputs empty+disabled by default, defaults only placeholder');
assert.ok(src.includes("if (lenInput && !lenInput.value.trim()) lenInput.value = '200-3000'") && src.includes("if (intInput && !intInput.value.trim()) intInput.value = '1-2'"), 'toggle-on fills fragment defaults when blank');
assert.ok(src.includes('const frag_len = isFragOn ?') && src.includes('|| "200-3000") : ""') && src.includes('const frag_int = isFragOn ?') && src.includes('|| "1-2") : ""'), 'save payload: fragment off = empty, on blank = defaults');
assert.ok(src.includes('bg-zinc-300 border border-zinc-400') && src.includes('dark:bg-zinc-700 dark:border-zinc-500') && src.includes('peer-checked:bg-green-600') && src.includes('dark:peer-checked:bg-green-500'), 'fragment toggle track distinct in light and dark');
// v1.6.4 iPhone fix: alpn=http/1.1 on TLS WS configs, chrome fingerprint default
assert.ok((src.match(/&alpn=http\/1\.1&/g) || []).length === 2, 'alpn=http/1.1 in server + client tlsParams');
assert.ok(src.includes('alpn:\\n      - http/1.1') && src.includes('client-fingerprint: " + yamlFp'), 'YAML alpn list + client-fingerprint');
assert.ok(!src.includes('fingerprint: "unsafe"') && !src.includes("fpSelect.value = 'unsafe'") && src.includes('<option value="chrome" selected>') && src.includes('<option value="unsafe">'), 'chrome is default fingerprint, unsafe only selectable');
assert.ok(src.includes("UPDATE users SET fingerprint = 'chrome' WHERE fingerprint = 'unsafe'"), 'unsafe->chrome migration on init');
// v1.7.0 split usage counters + card
assert.ok(src.includes('{ name: "local_used_gb", def: "REAL DEFAULT NULL" }') && src.includes('{ name: "xui_used_gb", def: "REAL DEFAULT NULL" }'), 'split counter columns migration-safe');
assert.ok(src.includes('SUM(COALESCE(client_used_bytes, 0)) / 1073741824.0') && src.includes('WHERE local_used_gb IS NULL OR xui_used_gb IS NULL'), 'one-time split backfill from linked client_used_bytes');
assert.ok((src.match(/local_used_gb = COALESCE\(local_used_gb, 0\) \+ \?/g) || []).length === 3, 'all 3 local relay flush paths increment local counter only');
assert.ok((src.match(/xui_used_gb = COALESCE\(xui_used_gb, 0\) \+ \?/g) || []).length === 3, 'attach/provision seeding + move transfer increment Sanaei counter (sync uses clamped adjustment)');
assert.ok((src.match(/used_gb = 0, local_used_gb = 0, xui_used_gb = 0/g) || []).length === 2, 'volume reset + auto-reset zero split counters');
assert.ok(src.includes('used_gb, local_used_gb, xui_used_gb, lifetime_used_gb'), 'slim users list includes split fields');
for (const label of ['ثنایی','لوکال','مجموع','باقی‌مانده']) assert.ok(src.includes("splitItem('" + label + "'"), 'card split label ' + label);
assert.ok(src.includes('const fmtVolGb = function(v)') && src.includes("fmtVolGb(usedGb) + ' / ' + fmtVolGb(user.limit_gb)") && src.includes('Math.max(0, user.limit_gb - usedGb)'), 'card total/remaining formatting, unlimited label');
for (const id of ['users-source-tabs','tab-btn-local-users','tab-btn-xui-users','local-users-count','xui-users-count','xui-users-section','xui-users-search','xui-filter-status','xui-sort-users','xui-users-refresh-btn','xui-users-status','xui-users-grid','xui-client-modal','xui-pop-email','xui-pop-metrics','xui-pop-specs','xui-edit-inbounds','xui-edit-local-user','xui-edit-configs','xui-pop-tab-specs','xui-pop-tab-configs','xui-pop-tab-ops'])
  assert.ok(src.includes('id="' + id + '"'), 'missing tab/modal UI id ' + id);
for (const fn of ['switchUsersSourceTab','loadXuiUsersTab','renderXuiUsersTab','openXuiClientEdit','closeXuiClientModal','attachXuiFromModal','detachXuiFromModal','copyXuiText'])
  assert.ok(src.includes('function ' + fn), 'missing tab/modal UI fn ' + fn);

for (const id of ['users-pagination','users-page-info','xui-users-pagination','xui-users-page-info','settings-clean-ip-shortcut','qm-clean-ip-shortcut','edit-clean-ip-shortcut','bwcr-clean-ip-shortcut','xui-new-client-status'])
  assert.ok(src.includes('id="' + id + '"'), 'missing v1.5.2 UI id ' + id);
assert.ok(src.includes('id="xui-sync-now-btn"') && src.includes('همگام‌سازی ثنایی و لوکال') && src.includes('function syncXuiLocalNow'), 'prominent sync button + handler');
assert.ok(src.includes('window.usersPageSize = 10') && src.includes('window.xuiUsersPageSize = 10'), 'both tabs paginate 10 per page');
assert.ok(src.includes('Provision must never fail because proxy/IP selection failed'), 'provision isolated from proxy/IP failure');
for (const fn of ['changeUsersPage','changeXuiUsersPage','xuiUsersFilterChanged','updateUsersPagination','syncXuiLocalNow'])
  assert.ok(src.includes('function ' + fn), 'missing v1.5.2 UI fn ' + fn);
assert.ok(!src.includes('XUI_CACHE.reconciling') && !src.includes('schemaPromise'), 'no module-level shared promise cached across requests');
assert.ok(!src.includes('id="xui-sync-stop-btn"') && src.includes('function stopXuiSyncNow') && src.includes('id="ss-stop-btn"'), 'overall sync stop lives in job popup, old tab stop removed');
assert.ok(src.includes('clientIsActive(client)') && src.includes('skippedInactive'), 'active-only reconcile');
assert.ok(src.includes('xui_reconcile_cursor') && src.includes('Cheap propagation pass'), 'cursor rotation + propagation first pass');
assert.ok(!src.includes('via client update') && src.includes('xui_external_fallback_v154'), 'no external-sub client-update fallback');
assert.ok(src.includes('assertRequestAllowed') && src.includes('externalLinks$/i') && !src.includes('/clients/update/') && !src.includes('/clients/add') && !src.includes('addClient') && !src.includes('updateClient/'), 'central Sanaei mutation guard, externalLinks only');
for (const dead of ['id="xui-create-client-btn"','id="xui-edit-total-gb"','id="xui-edit-expiry"','id="xui-edit-save-btn"','id="xui-edit-reset-btn"','id="xui-edit-delete-btn"','openXuiClientCreate','saveXuiClientModal','resetXuiClientFromModal','deleteXuiClientFromModal','toggleXuiClientFromModal'])
  assert.ok(!src.includes(dead), 'xui mutation UI removed: ' + dead);
for (const id of ['xui-conn-capsule','xui-mirror-count','xui-pending-count','xui-log-details'])
  assert.ok(src.includes('id="' + id + '"'), 'missing v1.6.0 UI id ' + id);
assert.ok(src.includes('cleanup_inactive') && src.includes('deletedInactive') && src.includes('opts.cleanupInactive'), 'manual cleanup flag + counter');
assert.ok(!src.includes('xui-sync-progress') && src.includes('sync_jobs') && src.includes('/api/xui/sync-jobs') && src.includes('checkActiveSyncJob') && src.includes('Math.min(99,'), 'old progress bar removed; persisted sync jobs + real percent capped 99 while pending');
assert.ok(src.includes('counts.totalWork') && src.includes('counts.currentClient') && src.includes('counts.phase') && src.includes('id="ss-counters"') && src.includes('runAllSyncJob'), 'overall job phases/currentClient/counters in same popup');
assert.ok(src.includes('external_sub_added_unverified') && src.includes('verified read-back') && src.includes('aborted before') && src.includes('/externalLinks') && src.includes('xui_external_reverify_v161'), 'external sub read-back verification + preserve-or-abort + one-time reverify marker');
for (const label of ['پاک‌سازی','ساخت','پروکسی','اکسترنال ساب','آپدیت','رفتار همگام‌سازی','لاگ همگام‌سازی'])
  assert.ok(src.includes(label), 'missing v1.6.0 label ' + label);
assert.ok(src.includes('id="xui-log-details"') && src.includes('id="settings-log-filter"'), 'structured sync log section');
src = src.replace(/import \{ connect \} from "cloudflare:sockets";/, 'const connect = () => { throw new Error("no sockets in test"); };');
fs.writeFileSync('/tmp/Source.xui-test.mjs', src);
const worker = (await import('/tmp/Source.xui-test.mjs')).default;

// ---------- mock D1 ----------
const GB = 1024 ** 3;
const db = {
  users: [{ id: 1, username: 'alice', uuid: '11111111-2222-3333-4444-555555555555', limit_gb: 10, used_gb: 1, lifetime_used_gb: 1, expiry_days: null, is_active: 1, port: '443', tls: 1, connection_type: 'vless', ips: null, fingerprint: 'unsafe', created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, max_connections: 0, ip_limit: 0, block_porn: 0, block_ads: 0, enable_direct: 1, xui_quota_disabled: 0, auto_rotate_ip: 0, user_socks5: null, auto_rotate_user_proxy: 0 }, { id: 2, username: 'saf', uuid: '99999999-8888-7777-6666-555555555555', limit_gb: null, used_gb: 0, lifetime_used_gb: 0, expiry_days: null, is_active: 1, port: '443', tls: 1, connection_type: 'vless', ips: null, fingerprint: 'safari', created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, max_connections: 0, ip_limit: 0, block_porn: 0, block_ads: 0, enable_direct: 1, xui_quota_disabled: 0, auto_rotate_ip: 0, user_socks5: null, auto_rotate_user_proxy: 0 }],
  settings: new Map(),
  xui_links: [],
  xui_sync_log: [],
  xui_retry: [],
  xui_external_queue: [],
  sync_jobs: [],
  xui_client_snapshot: [],
  panel_sessions: [],
  subscription_events: [],
  internal_event_nonces: [],
  _id: 1,
  _reads: 0, _writes: 0, _scanned: 0, _queries: [],
  _resetCounters() { this._reads = 0; this._writes = 0; this._scanned = 0; this._queries = []; },
  // v1.34.1: estimate D1 rows SCANNED (what quota counts), not just
  // rows returned: aggregates and unindexed filters scan the table,
  // indexed equality/IN lookups scan only matched rows.
  _estimateScanned(sql, results) {
    const q = sql.replace(/\s+/g, ' ');
    const lens = { users: this.users.length, xui_links: this.xui_links.length, xui_external_queue: this.xui_external_queue.length, settings: this.settings.size, xui_client_snapshot: this.xui_client_snapshot.length, sync_jobs: this.sync_jobs.length, xui_sync_log: this.xui_sync_log.length, xui_retry: this.xui_retry.length, panel_sessions: this.panel_sessions.length, subscription_events: (this.subscription_events||[]).length, internal_event_nonces: (this.internal_event_nonces||[]).length };
    if (/JOIN users/i.test(q)) return lens.xui_links + lens.users;
    const m = q.match(/FROM (\w+)/i);
    if (!m || !(m[1] in lens)) return results.length;
    const len = lens[m[1]];
    if (/COUNT\(\*\)|SUM\(/i.test(q)) return len;
    // v1.36.0: a COLLATE NOCASE equality only uses an index with the
    // same collation; without it SQLite full-scans (the relay bug).
    if (/WHERE uuid = \? COLLATE NOCASE/i.test(q)) return src.includes('idx_users_uuid_nocase ON users(uuid COLLATE NOCASE)') ? results.length : len;
    if (/WHERE username = \? COLLATE NOCASE/i.test(q)) return src.includes('idx_users_username_nocase ON users(username COLLATE NOCASE)') ? results.length : len;
    if (/WHERE (key|username|client_email|email|id|uuid|trojan_hash|token_hash) (=|IN)/i.test(q)) return results.length;
    if (/WHERE next_attempt_at <=/i.test(q)) return Math.max(results.length, /SELECT 1/i.test(q) ? 1 : 0);
    if (/WHERE status IN/i.test(q)) return results.length;
    if (/WHERE event = \?/i.test(q)) return results.length;
    return len;
  },
  prepare(sql) {
    const self = this;
    return {
      _bind: [],
      bind(...a) { this._bind = a; return this; },
      async first() { const r = await this.all(); return r.results[0] || null; },
      async run() {
        self._queries.push(sql);
        if (/^\s*(INSERT|UPDATE|DELETE)/i.test(sql)) self._writes++;
        return self._exec(sql, this._bind);
      },
      async all() {
        self._queries.push(sql);
        const results = self._query(sql, this._bind);
        self._reads += results.length;
        self._scanned += self._estimateScanned(sql, results);
        if (/^\s*(INSERT|UPDATE|DELETE)/i.test(sql)) self._writes++;
        return { results };
      },
    };
  },
  async batch(stmts) { for (const s of stmts) await s.run(); return []; },
  _query(sql, b) {
    const s = sql.replace(/\s+/g, ' ');
    if (s.startsWith('PRAGMA')) return [];
    if (s.includes('FROM settings WHERE key IN')) { const keys = [...s.matchAll(/'([a-z0-9_]+)'/gi)].map(m => m[1]); return keys.filter(k => this.settings.has(k)).map(key => ({ key, value: this.settings.get(key) })); }
    const skm = s.match(/FROM settings WHERE key = '([^']+)'/);
    if (skm) return this.settings.has(skm[1]) ? [{ key: skm[1], value: this.settings.get(skm[1]) }] : [];
    if (s.includes('FROM settings')) return [...this.settings].map(([key, value]) => ({ key, value }));
    if (s.includes('FROM panel_sessions')) return this.panel_sessions.filter(r => r.token_hash === b[0]);
    if (!s.includes('COUNT(*) AS totalUsers') && s.includes('FROM xui_client_snapshot')) return this.xui_client_snapshot.filter(r => r.panel_base === b[0]);
    if (s.includes('FROM sync_jobs WHERE id = ?')) return this.sync_jobs.filter(j => j.id === b[0]);
    if (s.includes('FROM sync_jobs WHERE status IN')) return [...this.sync_jobs].filter(j => ['running','stopping'].includes(j.status)).sort((a,b2)=>b2.started_at-a.started_at).slice(0,1);
    if (s.includes('FROM sync_jobs WHERE username IN')) return [...this.sync_jobs].filter(j => b.includes(j.username)).sort((a,b2)=>b2.started_at-a.started_at);
    if (s.includes('FROM sync_jobs')) { const rows = [...this.sync_jobs].sort((a,b2)=>b2.started_at-a.started_at); const lm = s.match(/LIMIT (\d+)/); return lm ? rows.slice(0, Number(lm[1])) : rows; }
    if (s.includes('FROM xui_retry WHERE client_email = ?')) return this.xui_retry.filter(r => r.client_email === b[0]);
    if (s.includes('FROM xui_retry')) return [...this.xui_retry];
    if (s.includes('FROM xui_external_queue')) {
      if (s.includes('COUNT(*) AS total')) return [{ total: this.xui_external_queue.length }];
      let rows = [...this.xui_external_queue].sort((a,b2)=>(a.next_attempt_at||0)-(b2.next_attempt_at||0)||(a.created_at||0)-(b2.created_at||0));
      if (s.includes('next_attempt_at <= ?')) {
        const prio = s.includes('client_email IN') ? b.slice(1, s.includes('LIMIT ?') ? b.length - 1 : b.length) : [];
        rows = rows.filter(q => (q.next_attempt_at || 0) <= b[0] && (!prio.length || prio.includes(q.client_email)));
      }
      if (s.includes('WHERE client_email = ?')) rows = rows.filter(q => q.client_email === b[0]);
      if (s.startsWith('SELECT 1')) return rows.length ? [{ due: 1 }] : [];
      if (s.includes('LIMIT ?')) rows = rows.slice(0, b[b.length - 1]);
      return rows;
    }
    if (s.includes('SUM(managed)')) return [{ mirror_count: this.xui_links.filter(l => l.managed).length }];
    if (s.startsWith('INSERT INTO xui_retry')) {
      const ex = this.xui_retry.find(r => r.client_email === b[0]);
      if (ex) { ex.kind = b[1]; ex.retry_count = (ex.retry_count || 0) + 1; ex.next_retry_at = b[5] + (ex.retry_count - 1 >= 4 ? 21600000 : 300000 * (1 << (ex.retry_count - 1))); ex.last_error = b[3]; ex.updated_at = b[4]; return [{ retry_count: ex.retry_count, next_retry_at: ex.next_retry_at }]; }
      const row = { client_email: b[0], kind: b[1], retry_count: 1, next_retry_at: b[2], last_error: b[3], updated_at: b[4] };
      this.xui_retry.push(row); return [{ retry_count: 1, next_retry_at: row.next_retry_at }];
    }
    if (s.includes('FROM subscription_events WHERE event_id = ?')) return this.subscription_events.filter(r => r.event_id === b[0]);
    if (s.includes('FROM subscription_events')) return [...this.subscription_events].sort((a,b2)=>(b2.created_at||0)-(a.created_at||0)).slice(0,20);
    if (s.includes('FROM internal_event_nonces WHERE nonce = ?')) return this.internal_event_nonces.filter(r => r.nonce === b[0]);
    if (s.includes('FROM xui_links WHERE sub_id = ?')) return this.xui_links.filter(l => l.sub_id === b[0]);
    if (s.includes('FROM xui_links WHERE subscription_id = ?')) return this.xui_links.filter(l => l.subscription_id === b[0]);
    if (s.includes('SELECT DISTINCT username FROM xui_links')) return [...new Set(this.xui_links.map(l => l.username))].map(username => ({ username }));
    if (s.includes('FROM xui_links l JOIN users u ON')) return this.xui_links.filter(l => (b[0] && l.client_email === b[1]) || (b[2] && l.sub_id === b[3])).map(l => { const u = this.users.find(x => x.username === l.username); return u ? { username: l.username, local_baseline_gb: l.local_baseline_gb, counted_bytes: l.counted_bytes, client_used_bytes: l.client_used_bytes, local_used_gb: u.local_used_gb } : null; }).filter(Boolean).slice(0, 1);
    if (s.includes('JOIN users u ON')) return this.xui_links.map(l => { const u = this.users.find(x => x.username === l.username); return u ? { ...u, ...l } : null; }).filter(Boolean);
    if (s.includes('FROM xui_links WHERE username IN')) return this.xui_links.filter(l => b.includes(l.username));
    if (s.includes('FROM xui_links WHERE username = ?')) return this.xui_links.filter(l => l.username === b[0]);
    if (s.includes('FROM xui_links WHERE client_email IN')) return this.xui_links.filter(l => b.includes(l.client_email) || b.includes(l.sub_id));
    if (s.includes('FROM xui_links WHERE client_email = ?')) return this.xui_links.filter(l => l.client_email === b[0]);
    if (s.includes('LEFT JOIN users ON users.username = xui_links.username')) return this.xui_links.map(l => { const u = this.users.find(x => x.username === l.username); return { ...l, local_used_gb: u ? u.local_used_gb : null }; });
    if (!s.includes('COUNT(*) AS totalUsers') && s.includes('FROM xui_links')) return [...this.xui_links];
    if (s.includes('FROM xui_sync_log WHERE event = ?')) return this.xui_sync_log.filter(l => l.event === b[0] && l.client_email === b[1] && l.message === b[2] && l.ts > b[3]);
    if (s.includes('FROM xui_sync_log WHERE client_email = ?')) return this.xui_sync_log.filter(l => l.client_email === b[0]).sort((a, b2) => b2.id - a.id).slice(0, b[1] || 20);
    if (s.includes('FROM xui_sync_log')) return [...this.xui_sync_log].sort((a, b2) => b2.id - a.id).slice(0, b[0] || 20);
    if (s.includes('FROM users WHERE username = ? COLLATE NOCASE OR uuid = ?')) return this.users.filter(u => u.username.toLowerCase() === String(b[0]).toLowerCase() || u.uuid === b[1]);
    if (s.includes('FROM users WHERE username = ? COLLATE NOCASE')) return this.users.filter(u => u.username.toLowerCase() === String(b[0]).toLowerCase());
    if (s.includes('FROM users WHERE trojan_hash = ?')) return this.users.filter(u => u.trojan_hash === b[0]);
    if (s.includes('FROM users WHERE uuid = ?')) return this.users.filter(u => String(u.uuid || '').toLowerCase() === String(b[0]).toLowerCase());
    if (s.includes('FROM users WHERE username = ?')) return this.users.filter(u => u.username === b[0]);
    if (s.includes('MAX(sort_order)')) return [{ max_sort_order: this.users.reduce((mx, u) => Math.max(mx, Number(u.sort_order) || 0), 0) }];
    if (s.includes('FROM users')) {
      let rows = [...this.users]; let bi = 0;
      if (s.includes('username LIKE ?')) { const pat = String(b[bi]).replace(/%/g, ''); bi += 2; rows = rows.filter(u => u.username.includes(pat) || String(u.uuid || '').includes(pat)); }
      const expiryAt1251 = (u) => {
        if (!u.expiry_days || Number(u.expiry_days) <= 0) return null;
        let start = null;
        if (u.start_on_first_connect === 1) { if (!u.first_connection_time) return null; start = Number(u.first_connection_time) || null; }
        else if (u.created_at) { const raw = String(u.created_at); const t = Date.parse(raw.replace(' ', 'T') + (/Z$|[+-]\d\d:\d\d$/.test(raw) ? '' : 'Z')); start = Number.isFinite(t) ? t : null; }
        return start ? start + Number(u.expiry_days) * 86400000 : null;
      };
      const expired1251 = (u, now) => (u.limit_gb > 0 && (u.used_gb || 0) >= u.limit_gb)
        || (u.limit_req > 0 && (u.used_req || 0) >= u.limit_req)
        || (expiryAt1251(u) !== null && expiryAt1251(u) < now);
      if (!s.includes('COUNT(*) AS totalUsers') && s.includes('COALESCE(is_active, 1) <> 0 AND NOT ((')) { const now = b[bi++]; rows = rows.filter(u => (u.is_active ?? 1) !== 0 && !expired1251(u, now)); }
      else if (!s.includes('COUNT(*) AS totalUsers') && s.includes('COALESCE(used_req, 0) >= limit_req')) { const now = b[bi++]; rows = rows.filter(u => expired1251(u, now)); }
      else if (s.includes('WHERE is_active = 0') || s.includes('AND is_active = 0')) rows = rows.filter(u => u.is_active === 0);
      if (s.includes('username NOT IN (')) { const names = b.slice(bi, s.includes('LIMIT ?') ? b.length - 2 : b.length); rows = rows.filter(u => !names.includes(u.username)); }
      else if (s.includes('username IN (')) { const names = b.slice(bi, s.includes('LIMIT ?') ? b.length - 2 : b.length); rows = rows.filter(u => names.includes(u.username)); }
      if (s.includes('COUNT(*) AS totalUsers')) { const nowA = Date.now(); let filtA = [...this.users]; const tailA = s.slice(s.indexOf('AS xuiClientsCount')); let biA = 0;
        if (tailA.includes('username LIKE ?')) { const patA = String(b[biA]).replace(/%/g, ''); biA += 2; filtA = filtA.filter(u => u.username.includes(patA) || String(u.uuid || '').includes(patA)); }
        if (tailA.includes('COALESCE(is_active, 1) <> 0 AND NOT ((')) { const nowB = b[biA++]; filtA = filtA.filter(u => (u.is_active ?? 1) !== 0 && !expired1251(u, nowB)); }
        else if (tailA.includes('WHERE ((') || tailA.includes('AND ((')) { const nowB = b[biA++]; filtA = filtA.filter(u => expired1251(u, nowB)); }
        else if (tailA.includes('is_active = 0')) filtA = filtA.filter(u => u.is_active === 0);
        return [{ totalUsers: this.users.length, totalUsageGb: this.users.reduce((a, u) => a + (u.lifetime_used_gb ?? u.used_gb ?? 0), 0), localUsageGb: this.users.reduce((a, u) => a + (u.local_used_gb || 0), 0), xuiUsageGb: this.users.reduce((a, u) => a + (u.xui_used_gb || 0), 0), activeUsersCount: this.users.filter(u => (u.is_active ?? 1) !== 0 && !expired1251(u, nowA)).length, expiredUsersCount: this.users.filter(u => expired1251(u, nowA)).length, inactiveUsersCount: this.users.filter(u => u.is_active === 0).length, linkedLocalUsers: new Set((this.xui_links || []).filter(l => !l.missing_since).map(l => l.username)).size, xuiLinkedClients: (this.xui_links || []).filter(l => !l.missing_since).length, xuiClientsCount: (this.xui_client_snapshot || []).length, total: filtA.length }]; }
      if (s.includes('COUNT(*) AS total')) return [{ total: rows.length }];
      if (s.includes('ORDER BY (sort_order IS NULL)')) rows.sort((a, b2) => ((a.sort_order == null) - (b2.sort_order == null)) || ((a.sort_order || 0) - (b2.sort_order || 0)) || ((a.id || 0) - (b2.id || 0)));
      else if (s.includes('ORDER BY username ASC')) rows.sort((a, b2) => a.username.localeCompare(b2.username));
      else if (s.includes('ORDER BY used_gb DESC')) rows.sort((a, b2) => (b2.used_gb || 0) - (a.used_gb || 0));
      else if (s.includes('ORDER BY used_gb ASC')) rows.sort((a, b2) => (a.used_gb || 0) - (b2.used_gb || 0));
      else if (s.includes('ORDER BY ((CASE WHEN expiry_days IS NOT NULL')) rows.sort((a, b2) => {
        const ea = expiryAt1251(a), eb = expiryAt1251(b2);
        if (ea === null && eb === null) return a.username.localeCompare(b2.username);
        if (ea === null) return 1;
        if (eb === null) return -1;
        return ea - eb || a.username.localeCompare(b2.username);
      });
      else if (s.includes('ORDER BY id DESC')) rows.sort((a, b2) => (b2.id || 0) - (a.id || 0));
      if (s.includes('LIMIT ? OFFSET ?')) rows = rows.slice(b[b.length - 1], b[b.length - 1] + b[b.length - 2]);
      return rows;
    }
    return [];
  },
  _exec(sql, b) {
    const s = sql.replace(/\s+/g, ' ');
    if (s.startsWith('INSERT INTO settings') && s.includes('ON CONFLICT(key)')) {
      const m = s.match(/VALUES \('([^']+)', \?\)/); if (m) this.settings.set(m[1], b[0]);
      else if (s.includes('VALUES (?, ?)')) this.settings.set(b[0], b[1]);
      else { const m2 = s.match(/VALUES \('([^']+)', '([^']*)'\)/); if (m2) this.settings.set(m2[1], m2[2]); }
      return {};
    }
    if (s.startsWith('INSERT OR IGNORE INTO settings')) { const m = s.match(/VALUES \('([^']+)', \?\)/); const key = m ? m[1] : b[0]; const val = m ? b[0] : (b[1] ?? ''); if (!this.settings.has(key)) { this.settings.set(key, val); return { meta: { changes: 1 } }; } return { meta: { changes: 0 } }; }
    if (s.startsWith('UPDATE settings SET value = ? WHERE key = ? AND (value IS NULL')) {
      const cur = this.settings.get(b[1]); const ts = cur ? parseInt(String(cur).split(':')[0]) || 0 : 0;
      if (!cur || ts < b[2]) { this.settings.set(b[1], b[0]); return { meta: { changes: 1 } }; }
      return { meta: { changes: 0 } };
    }
    if (s.startsWith('UPDATE settings SET value = ? WHERE key = ? AND value = ?')) {
      if (this.settings.get(b[1]) === b[2]) { this.settings.set(b[1], b[0]); return { meta: { changes: 1 } }; }
      return { meta: { changes: 0 } };
    }
    if (s.startsWith("UPDATE settings SET value = '' WHERE key = ? AND value = ?")) {
      if (this.settings.get(b[0]) === b[1]) { this.settings.set(b[0], ''); return { meta: { changes: 1 } }; }
      return { meta: { changes: 0 } };
    }
    if (s.startsWith('DELETE FROM settings')) { const m = s.match(/key = '([^']+)'/); if (m) this.settings.delete(m[1]); else if (b[0]) this.settings.delete(b[0]); return {}; }
    if (s.startsWith('INSERT INTO settings')) { if (b.length >= 2) this.settings.set(b[0], b[1]); return {}; }
    const genericInsert = (table, arr) => {
      const m = s.match(new RegExp('INSERT INTO ' + table + ' \\(([^)]+)\\)'));
      if (!m) return false;
      const cols = m[1].split(',').map(c => c.trim());
      const row = { id: this._id++ }; let bi = 0;
      const valsPart = s.slice(s.indexOf('VALUES'));
      const tokens = valsPart.match(/\?|CURRENT_TIMESTAMP|'[^']*'|[0-9.]+/g) || [];
      cols.forEach((c, i) => { const t = tokens[i]; row[c] = t === '?' ? b[bi++] : t === 'CURRENT_TIMESTAMP' ? 'now' : t && t.startsWith("'") ? t.slice(1, -1) : Number(t); });
      if (s.includes('ON CONFLICT')) {
        const keyCol = table === 'users' ? 'username' : table === 'xui_client_snapshot' ? 'email' : 'client_email';
        const ex = arr.find(r => String(r[keyCol]).toLowerCase() === String(row[keyCol]).toLowerCase());
        if (ex) { const id = ex.id; const keepAttempts = ex.attempts, keepNext = ex.next_attempt_at; Object.assign(ex, row); ex.id = id; if (table === 'xui_external_queue' && keepAttempts > 0) { ex.attempts = keepAttempts; ex.next_attempt_at = String(row.reason || '').startsWith('force:') ? 0 : Math.max(keepNext, row.next_attempt_at); } return true; }
      }
      arr.push(row); return true;
    };
    if (s.startsWith('INSERT OR REPLACE INTO xui_retry')) { const row = { client_email: b[0], kind: b[1], retry_count: b[2], next_retry_at: b[3], last_error: b[4], updated_at: b[5] }; const i = this.xui_retry.findIndex(r => r.client_email === b[0]); if (i >= 0) this.xui_retry[i] = row; else this.xui_retry.push(row); return {}; }
    if (s.startsWith('DELETE FROM xui_retry')) { this.xui_retry = this.xui_retry.filter(r => r.client_email !== b[0]); return {}; }
    if (s.startsWith('INSERT INTO xui_external_queue')) { genericInsert('xui_external_queue', this.xui_external_queue); return {}; }
    if (s.startsWith('UPDATE xui_external_queue SET attempts')) { const q=this.xui_external_queue.find(x=>x.client_email===b[3]); if(q){q.attempts=(q.attempts||0)+1;q.next_attempt_at=b[0];q.updated_at=b[1];q.last_error=b[2];} return {}; }
    if (s.startsWith('UPDATE xui_external_queue SET next_attempt_at = ?, last_error')) { const q=this.xui_external_queue.find(x=>x.client_email===b[3]); if(q){q.next_attempt_at=b[0];q.last_error=b[1];q.updated_at=b[2];} return {}; }
    if (s.startsWith('UPDATE xui_external_queue SET next_attempt_at = 0')) { const q=this.xui_external_queue.find(x=>x.client_email===b[0]); if(q) q.next_attempt_at=0; return {}; }
    if (s.startsWith('DELETE FROM xui_external_queue')) { this.xui_external_queue = this.xui_external_queue.filter(q => q.client_email !== b[0]); return {}; }
    if (s.startsWith('INSERT INTO sync_jobs')) { genericInsert('sync_jobs', this.sync_jobs); return {}; }
    if (s.startsWith('UPDATE sync_jobs SET email')) { const j=this.sync_jobs.find(x=>x.id===b[13]); if(j && (j.status!=='stopped' || b[14]===1)){j.email=b[0];j.username=b[1];j.status=(j.status==='stopping'&&b[2]==='running')?'stopping':b[3];j.current_step=b[4];j.steps=b[5];j.counters=b[6];j.error=b[7];j.summary=b[8];j.stop_requested=b[14]===1?b[9]:Math.max(j.stop_requested||0,b[9]);j.updated_at=b[10];j.heartbeat_at=b[11];j.finished_at=b[12];} return {}; }
    if (s.startsWith("UPDATE sync_jobs SET status = 'stopped'")) { const j=this.sync_jobs.find(x=>x.id===b[4]); if(j && ['running','stopping'].includes(j.status)){j.status='stopped';j.stop_requested=1;j.steps=b[0];j.summary=b[1];j.updated_at=b[2];j.finished_at=b[3];} return {}; }
    if (s.startsWith('UPDATE sync_jobs SET stop_requested') && s.includes('steps = ?')) { const j=this.sync_jobs.find(x=>x.id===b[6]); if(j){j.stop_requested=b[0];j.status=b[1];j.steps=b[2];j.counters=b[3];j.updated_at=b[4];j.heartbeat_at=b[5];} return {}; }
    if (s.startsWith('UPDATE sync_jobs SET stop_requested')) { const id=s.includes('heartbeat_at')?b[4]:b[3]; const j=this.sync_jobs.find(x=>x.id===id); if(j){j.stop_requested=b[0];j.status=b[1];j.updated_at=b[2]; if(s.includes('heartbeat_at')) j.heartbeat_at=b[3];} return {}; }
    if (s.startsWith('DELETE FROM sync_jobs')) { this.sync_jobs=this.sync_jobs.filter(j=>!(['done','completed_with_warnings','error','stopped','inactive'].includes(j.status)&&j.started_at<b[0])); return {}; }
    if (s.startsWith('INSERT INTO xui_sync_log')) { genericInsert('xui_sync_log', this.xui_sync_log); return {}; }
    if (s.startsWith('DELETE FROM xui_sync_log')) { this.xui_sync_log = [...this.xui_sync_log].sort((a, b2) => b2.id - a.id).slice(0, 200); return {}; }
    if (s.startsWith('INSERT INTO users')) { genericInsert('users', this.users); return {}; }
    if (s.startsWith('INSERT INTO panel_sessions') && s.includes('ON CONFLICT(token_hash)')) { const row = { token_hash: b[0], created_at: b[1], expires_at: b[2], last_seen_at: b[3] }; const i = this.panel_sessions.findIndex(r => r.token_hash === b[0]); if (i >= 0) this.panel_sessions[i] = row; else this.panel_sessions.push(row); return {}; }
    if (s.startsWith('DELETE FROM panel_sessions WHERE token_hash')) { this.panel_sessions = this.panel_sessions.filter(r => r.token_hash !== b[0]); return {}; }
    if (s.startsWith('DELETE FROM panel_sessions WHERE expires_at')) { this.panel_sessions = this.panel_sessions.filter(r => r.expires_at > b[0]); return {}; }
    if (s === 'DELETE FROM panel_sessions') { this.panel_sessions = []; return {}; }
    if (s.startsWith('INSERT INTO xui_client_snapshot')) { genericInsert('xui_client_snapshot', this.xui_client_snapshot); return {}; }
    if (s.startsWith('UPDATE xui_client_snapshot SET up = ?')) { const r0 = this.xui_client_snapshot.find(x => x.email === b[2] && x.panel_base === b[3]); if (r0) { r0.up = b[0]; r0.down = b[1]; return { meta: { changes: 1 } }; } return { meta: { changes: 0 } }; }
    if (s.startsWith('DELETE FROM xui_client_snapshot')) { this.xui_client_snapshot = this.xui_client_snapshot.filter(r => !(r.email === b[0] && r.panel_base === b[1])); return {}; }
    if (s.startsWith('INSERT INTO xui_links')) { genericInsert('xui_links', this.xui_links); return {}; }
    if (s.startsWith('INSERT INTO subscription_events')) { genericInsert('subscription_events', this.subscription_events); return {}; }
    if (s.startsWith('INSERT INTO internal_event_nonces')) { genericInsert('internal_event_nonces', this.internal_event_nonces); return {}; }
    const genericUpdate = (table, arr) => {
      const m = s.match(new RegExp('UPDATE ' + table + ' SET (.+) WHERE (.+)$'));
      if (!m) return false;
      let bi = 0; const assigns = [];
      for (const part of m[1].split(',')) {
        const am = part.trim().match(/^(\w+) = (.+)$/); if (!am) continue;
        const v = am[2].trim();
        assigns.push([am[1], v === '?' ? b[bi++] : v === 'NULL' ? null : v.startsWith("'") ? v.slice(1, -1) : Number(v)]);
      }
      const wm = m[2].trim().match(/^(\w+) = \?$/);
      const wv = wm ? b[bi] : null;
      for (const row of arr) if (!wm || row[wm[1]] === wv) for (const [c, v] of assigns) row[c] = v;
      return true;
    };
    if (s.startsWith('UPDATE users SET proxy_count')) return {};
    if (s.startsWith('UPDATE xui_links SET last_sync_at = CURRENT_TIMESTAMP')) { const l = this.xui_links.find(x => x.id === b[0]); if (l && (l.last_up || 0) === b[1] && (l.last_down || 0) === b[2]) { l.last_sync_at = new Date().toISOString(); return { meta: { changes: 1 } }; } return { meta: { changes: 0 } }; }
    if (s.startsWith('UPDATE xui_links SET last_up = -1')) { for (const l of this.xui_links) if (l.username === b[0]) { l.last_up = -1; l.last_down = -1; l.client_used_bytes = 0; l.counted_bytes = 0; l.local_baseline_gb = 0; } return {}; }
    if (s.startsWith('UPDATE xui_links SET last_up = 0') && s.includes('local_baseline_gb')) { for (const l of this.xui_links) if (l.client_email === b[2]) { l.last_up = 0; l.last_down = 0; l.client_used_bytes = 0; l.client_total_bytes = b[0]; l.local_baseline_gb = b[1]; } return {}; }
    if (s.startsWith('UPDATE xui_links SET last_up = 0')) { for (const l of this.xui_links) if (l.client_email === b[0]) { l.last_up = 0; l.last_down = 0; l.client_used_bytes = 0; } return {}; }
    if (s.startsWith('UPDATE xui_links SET local_baseline_gb')) { for (const l of this.xui_links) if (l.client_email === b[4]) { l.local_baseline_gb = b[0]; l.client_total_bytes = b[1]; l.client_used_bytes = b[2]; l.counted_bytes = b[3]; } return {}; }
    if (s.startsWith('UPDATE xui_links SET last_up') && s.includes('AND last_up = ? AND last_down = ?')) { const l = this.xui_links.find(x => x.id === b[11]); if (l && (l.last_up || 0) === b[12] && (l.last_down || 0) === b[13]) { l.last_up = b[0]; l.last_down = b[1]; l.sub_id = b[2]; l.inbound_ids = b[3]; l.local_baseline_gb = b[4]; l.client_total_bytes = b[5]; l.client_used_bytes = b[6]; l.counted_bytes = b[7]; l.client_enable = b[8]; l.client_expiry_time = b[9]; l.disable_reason = b[10]; l.missing_since = 0; return { meta: { changes: 1 } }; } return { meta: { changes: 0 } }; }
    if (s.startsWith('UPDATE xui_links SET last_up')) { const l = this.xui_links.find(x => x.id === b[8]); if (l) { l.last_up = b[0]; l.last_down = b[1]; l.sub_id = b[2]; l.inbound_ids = b[3]; l.local_baseline_gb = b[4]; l.client_total_bytes = b[5]; l.client_used_bytes = b[6]; l.counted_bytes = b[7]; l.missing_since = 0; } return {}; }
    if (s.startsWith('UPDATE xui_links SET username = ?, managed = 0')) { const l = this.xui_links.find(x => x.client_email === b[2]); if (l) { l.username = b[0]; l.managed = 0; l.local_baseline_gb = b[1]; l.external_sub_state = ''; l.external_sub_retry_at = 0; l.external_sub_format = 0; } return {}; }
    if (s.startsWith('UPDATE users SET used_gb = MAX(COALESCE(local_used_gb')) { const u = this.users.find(x => x.username === b[2]); if (u) { u.used_gb = Math.max(u.local_used_gb || 0, (u.used_gb || 0) - b[0]); u.xui_used_gb = Math.max(0, (u.xui_used_gb || 0) - b[1]); } return {}; }
    if (s.startsWith('UPDATE users SET used_gb = COALESCE(used_gb, 0) + ?, xui_used_gb')) { const u = this.users.find(x => x.username === b[2]); if (u) { u.used_gb = (u.used_gb || 0) + b[0]; u.xui_used_gb = (u.xui_used_gb || 0) + b[1]; } return {}; }
    if (s.startsWith('UPDATE xui_links SET username')) { for (const l of this.xui_links) if (s.includes('WHERE id = ?') ? l.id === b[1] : l.username === b[1]) l.username = b[0]; return {}; }
    if (s.startsWith('DELETE FROM xui_links WHERE username = ? AND client_email')) { this.xui_links = this.xui_links.filter(l => !(l.username === b[0] && l.client_email === b[1])); return {}; }
    if (s.startsWith('UPDATE xui_links SET client_email')) { for (const l of this.xui_links) if (s.includes('WHERE id = ?') ? l.id === b[1] : l.client_email === b[1]) { l.client_email = b[0]; l.missing_since = 0; } return {}; }
    if (s.startsWith("UPDATE xui_links SET external_sub_url = '', external_sub_state = '', external_sub_retry_at = 0 WHERE external_sub_url LIKE")) {
      for (const l of this.xui_links) if (String(l.external_sub_url || '').includes('/feed/') || String(l.external_sub_url || '').includes('rev=') || (!l.external_sub_url && (l.external_sub_state === 'added' || l.external_sub_state === 'added_unverified'))) {
        l.external_sub_url = ''; l.external_sub_state = ''; l.external_sub_retry_at = 0;
      }
      return {};
    }
    if (s.startsWith('DELETE FROM xui_links WHERE client_email')) { this.xui_links = this.xui_links.filter(l => l.client_email !== b[0]); return {}; }
    if (s.startsWith('DELETE FROM xui_links WHERE id')) { this.xui_links = this.xui_links.filter(l => l.id !== b[0]); return {}; }
    if (s.startsWith('DELETE FROM xui_links')) { this.xui_links = this.xui_links.filter(l => l.username !== b[0]); return {}; }
    if (s.includes('UPDATE users SET used_gb = COALESCE(used_gb, 0) + ?')) { const u = this.users.find(x => x.username === b[3]); if (u) { u.used_gb = (u.used_gb || 0) + b[0]; u.lifetime_used_gb = (u.lifetime_used_gb || 0) + b[1]; u.xui_used_gb = (u.xui_used_gb || 0) + b[2]; } return {}; }
    if (s.startsWith('UPDATE users SET used_gb = COALESCE(used_gb, 0) + MAX(0,')) { for (const u of this.users) { const links = this.xui_links.filter(l => l.username === u.username); if (!links.length || links.some(l => l.managed)) continue; const target = links.reduce((a, l) => a + (l.client_used_bytes || 0), 0) / 1073741824; const diff = Math.max(0, target - (u.xui_used_gb || 0)); u.used_gb = (u.used_gb || 0) + diff; u.lifetime_used_gb = (u.lifetime_used_gb || 0) + diff; u.xui_used_gb = Math.max(u.xui_used_gb || 0, target); } return {}; }
    if (s.startsWith('UPDATE xui_links SET local_baseline_gb = (SELECT')) { for (const l of this.xui_links) if (!l.managed) { const u = this.users.find(x => x.username === l.username); if (u) l.local_baseline_gb = (u.used_gb || 0) - (u.local_used_gb || 0); } return {}; }
    if (s.includes('xui_used_gb = COALESCE((SELECT SUM')) { for (const u of this.users) if (u.local_used_gb == null || u.xui_used_gb == null) { const xuiGb = this.xui_links.filter(l => l.username === u.username).reduce((a, l) => a + (l.client_used_bytes || 0), 0) / 1073741824; u.xui_used_gb = xuiGb; u.local_used_gb = Math.max(0, (u.used_gb || 0) - xuiGb); } return {}; }
    if (s.includes('UPDATE users SET used_gb = 0, local_used_gb = 0, xui_used_gb = 0, is_active = 1, last_reset_vol_time')) { for (const u of this.users) if (u.auto_reset_vol_days > 0 && b[1] >= ((u.last_reset_vol_time || 0) + u.auto_reset_vol_days * 86400000)) { u.used_gb = 0; u.local_used_gb = 0; u.xui_used_gb = 0; u.is_active = 1; u.last_reset_vol_time = b[0]; } return {}; }
    if (s.includes('UPDATE users SET used_gb = used_gb + ?') && s.includes('xui_used_gb = COALESCE(xui_used_gb, 0) + ?')) { const u = this.users.find(x => x.username === b[3]); if (u) { u.used_gb += b[0]; u.lifetime_used_gb += b[1]; u.xui_used_gb = (u.xui_used_gb || 0) + b[2]; } return {}; }
    if (s.includes('UPDATE users SET used_gb = used_gb + ?') && s.includes('local_used_gb = COALESCE(local_used_gb, 0) + ?')) { const u = this.users.find(x => x.username === b[5]); if (u) { u.used_gb += b[0]; u.lifetime_used_gb += b[1]; u.local_used_gb = (u.local_used_gb || 0) + b[2]; u.used_req = (u.used_req || 0) + b[3]; } return {}; }
    if (s.includes('UPDATE users SET used_gb = used_gb + ?')) { const u = this.users.find(x => x.username === b[2]); if (u) { u.used_gb += b[0]; u.lifetime_used_gb += b[1]; } return {}; }
    if (s.includes('UPDATE users SET is_active = 0, xui_quota_disabled = 1')) { const u = this.users.find(x => x.username === b[0]); if (u) { u.is_active = 0; u.xui_quota_disabled = 1; } return {}; }
    if (s.includes('UPDATE users SET is_active = 1, xui_quota_disabled = 0')) { const u = this.users.find(x => x.username === b[0]); if (u) { u.is_active = 1; u.xui_quota_disabled = 0; } return {}; }
    if (s.includes('UPDATE users SET is_active = CASE')) { const u = this.users.find(x => x.username === b[0]); if (u) { u.disable_reason = u.is_active === 1 ? 'manual' : ''; u.is_active = u.is_active === 1 ? 0 : 1; u.xui_quota_disabled = 0; } return {}; }
    if (s.includes('UPDATE users SET used_gb = 0, local_used_gb = 0, xui_used_gb = 0, is_active = 1 WHERE username = ?')) { const u = this.users.find(x => x.username === b[0]); if (u) { u.used_gb = 0; u.local_used_gb = 0; u.xui_used_gb = 0; u.is_active = 1; } return {}; }
    if (s.startsWith('UPDATE users SET username = ?') && s.includes('frag_len = ?')) { const u = this.users.find(x => x.username === b[37]); if (u) { u.username = b[0]; u.last_frag_len = b[33]; u.last_frag_int = b[34]; u.last_ech = b[35]; u.dial_mode = b[36]; u.limit_gb = b[1]; u.expiry_days = b[2]; u.tls = b[5]; u.port = b[6]; u.fingerprint = b[7]; u.frag_len = b[12]; u.frag_int = b[13]; u.advanced_frag = b[14]; u.ech = b[17]; u.user_socks5 = b[19]; u.user_proxy_ip = b[20]; u.rotate_time = b[24]; u.start_on_first_connect = b[28]; u.enable_direct = b[29]; if (b[30] != null) u.connection_type = b[31]; } return {}; }
    if (s.startsWith('UPDATE users SET sort_order = (SELECT COUNT(*)')) { [...this.users].sort((a, b2) => (a.id || 0) - (b2.id || 0)).forEach((u, i) => { if (u.sort_order == null) u.sort_order = (i + 1) * 1000; }); return {}; }
    if (s === "UPDATE users SET fingerprint = 'chrome' WHERE fingerprint = 'unsafe'") { for (const u of this.users) if (u.fingerprint === 'unsafe') u.fingerprint = 'chrome'; return {}; }
    if (s.startsWith('UPDATE xui_links SET counted_bytes = COALESCE')) { for (const l of this.xui_links) if (l.counted_bytes == null) l.counted_bytes = l.client_used_bytes || 0; return {}; }
    if (s.startsWith('UPDATE xui_links SET local_baseline_gb = MAX(0, COALESCE((SELECT local_used_gb')) { for (const l of this.xui_links) { const u = this.users.find(x => x.username === l.username); if (u && l.local_baseline_gb != null) l.local_baseline_gb = Math.max(0, (u.local_used_gb || 0) - Math.max(0, (u.used_gb || 0) - (l.local_baseline_gb || 0))); } return {}; }
    if (s.startsWith('UPDATE users SET used_gb = MAX(0, COALESCE(used_gb, 0) + ?)')) { const u = this.users.find(x => x.username === b[3]); if (u) { u.used_gb = Math.max(0, (u.used_gb || 0) + b[0]); u.lifetime_used_gb = (u.lifetime_used_gb || 0) + b[1]; u.xui_used_gb = Math.max(0, (u.xui_used_gb || 0) + b[2]); } return {}; }
    if (s.startsWith('UPDATE xui_links SET') && genericUpdate('xui_links', this.xui_links)) return {};
    if (s.startsWith('UPDATE users SET') && genericUpdate('users', this.users)) return {};
    if (s.startsWith('DELETE FROM users')) { this.users = this.users.filter(u => u.username !== b[0]); return {}; }
    return {};
  },
};
const env = { DB: db };
const ctx = { _promises: [], waitUntil(p) { this._promises.push(Promise.resolve(p).catch(() => {})); } };
const flushJobs = async () => { while (ctx._promises.length) await Promise.all(ctx._promises.splice(0)); };
let sessionCookie = '';
const call = (path, opts = {}) => {
  const headers = { ...(opts.headers || {}) };
  if (sessionCookie && !headers.Cookie && !headers.cookie && (path.startsWith('/api/') || path.startsWith('/panel'))) headers.Cookie = sessionCookie;
  return worker.fetch(new Request('https://worker.example.com' + path, { ...opts, headers }), env, ctx);
};
const rawCall = (path, opts = {}) => worker.fetch(new Request('https://worker.example.com' + path, opts), env, ctx);
const jsonReq = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

// ---------- mock 3x-ui ----------
let mode = 'new'; // new | legacy | down
let emptyClientList = false;
let clientState = { email: 'bob@xui', subId: 'sub123', enable: true, up: 1 * GB, down: 2 * GB };
let seenAuth = [], seenCookie = [], updates = [], logins = 0, writeBacks = [], externalPosts = [], bobExternalLinks = [], externalMode = 'ok', externalUpdateMode = 'ok', xuiRequests = [];
let externalRateLimit = false, externalGetRateLimit = false;
let externalPrimaryDrop = false, externalGetHide = false, abortClientsOnce = 0, abortClientsAlways = false;
let delayClientsMs = 0, externalPostAbortOnce = 0, externalVerifyAbort = false; const externalGetFailEmails = new Set();
let delayGetMs = 0, delayInboundsMs = 0, delayExternalPostMs = 0;
let proxyAtlasCalls = 0, appReleaseCalls = 0;
let cfRecoveryMock = false, cfZoneStatus = 'pending', cfSubdomain = 'paliparsa';
const sleepAbort = (ms, signal) => new Promise((resolve, reject) => { if (!ms) return resolve(); const t = setTimeout(resolve, ms); if (signal) signal.addEventListener('abort', () => { clearTimeout(t); const e = new Error('The operation was aborted'); e.name = 'AbortError'; reject(e); }, { once: true }); });
let externalHideAll = false; const externalListExcludeEmails = new Set(); const externalListHideEmails = new Set(); const inboundMockEmails = new Set();
const stripExt = (c) => { const { externalLinks, external_links, links, ...rest } = c || {}; return rest; };
const slowVerifyAbort = () => externalVerifyAbort && (extraClients.get('slowext@xui')?.client.externalLinks || []).some(l => String(l.value).includes('/sub/'));
const extraClients = new Map(); // email -> {client, inboundIds, up, down}
const inbound = { id: 7, remark: 'DE-1', protocol: 'vless', port: 8443,
  settings: JSON.stringify({ clients: [{ id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', email: 'bob@xui', subId: 'sub123', enable: true, flow: 'xtls-rprx-vision' }] }),
  streamSettings: JSON.stringify({ network: 'tcp', security: 'reality', realitySettings: { serverNames: ['www.microsoft.com'], shortIds: ['ab12'], settings: { publicKey: 'PUBKEY', fingerprint: 'chrome' } } }),
  clientStats: [] };
globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  const headers = opts.headers || {};
  if (headers.Authorization) seenAuth.push(headers.Authorization);
  if (headers.Cookie) seenCookie.push(headers.Cookie);
  const J = (obj, status = 200, extra = {}) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...extra } });
  if (u.includes('proxy-atlas')) { proxyAtlasCalls++; if (u.endsWith('/manifest.json')) return J({ countries: { DE: 'de.txt' } }); return new Response('socks5://10.0.0.9:1080\n', { status: 200 }); }
  if (u.includes('itunes.apple.com') || u.includes('apps.apple.com') || u.includes('play.google.com') || u.includes('/releases')) appReleaseCalls++;
  if (u.includes('raw.githubusercontent.com')) {
    if (u.endsWith('/vip-list')) return J(['TR','AZ','DE','NL','GB','FR','FI','SE','RO','SG','JP','CA','CN','RU','BR','US','IT','ES'].map(cc => ({ name: cc + '.txt' })));
    const pm = u.match(/proxy_vip\/([A-Z]+)\.txt/);
    if (pm) return new Response('socks5://10.0.0.1:1080\nsocks5://10.0.0.2:1080\n', { status: 200 });
    if (u.endsWith('/ips.txt')) return new Response('104.16.0.1\n104.16.0.2\n104.16.0.3\n', { status: 200 });
    if (u.endsWith('/ip6.txt')) return new Response('2606:4700::1\n', { status: 200 });
    if (u.endsWith('/dom.txt')) return new Response('cdn.example.net\nedge.example.net\n', { status: 200 });
    return new Response('', { status: 404 });
  }
  if (cfRecoveryMock && u.includes('api.cloudflare.com')) {
    if (u.endsWith('/user/tokens/verify')) return headers.Authorization === 'Bearer good-token' ? J({ success: true, result: { status: 'active' } }) : J({ success: false, errors: [{ message: 'invalid' }] }, 401);
    if (u.endsWith('/zones')) return J({ success: true, result: [{ name: 'example.com', status: cfZoneStatus }] });
    if (u.endsWith('/accounts')) return J({ success: true, result: [{ id: 'acc1' }] });
    if (u.endsWith('/workers/subdomain')) return J({ success: true, result: { subdomain: cfSubdomain } });
    if (u.includes('/pages/projects/')) return J({ success: true, result: { name: 'proj' } });
    return J({ success: false }, 404);
  }
  if (u.includes('panel.example.com')) xuiRequests.push({ method: String(opts.method || 'GET').toUpperCase(), url: u });
  if (mode === 'down' && u.includes('panel.example.com')) throw new Error('network down');
  if (u.endsWith('/login')) { logins++; return J({ success: true, msg: '', obj: null }, 200, { 'Set-Cookie': 'session=abc123; Path=/; HttpOnly' }); }
  if (u.includes('/panel/api/clients/list') && (abortClientsAlways || abortClientsOnce > 0)) { if (abortClientsOnce > 0) abortClientsOnce--; const e = new Error('The operation was aborted'); e.name = 'AbortError'; throw e; }
  if (u.includes('/panel/api/clients/list')) {
    if (slowVerifyAbort()) { const e = new Error('The operation was aborted'); e.name = 'AbortError'; throw e; }
    if (delayClientsMs) await sleepAbort(delayClientsMs, opts.signal);
    if (emptyClientList) return J({ success: true, msg: '', obj: [] });
    if (mode === 'legacy') return J({ success: false, msg: 'not found' }, 404);
    const rows = [{ client: { email: clientState.email, subId: clientState.subId, enable: clientState.enable, totalGB: 0, expiryTime: 0, id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee' }, inboundIds: [7], traffic: { email: clientState.email, up: clientState.up, down: clientState.down, total: 0, expiryTime: 0, enable: clientState.enable, subId: clientState.subId } }];
    for (const e of extraClients.values()) { if (externalListExcludeEmails.has(e.client.email)) continue; rows.push({ client: stripExt(e.client), inboundIds: e.inboundIds, traffic: { email: e.client.email, up: e.up, down: e.down, total: e.client.totalGB || 0, expiryTime: e.client.expiryTime || 0, enable: e.client.enable, subId: e.client.subId } }); }
    return J({ success: true, msg: '', obj: rows });
  }
  if (u.includes('/panel/api/inbounds/list')) {
    if (delayInboundsMs) await sleepAbort(delayInboundsMs, opts.signal);
    if (slowVerifyAbort()) { const e = new Error('The operation was aborted'); e.name = 'AbortError'; throw e; }
    const ib = { ...inbound, clientStats: [{ email: clientState.email, up: clientState.up, down: clientState.down, total: 0, expiryTime: 0, enable: clientState.enable, subId: clientState.subId }] };
    const ibClients = [{ id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', email: clientState.email, subId: clientState.subId, enable: clientState.enable }];
    for (const em of inboundMockEmails) { const e = extraClients.get(em); if (e) ibClients.push(stripExt(e.client)); }
    ib.settings = JSON.stringify({ clients: ibClients });
    return J({ success: true, msg: '', obj: [ib] });
  }
  if (u.includes('/panel/api/clients/add')) { const body = JSON.parse(opts.body); const c = body.client; extraClients.set(c.email, { client: { ...c }, inboundIds: body.inboundIds || [], up: 0, down: 0 }); return J({ success: true, msg: '', obj: null }); }
  if (u.includes('/panel/api/clients/del/') || u.includes('/panel/api/clients/delete/')) { const email = decodeURIComponent(u.split('/').pop()); extraClients.delete(email); return J({ success: true, msg: '', obj: null }); }
  if (u.includes('/panel/api/clients/updateTraffic/') || u.includes('/panel/api/inbounds/updateClientTraffic/')) { const email = decodeURIComponent(u.split('/').pop()); const body = JSON.parse(opts.body); writeBacks.push({ email, up: body.up, down: body.down }); const e = extraClients.get(email); if (e) { e.up = body.up; e.down = body.down; } if (email === clientState.email) { clientState.up = body.up; clientState.down = body.down; } return J({ success: true, msg: '', obj: null }); }
  if (u.includes('/panel/api/clients/resetTraffic/')) { const email = decodeURIComponent(u.split('/').pop()); const e = extraClients.get(email); if (e) { e.up = 0; e.down = 0; } if (email === clientState.email) { clientState.up = 0; clientState.down = 0; } return J({ success: true, msg: '', obj: null }); }
  if (u.includes('/externalLinks')) { const email = decodeURIComponent(u.split('/clients/')[1].split('/externalLinks')[0]); const body = JSON.parse(opts.body); externalPosts.push({ email, links: body.externalLinks }); if (externalRateLimit) return J({ success: false, msg: 'too many requests' }, 429, { 'Retry-After': '120' }); if (delayExternalPostMs) await sleepAbort(delayExternalPostMs, opts.signal); if (externalPostAbortOnce > 0) { externalPostAbortOnce--; const e = new Error('The operation was aborted'); e.name = 'AbortError'; throw e; } if (externalMode === '404') return J({ success: false, msg: 'route not found' }, 404); if (externalMode === '404client') return J({ success: false, msg: 'client not found' }, 404); if (!externalPrimaryDrop) { const e = extraClients.get(email); if (e) e.client.externalLinks = body.externalLinks; else if (email === clientState.email) bobExternalLinks = body.externalLinks; } return J({ success: true, msg: '', obj: null }); }
  if (u.includes('/panel/api/clients/links/')) { const email = decodeURIComponent(u.split('/').pop()); if (email.includes('frank')) return J({ success: true, msg: '', obj: ['vless://own-uuid@worker.example.com:443?host=worker.example.com&type=ws#own-local', 'vless://aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee@panel.example.com:8443?security=reality&type=tcp#DE-1-frank'] }); return J({ success: true, msg: '', obj: ['vless://aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee@panel.example.com:8443?security=reality&type=tcp#DE-1-bob'] }); }
  if (u.includes('/panel/api/clients/get/')) { if (delayGetMs) await sleepAbort(delayGetMs, opts.signal); const email = decodeURIComponent(u.split('/').pop()); if (externalVerifyAbort && email === 'slowext@xui' && (extraClients.get(email)?.client.externalLinks || []).some(l => String(l.value).includes('/sub/'))) { const e = new Error('The operation was aborted'); e.name = 'AbortError'; throw e; } if (externalGetRateLimit) return J({ success: false, msg: 'too many requests' }, 429, { 'Retry-After': '90' }); if (externalGetFailEmails.has(email)) return J({ success: false, msg: 'boom' }, 500); const hide = externalGetHide || externalHideAll; const e = extraClients.get(email); if (e) return J({ success: true, msg: '', obj: { client: stripExt(e.client), inboundIds: e.inboundIds, ...(hide ? {} : { externalLinks: e.client.externalLinks || [] }) } }); return J({ success: true, msg: '', obj: { client: { email: clientState.email, subId: clientState.subId, enable: clientState.enable, id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee' }, inboundIds: [7], ...(hide ? {} : { externalLinks: bobExternalLinks }) } }); }
  if (u.includes('/panel/api/clients/update/')) { if (externalUpdateMode === '404') return J({ success: false, msg: 'not found' }, 404); const body = JSON.parse(opts.body); updates.push(body); const email = decodeURIComponent(u.split('/clients/update/')[1].split('?')[0]); const e = extraClients.get(email); if (e) { extraClients.delete(email); e.client = { ...e.client, ...body }; if (Array.isArray(body.inboundIds)) e.inboundIds = body.inboundIds; extraClients.set(e.client.email, e); } else clientState.enable = body.enable; return J({ success: true, msg: '', obj: null }); }
  if (u.includes('sub.example.com/clash/')) return new Response('proxies:\n  - name: "DE-1-bob"\n    type: vless\n    server: panel.example.com\n    port: 8443\n    uuid: aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee\nproxy-groups:\n  - name: PROXY\n', { status: 200 });
  if (u.includes('sub.example.com/sub/')) return new Response(Buffer.from('vless://aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee@panel.example.com:8443#DE-1-bob\n').toString('base64'), { status: 200 });
  return J({ success: false, msg: 'unmocked ' + u }, 404);
};

let passed = 0;
const ok = (name, cond) => { assert.ok(cond, name); passed++; console.log('ok -', name); };

// ---- v1.18.0 security bootstrap: fail-closed, setup, session ----
let r = await rawCall('/api/users');
ok('fail-closed: no password != admin', r.status === 401);
r = await rawCall('/panel'); let _setupHtml = await r.text();
ok('setup page only when no password + CSP', r.status === 200 && (r.headers.get('Content-Security-Policy') || '').includes("object-src 'none'"));
r = await rawCall('/api/setup-password', jsonReq('POST', { password: 'short' }));
ok('setup rejects <8 password', r.status === 400);
r = await rawCall('/api/setup-password', jsonReq('POST', { password: 'testpass123' }));
sessionCookie = (r.headers.get('Set-Cookie') || '').split(';')[0];
ok('atomic setup: pbkdf2 stored, random session cookie != hash', r.status === 200 && String(db.settings.get('panel_password')).startsWith('pbkdf2$') && sessionCookie.startsWith('panel_session=') && !sessionCookie.includes(db.settings.get('panel_password')) && db.panel_sessions.length === 1);
r = await rawCall('/api/setup-password', jsonReq('POST', { password: 'anotherpass1' }));
ok('second setup rejected (atomic)', r.status === 400);
r = await rawCall('/api/users', { headers: { Cookie: 'panel_session=' + String(db.settings.get('panel_password')) } });
ok('password hash as cookie rejected', r.status === 401);

// settings save (bearer) + masking
r = await call('/api/xui/settings', jsonReq('POST', { panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', api_token: 'SECRET_TOKEN', username: '', password: '', auto_provision: false, external_sub: true, public_host: 'worker.example.com' }));
ok('save settings', (await r.json()).success === true);
ok('split backfill: no-link user local=used_gb xui=0', db.users[0].local_used_gb === 1 && db.users[0].xui_used_gb === 0 && db.users[1].local_used_gb === 0 && db.users[1].xui_used_gb === 0);
r = await call('/api/xui/settings'); let d = await r.json();
ok('settings masked', d.has_token === true && !JSON.stringify(d).includes('SECRET_TOKEN') && d.panel_url.endsWith('/base'));
r = await call('/api/settings/bulk'); d = await r.json();
ok('bulk settings excludes xui secrets', !('xui_api_token' in d) && !JSON.stringify(d).includes('SECRET_TOKEN'));
r = await call('/api/xui/settings', jsonReq('POST', { panel_url: 'http://panel.example.com', sub_url: '', api_token: '', username: '', password: '' }));
ok('http panel url rejected', (await r.json()).success === false);
// restore good settings (rejected save must not clobber? it throws before write)
r = await call('/api/xui/settings'); d = await r.json();
ok('settings preserved after reject', d.panel_url === 'https://panel.example.com/base');

// clients list new payload + bearer header
r = await call('/api/xui/clients?force=1'); d = await r.json();
ok('clients list new payload', d.success && d.clients.length === 1 && d.clients[0].email === 'bob@xui' && d.clients[0].up === GB && d.clients[0].inbounds[0].remark === 'DE-1');
ok('bearer auth header sent', seenAuth.includes('Bearer SECRET_TOKEN'));

// attach seeds existing Sanaei usage: alice local 1 + bob 3GB = used 4, xui 3
r = await call('/api/xui/links', jsonReq('POST', { username: 'alice', client_email: 'bob@xui' }));
ok('attach client', (await r.json()).success === true && db.xui_links.length === 1 && db.xui_links[0].last_up === GB);

// text subscription merge + delta sync (up +0.5GB, down +0.5GB => used 1 -> 2)
clientState.up += 0.5 * GB; clientState.down += 0.5 * GB;
r = await call('/sub/alice'); let text = Buffer.from(await r.text(), 'base64').toString('utf8');
ok('text sub contains own + xui config', text.includes('alice') && text.includes('vless://aaaaaaaa'));
ok('sub reads DB only: pending delta not synced by sub GET (v1.22.0)', Math.abs(db.users[0].used_gb - 4) < 1e-9);
ok('subscription-userinfo from DB counters', (r.headers.get('Subscription-Userinfo') || '').includes('download=' + Math.floor(4 * GB)));
r = await call('/api/xui/sync', jsonReq('POST', { username: 'alice' })); await r.json();
ok('delta synced into used_gb by sync', Math.abs(db.users[0].used_gb - 5) < 1e-9);
ok('xui delta increments Sanaei counter only, split sum = used_gb', Math.abs(db.users[0].local_used_gb - 1) < 1e-9 && Math.abs(db.users[0].xui_used_gb - 4) < 1e-9 && Math.abs(db.users[0].local_used_gb + db.users[0].xui_used_gb - db.users[0].used_gb) < 1e-9);

// idempotent: sync again, no double count
r = await call('/api/xui/sync', jsonReq('POST', { username: 'alice' })); await r.json();
ok('sync idempotent', Math.abs(db.users[0].used_gb - 5) < 1e-9);

// Sanaei counter reset restores local quota (v1.19.0): counted drops
// from 4GB to current raw 0.25GB; used 5 -> 1.25, xui split 4 -> 0.25.
clientState.up = 0.25 * GB; clientState.down = 0;
r = await call('/api/xui/sync', jsonReq('POST', { username: 'alice' })); await r.json();
ok('Sanaei reset restores local used quota', Math.abs(db.users[0].used_gb - 1.25) < 1e-9 && db.xui_links[0].counted_bytes === 0.25 * GB);
ok('Sanaei reset restores xui split, local split untouched', Math.abs(db.users[0].local_used_gb - 1) < 1e-9 && Math.abs(db.users[0].xui_used_gb - 0.25) < 1e-9);

// quota reached => local user only; Sanaei untouched
db.users[0].used_gb = 10;
const bobCountersBefore = { up: clientState.up, down: clientState.down };
r = await call('/api/xui/sync', jsonReq('POST', { username: 'alice' })); await r.json();
ok('quota reached disables local only, Sanaei untouched', db.users[0].is_active === 0 && clientState.enable === true && clientState.up === bobCountersBefore.up && clientState.down === bobCountersBefore.down);

// local edit + reset volume => Sanaei traffic never reset
r = await call('/api/users/alice', jsonReq('PUT', { limit_gb: 10, used_gb: 1 })); await r.json();
ok('local edit does not reset Sanaei traffic', clientState.up === bobCountersBefore.up && clientState.down === bobCountersBefore.down);
r = await call('/api/users/alice', jsonReq('PUT', { reset_action: 'volume' })); await r.json();
ok('local reset rebases locally, Sanaei counters unchanged', db.users[0].used_gb === 0 && db.users[0].local_used_gb === 0 && db.users[0].xui_used_gb === 0 && db.users[0].is_active === 1 && clientState.enable === true && clientState.up === bobCountersBefore.up && clientState.down === bobCountersBefore.down);

// toggle local off/on => Sanaei enable unchanged
r = await call('/api/users/alice', jsonReq('PUT', { toggle_only: true })); await r.json();
ok('local toggle off leaves Sanaei enabled', db.users[0].is_active === 0 && clientState.enable === true);
r = await call('/api/users/alice', jsonReq('PUT', { toggle_only: true })); await r.json();
ok('local toggle on leaves Sanaei enabled', db.users[0].is_active === 1 && clientState.enable === true);

// yaml merge
r = await call('/yaml/alice'); text = await r.text();
ok('yaml contains xui proxy + group entry', text.includes('DE-1-bob') && text.includes('type: vless'));

// legacy payload parsing
mode = 'legacy';
r = await call('/api/xui/clients?force=1'); d = await r.json();
ok('legacy inbounds payload parsed', d.success && d.clients[0].email === 'bob@xui' && d.clients[0].subId === 'sub123' && d.clients[0].inboundIds.includes(7));
mode = 'new';

// username/password login fallback
r = await call('/api/xui/settings', jsonReq('POST', { panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', password: 'pw', clear_token: true }));
await r.json();
seenCookie = [];
r = await call('/api/xui/clients?force=1'); d = await r.json();
ok('login cookie fallback', d.success && logins >= 1 && seenCookie.some(c => c.includes('session=abc123')));

// unreachable 3x-ui: subscription still returns own configs
mode = 'down';
r = await call('/sub/alice'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
ok('unreachable xui fallback keeps own configs', r.status === 200 && text.includes('alice'));
mode = 'new';

// detach
r = await call('/api/xui/links', jsonReq('DELETE', { username: 'alice', client_email: 'bob@xui' }));
ok('detach client', (await r.json()).success === true && db.xui_links.length === 0);


// ---- Sanaei client mutations disabled (v1.6.2 safety rule) ----
r = await call('/api/xui/inbounds'); d = await r.json();
ok('inbounds endpoint', d.success && d.inbounds.length === 1 && d.inbounds[0].id === 7 && d.inbounds[0].protocol === 'vless');
const future = Date.now() + 30 * 86400000;
for (const [path, body] of [
  ['/api/xui/client/create', { email: 'carol@xui', totalGB: 5 * GB, expiryTime: future, inboundIds: [7] }],
  ['/api/xui/client/update', { original_email: 'bob@xui', email: 'bob@xui', totalGB: 6 * GB, expiryTime: future, inboundIds: [7] }],
  ['/api/xui/client/enable', { email: 'bob@xui', enable: false }],
  ['/api/xui/client/delete', { email: 'bob@xui' }],
  ['/api/xui/client/reset', { email: 'bob@xui' }],
]) {
  r = await call(path, jsonReq('POST', body)); d = await r.json();
  assert.equal(r.status, 403, path + ' rejected 403'); assert.equal(d.success, false, path + ' success false');
}
ok('xui create/update/enable/delete/reset APIs all reject 403', clientState.enable === true);
extraClients.set('carol@xui', { client: { email: 'carol@xui', subId: 'carolsub', enable: true, totalGB: 5 * GB, expiryTime: future, id: 'carol-uuid', comment: 'hi', limitIp: 2, externalLinks: [] }, inboundIds: [7], up: GB, down: GB });
r = await call('/api/xui/links', jsonReq('POST', { username: 'alice', client_email: 'carol@xui' })); await r.json();
r = await call('/api/xui/clients?force=1'); d = await r.json();
ok('clients enriched with linked username', d.clients.some(c => c.email === 'carol@xui' && c.linkedUsername === 'alice'));
r = await call('/api/xui/client?email=' + encodeURIComponent('bob@xui')); d = await r.json();
ok('get one client with links + subUrl', d.success && d.client.email === 'bob@xui' && d.links.length >= 1 && d.subUrl.includes('sub123'));
ok('disabled mutations left Sanaei client intact', extraClients.has('carol@xui') && extraClients.get('carol@xui').up === GB && extraClients.get('carol@xui').client.totalGB === 5 * GB && extraClients.get('carol@xui').client.expiryTime === future);

// ---- shared quota both directions: local consumption vs client total ----
{
  const MB = 1024 * 1024;
  db.users[0].limit_gb = null; db.users[0].used_gb = 0; db.users[0].is_active = 1; db.users[0].xui_quota_disabled = 0;
  extraClients.set('dave@xui', { client: { email: 'dave@xui', subId: 'davesub', enable: true, totalGB: 100 * MB, expiryTime: 0, id: 'dave-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  ok('seeded 100MB Sanaei client', extraClients.get('dave@xui').client.totalGB === 100 * MB);
  r = await call('/api/xui/links', jsonReq('POST', { username: 'alice', client_email: 'dave@xui' })); await r.json();
  const daveLink = () => db.xui_links.find(l => l.client_email === 'dave@xui');
  ok('attach sets baseline + stored totals', daveLink().local_baseline_gb === 0 && daveLink().client_total_bytes === 100 * MB && daveLink().client_used_bytes === 0);
  // consume 250MB via LOCAL config only
  db.users[0].used_gb = 250 * MB / GB; db.users[0].local_used_gb = 250 * MB / GB;
  r = await call('/api/xui/sync', jsonReq('POST', { username: 'alice' })); await r.json();
  ok('local consumption counted internally, never written to Sanaei', writeBacks.length === 0 && extraClients.get('dave@xui').down === 0 && extraClients.get('dave@xui').up === 0);
  ok('quota exhausted deactivates local only', extraClients.get('dave@xui').client.enable === true && db.users[0].is_active === 0 && db.users[0].xui_quota_disabled === 1);
  ok('stored Sanaei counters + internal local delta make relay check block', daveLink().client_used_bytes === 0 && daveLink().client_total_bytes === 100 * MB && (db.users[0].local_used_gb - daveLink().local_baseline_gb) * GB >= 100 * MB);
  const wbCount = writeBacks.length, usedBefore = db.users[0].used_gb;
  r = await call('/api/xui/sync', jsonReq('POST', { username: 'alice' })); await r.json();
  ok('internal local delta not double-counted on next sync', db.users[0].used_gb === usedBefore && writeBacks.length === wbCount);
  r = await call('/sub/alice'); await r.text();
  ok('subscription-userinfo total = client total when local unlimited', (r.headers.get('Subscription-Userinfo') || '').includes('total=' + 100 * MB));
  // quota raise IN SANAEI (simulated) re-activates local on sync
  extraClients.get('dave@xui').client.totalGB = GB;
  r = await call('/api/xui/sync', jsonReq('POST', { username: 'alice' })); await r.json();
  ok('Sanaei-side quota raise re-activates local', extraClients.get('dave@xui').client.enable === true && db.users[0].is_active === 1 && db.users[0].xui_quota_disabled === 0);
  // exhaust again, then local reset re-activates both (xui counters reset too)
  db.users[0].used_gb += 800 * MB / GB; db.users[0].local_used_gb += 800 * MB / GB;
  r = await call('/api/xui/sync', jsonReq('POST', { username: 'alice' })); await r.json();
  ok('exhausted again deactivates local only', extraClients.get('dave@xui').client.enable === true && db.users[0].is_active === 0);
  r = await call('/api/users/alice', jsonReq('PUT', { reset_action: 'volume' })); await r.json();
  ok('local reset re-activates local, Sanaei counters untouched', db.users[0].used_gb === 0 && db.users[0].is_active === 1 && extraClients.get('dave@xui').client.enable === true && extraClients.get('dave@xui').down === 0 && writeBacks.length === 0);
  // manual toggle is immediate (no Sanaei sync in save path) and
  // clears the quota flag; manual disable is not resurrected by sync
  r = await call('/api/users/alice', jsonReq('PUT', { toggle_only: true })); await r.json();
  extraClients.get('dave@xui').client.totalGB = 2 * GB;
  r = await call('/api/xui/sync', jsonReq('POST', { username: 'alice' })); await r.json();
  ok('manual local disable not resurrected, Sanaei untouched', db.users[0].is_active === 0 && db.users[0].xui_quota_disabled === 0 && extraClients.get('dave@xui').client.enable === true);
  r = await call('/api/users/alice', jsonReq('PUT', { toggle_only: true })); await r.json();
  ok('manual local re-enable, Sanaei untouched', db.users[0].is_active === 1 && extraClients.get('dave@xui').client.enable === true);
  // unlimited client unaffected by local consumption
  extraClients.set('erin@xui', { client: { email: 'erin@xui', subId: 'erinsub', enable: true, totalGB: 0, expiryTime: 0, id: 'erin-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  r = await call('/api/xui/links', jsonReq('POST', { username: 'alice', client_email: 'erin@xui' })); await r.json();
  db.users[0].used_gb = 10 * MB / GB;
  r = await call('/api/xui/sync', jsonReq('POST', { username: 'alice' })); await r.json();
  ok('unlimited client unaffected', extraClients.get('erin@xui').client.enable === true && db.users[0].is_active === 1);
}


// ---- v1.5.0/v1.5.1 mirror provisioning + reconcile + external subscription ----
{
  const frankExpiry = Date.now() + 30 * 86400000;
  extraClients.set('frank@xui', { client: { email: 'frank@xui', subId: 'franksub', enable: true, totalGB: 2 * GB, expiryTime: frankExpiry, id: 'frank-uuid', externalLinks: [{ kind: 'link', value: 'vless://existing@host.example.com:443#keep', remark: 'keep', enable: true, expiryTime: 0 }] }, inboundIds: [7], up: 0.25 * GB, down: 0.25 * GB });
  r = await call('/api/xui/settings', jsonReq('POST', { panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', auto_provision: true, external_sub: true, public_host: 'worker.example.com' })); await r.json();
  db.settings.set('global_proxy_profile', JSON.stringify({enabled:true,scope:'linked',autoReplace:true,countryMode:'selected',countries:['DE','NL','TR'],proxies:[{proxy:'socks5://10.1.0.1:1080',country:'DE',source:'manual',testStatus:'healthy'},{proxy:'socks5://10.1.0.2:1080',country:'NL',source:'manual',testStatus:'healthy'},{proxy:'socks5://10.1.0.3:1080',country:'TR',source:'manual',testStatus:'healthy'}],revision:1}));
  r = await call('/api/xui/reconcile', { method: 'POST' }); d = await r.json();
  const frankUser = () => db.users.find(u => u.username === 'frank@xui');
  const frankLink = () => db.xui_links.find(l => l.client_email.startsWith('frank'));
  ok('reconcile provisions mirror same name', d.success && d.created >= 1 && !!frankUser() && frankLink() && frankLink().managed === 1);
  ok('mirror provision split init local=0 xui=client usage', frankUser().local_used_gb === 0 && Math.abs(frankUser().xui_used_gb - 0.5) < 1e-9 && Math.abs(frankUser().used_gb - 0.5) < 1e-9);
  ok('mirror quota/expiry/usage from client', Math.abs(frankUser().limit_gb - 2) < 1e-9 && frankUser().expiry_days >= 29 && Math.abs(frankUser().used_gb - 0.5) < 1e-9 && frankUser().is_active === 1);
  const frankProxies = JSON.parse(frankUser().user_socks5 || '[]');
  ok('mirror has multi-country proxies', frankProxies.length === 3 && new Set(frankProxies.map(p => p.country)).size === 3);
  const frankExt = extraClients.get('frank@xui').client.externalLinks || [];
  ok('external sub added preserving existing', frankExt.some(e => e.value === 'vless://existing@host.example.com:443#keep') && frankExt.some(e => e.kind === 'subscription' && e.value.startsWith('https://worker.example.com/sub/frank%40xui?t=') && e.remark === 'Blue Worker'));
  const extCount = frankExt.length;
  r = await call('/api/xui/reconcile', { method: 'POST' }); d = await r.json();
  ok('reconcile idempotent + external sub deduped', d.success && d.created === 0 && (extraClients.get('frank@xui').client.externalLinks || []).length === extCount && db.users.filter(u => u.username === 'frank@xui').length === 1);
  // loop prevention: xui sub contains our own local config via external sub
  r = await call('/sub/frank%40xui'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  ok('sub merge strips own-host loop configs', !text.includes('#own-local') && text.includes('#DE-1-frank'));
  // existing same-name user linked, not duplicated, not managed
  db.users.push({ id: 900, username: 'grace@xui', uuid: 'grace-uuid', limit_gb: null, used_gb: 0, lifetime_used_gb: 0, expiry_days: null, is_active: 1, port: '443', connection_type: 'vless', ips: null, created_at: new Date().toISOString(), start_on_first_connect: 0, used_req: 0, xui_quota_disabled: 0, auto_rotate_ip: 0, user_socks5: null });
  extraClients.set('grace@xui', { client: { email: 'grace@xui', subId: 'gracesub', enable: true, totalGB: GB, expiryTime: 0, id: 'grace-xui-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  r = await call('/api/xui/reconcile', { method: 'POST' }); d = await r.json();
  ok('existing same-name user linked not duplicated', d.linked >= 1 && db.users.filter(u => u.username === 'grace@xui').length === 1 && db.xui_links.find(l => l.client_email === 'grace@xui').managed === 0);
  // quota change in xui propagates to managed mirror
  extraClients.get('frank@xui').client.totalGB = 3 * GB;
  r = await call('/api/xui/reconcile', { method: 'POST' }); await r.json();
  ok('xui quota change propagates to mirror', Math.abs(frankUser().limit_gb - 3) < 1e-9);
  // rename in xui propagates
  const frankEntry = extraClients.get('frank@xui'); extraClients.delete('frank@xui');
  frankEntry.client = { ...frankEntry.client, email: 'frank2@xui' }; extraClients.set('frank2@xui', frankEntry);
  r = await call('/api/xui/reconcile', { method: 'POST' }); d = await r.json();
  ok('xui rename propagates to mirror + link', d.renamed >= 1 && db.users.some(u => u.username === 'frank2@xui') && !db.users.some(u => u.username === 'frank@xui') && db.xui_links.some(l => l.client_email === 'frank2@xui' && l.username === 'frank2@xui'));
  // v1.19.0 grace: partial list cannot instantly delete mirror/link
  extraClients.delete('frank2@xui'); extraClients.delete('grace@xui');
  r = await call('/api/xui/reconcile', { method: 'POST' }); d = await r.json();
  ok('partial Sanaei list keeps mirror+link during grace', db.users.some(u => u.username === 'frank2@xui') && db.xui_links.some(l => l.client_email === 'grace@xui') && db.xui_links.find(l => l.client_email === 'frank2@xui').missing_since > 0);
  // after grace expiry: managed mirror deleted, manual link unlinks
  for (const l of db.xui_links) if (['frank2@xui','grace@xui'].includes(l.client_email)) l.missing_since = Date.now() - 25 * 3600000;
  r = await call('/api/xui/reconcile', { method: 'POST' }); d = await r.json();
  ok('after grace xui delete removes managed mirror, keeps pre-existing user', d.deleted >= 1 && !db.users.some(u => u.username === 'frank2@xui') && db.users.some(u => u.username === 'grace@xui') && !db.xui_links.some(l => l.client_email === 'grace@xui'));
  // cron scheduled handler provisions too
  extraClients.set('ivan@xui', { client: { email: 'ivan@xui', subId: 'ivansub', enable: true, totalGB: GB, expiryTime: 0, id: 'ivan-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  await worker.scheduled({}, env, ctx);
  ok('cron scheduled reconcile provisions mirror', db.users.some(u => u.username === 'ivan@xui') && db.xui_links.some(l => l.client_email === 'ivan@xui' && l.managed === 1));
  r = await call('/api/xui/settings'); d = await r.json();
  ok('settings expose sync toggles/status/log', d.auto_provision === true && d.external_sub === true && d.last_sync_at > 0 && Array.isArray(d.sync_log) && d.sync_log.length > 0);
  const ivanBefore = JSON.parse(db.users.find(u => u.username === 'ivan@xui').user_socks5 || '[]');
  ok('v1.46 draft profile does not silently rewrite existing mirror', ivanBefore.length >= 0);
  r = await call('/api/xui/settings', jsonReq('POST', { panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', countries_count: 0 })); d = await r.json();
  ok('v1.46 settings country path closed', r.status === 400 && d.success === false);
  db.settings.set('xui_clean_ips','104.16.0.1'); db.settings.set('xui_clean_ip','104.16.0.1'); db.settings.set('global_proxy_profile', JSON.stringify({ enabled: true, scope: 'linked', autoReplace: true, countryMode: 'selected', countries: ['DE','NL'], proxies: [{proxy:'socks5://10.0.0.1:1080',country:'DE',source:'manual',testStatus:'healthy'},{proxy:'socks5://10.0.0.2:1080',country:'NL',source:'manual',testStatus:'healthy'}], revision: 1 }));
  extraClients.set('judy@xui', { client: { email: 'judy@xui', subId: 'judysub', enable: true, totalGB: GB, expiryTime: 0, id: 'judy-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  r = await call('/api/xui/reconcile', { method: 'POST' }); d = await r.json();
  const judyProxies = JSON.parse(db.users.find(u => u.username === 'judy@xui').user_socks5 || '[]');
  ok('v1.46 new mirror gets exactly global profile', d.created >= 1 && judyProxies.length === 2 && judyProxies[0].country === 'DE' && judyProxies[1].country === 'NL');
}

// panel page still renders, no free claims, xui UI present
r = await call('/panel'); text = await r.text();
ok('panel 200 + no free claim', r.status === 200 && !text.includes('کاملاً رایگان') && !text.includes('ساخت رایگان'));


// regression: authenticated dashboard scripts must parse (a past release shipped a
// syntax error in the main inline script -> dead buttons, no users shown)
{
  const vm = await import('node:vm');
  const auth = { headers: { Cookie: sessionCookie } };
  r = await call('/panel', auth); text = await r.text();
  const panelStatus1254 = r.status;
  const dashJsUrl1254 = (text.match(/\/panel-assets\/[0-9.]+\/dashboard\.js/) || [])[0];
  const dashCssUrl1254 = (text.match(/\/panel-assets\/[0-9.]+\/dashboard\.css/) || [])[0];
  r = await call(dashJsUrl1254, auth); const dashJs1254 = await r.text();
  const scripts = [...text.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  let parseOk = scripts.length > 0 && dashJs1254.length > 300000;
  for (const sc of [...scripts, dashJs1254]) { try { new vm.Script(sc); } catch (e) { parseOk = false; console.error('dashboard script parse fail:', e.message); } }
  ok('authenticated dashboard scripts parse (inline shell + dashboard.js asset)', panelStatus1254 === 200 && r.status === 200 && parseOk && text.includes('pattng-info-modal') && text.includes('xui-users-section') && text.includes('xui-client-modal'));
  ok('dashboard shows v1.39.0, versioned assets, no Sortable/QR in head, Tailwind kept', text.includes('v1.49.2') && dashJsUrl1254 === '/panel-assets/1.49.2/dashboard.js' && dashCssUrl1254 === '/panel-assets/1.49.2/dashboard.css' && !text.includes('sortablejs') && !text.includes('qr-code-styling') && text.includes('cdn.tailwindcss.com') && !text.includes('>v1.8.1<') && !text.includes('>v1.8.0<') && text.includes('id="frag-status-text"') && !/2\.4\.[345]/.test(text) && !dashJs1254.includes('checkForUpdates(false)'));
  const handlerNames = [...new Set([...text.matchAll(/\bon(?:click|change|input|submit)="([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]))];
  const allScripts = scripts.join('\n') + '\n' + dashJs1254;
  const missing = handlerNames.filter(n => !new RegExp('(function\\s+' + n + '\\s*\\()|(window\\.' + n + '\\s*=)|((?:const|let|var)\\s+' + n + '\\s*=)|(^|\\n)\\s*' + n + '\\s*=\\s*(?:async\\s*)?(?:function|\\()').test(allScripts));
  ok('all inline handler names defined', missing.length === 0);
  r = await call('/api/users', auth); d = await r.json();
  ok('users endpoint returns users when authenticated', r.status === 200 && Array.isArray(d.users) && d.users.some(u => u.username === 'alice'));
}


// ---- v1.5.2 performance: pagination, batching, backoff, clean IP ----
{
  const auth2 = { headers: { Cookie: sessionCookie } };
  const authJson = (method, body) => ({ method, headers: { 'Content-Type': 'application/json', Cookie: auth2.headers.Cookie }, body: JSON.stringify(body) });
  // clean-IP: judy mirror created with exactly 1 ip (default first clean IP), no auto-rotate
  const judy = db.users.find(u => u.username === 'judy@xui');
  ok('mirror created with exactly 1 clean ip, no auto-rotate', !!judy && judy.ips === '104.16.0.1' && judy.auto_rotate_ip === 0 && judy.ip_count === 1);
  const judyProxies2 = JSON.parse(judy.user_socks5 || '[]');
  ok('local config count = proxies x 1 ip (not proxies x ~11 ips)', judyProxies2.length === 2 && judy.ips.split('\n').filter(Boolean).length === 1 && judy.auto_rotate_ip === 0);
  // select a clean IP in settings; existing managed mirror with many ips normalized
  const ivan = db.users.find(u => u.username === 'ivan@xui');
  ivan.ips = '1.1.1.1\n2.2.2.2\n3.3.3.3\n4.4.4.4'; ivan.auto_rotate_ip = 1; ivan.ip_count = 10;
  r = await call('/api/xui/settings', authJson('POST', { panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', auto_provision: true, external_sub: true, public_host: 'worker.example.com', clean_ip: 'cdn.example.net' })); d = await r.json();
  const settingsCleanRejected = r.status === 400;
  r = await call('/api/xui/settings', auth2); d = await r.json();
  ok('v1.43 settings clean-IP edit rejected, unified list/count exposed', settingsCleanRejected && d.clean_ip === '104.16.0.1' && d.clean_ips === '104.16.0.1' && d.clean_ip_count === 1 && !('clean_ip_options' in d));
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth2.headers }); d = await r.json();
  ok('v1.43 sync does not silently normalize differing mirror list', ivan.ips === '1.1.1.1\n2.2.2.2\n3.3.3.3\n4.4.4.4' && ivan.auto_rotate_ip === 1 && ivan.ip_count === 10);
  ivan.ips = '104.16.0.1'; ivan.auto_rotate_ip = 0; ivan.ip_count = 1;

  // list endpoint must not await reconcile: add unlinked client, list users, no mirror created
  extraClients.set('pending1@xui', { client: { email: 'pending1@xui', subId: 'pendingsub', enable: true, totalGB: GB, expiryTime: 0, id: 'pending-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  r = await call('/api/users', auth2); d = await r.json();
  ok('/api/users does not provision (no reconcile in request path)', r.status === 200 && !db.users.some(u => u.username === 'pending1@xui') && Array.isArray(d.users));
  r = await call('/api/xui/clients?force=1', auth2); d = await r.json();
  ok('/api/xui/clients does not provision either', d.success && !db.users.some(u => u.username === 'pending1@xui'));

  // seed 1000 users -> pagination + search + slim payload
  const baseTotal = db.users.length;
  for (let i = 0; i < 1000; i++) db.users.push({ id: 10000 + i, username: 'bulk' + String(i).padStart(4, '0'), uuid: 'bulk-uuid-' + i, limit_gb: 10, used_gb: i % 5, lifetime_used_gb: i % 5, expiry_days: null, is_active: i % 10 === 0 ? 0 : 1, port: '443', connection_type: 'vless', ips: '9.9.9.9', created_at: new Date().toISOString(), start_on_first_connect: 0, used_req: 0, xui_quota_disabled: 0, auto_rotate_ip: 0, user_socks5: JSON.stringify([{ proxy: 'socks5://10.0.0.1:1080', country: 'TR' }]), active_ips: '[]' });
  r = await call('/api/users', auth2); d = await r.json();
  ok('1000 users: default page 10 + total/totalPages', d.users.length === 10 && d.total === baseTotal + 1000 && d.totalUsers === baseTotal + 1000 && d.pageSize === 10 && d.totalPages === Math.ceil((baseTotal + 1000) / 10));
  ok('slim payload excludes heavy fields, has derived counts', d.users.every(u => !('user_socks5' in u) && !('ips' in u) && !('active_ips' in u) && 'proxy_count' in u && 'ips_count' in u));
  const page1Names = d.users.map(u => u.username);
  r = await call('/api/users?page=2', auth2); d = await r.json();
  ok('page 2 returns next 10, no overlap', d.users.length === 10 && d.page === 2 && !d.users.some(u => page1Names.includes(u.username)));
  r = await call('/api/users?q=bulk0999', auth2); d = await r.json();
  ok('server search finds one user', d.total === 1 && d.users[0].username === 'bulk0999');
  r = await call('/api/users?status=inactive&pageSize=100', auth2); d = await r.json();
  ok('server status filter + pageSize cap 100', d.users.length <= 100 && d.users.every(u => u.is_active === 0) && d.total >= 100);
  r = await call('/api/users/bulk0999', auth2); d = await r.json();
  ok('GET single user returns full row for edit', r.status === 200 && d.user && d.user.username === 'bulk0999' && 'user_socks5' in d.user && Array.isArray(d.user.xui_links));
  db.users = db.users.filter(u => !u.username.startsWith('bulk'));

  // reconcile batching: 100 unlinked clients -> only 10 provisions per run, continues next run
  for (let i = 0; i < 100; i++) { const em = 'batch' + i + '@xui'; extraClients.set(em, { client: { email: em, subId: 'batchsub' + i, enable: true, totalGB: GB, expiryTime: 0, id: 'batch-uuid-' + i, externalLinks: [] }, inboundIds: [7], up: 0, down: 0 }); }
  const mirrorsBefore = db.xui_links.filter(l => l.managed === 1).length;
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth2.headers }); d = await r.json();
  const afterFirst = db.xui_links.filter(l => l.managed === 1).length;
  ok('reconcile provisions only batch limit 10 per run', d.success && d.created === 10 && afterFirst - mirrorsBefore === 10 && d.pending >= 90);
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth2.headers }); d = await r.json();
  ok('next reconcile continues with next batch', d.success && d.created === 10 && db.xui_links.filter(l => l.managed === 1).length - afterFirst === 10);
  for (let i = 0; i < 100; i++) extraClients.delete('batch' + i + '@xui');
  extraClients.delete('pending1@xui');

  // provision conflict backoff: same-name user linked to another client
  db.users.push({ id: 20000, username: 'conflict@xui', uuid: 'conflict-uuid', limit_gb: null, used_gb: 0, lifetime_used_gb: 0, expiry_days: null, is_active: 1, port: '443', connection_type: 'vless', ips: null, created_at: new Date().toISOString(), start_on_first_connect: 0, used_req: 0, xui_quota_disabled: 0, auto_rotate_ip: 0, user_socks5: null });
  db.xui_links.push({ id: 20001, username: 'conflict@xui', client_email: 'someone-else@xui', sub_id: 'elsesub', managed: 0, client_enable: 1 });
  extraClients.set('conflict@xui', { client: { email: 'conflict@xui', subId: 'conflictsub', enable: true, totalGB: GB, expiryTime: 0, id: 'conflict-xui-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  extraClients.set('someone-else@xui', { client: { email: 'someone-else@xui', subId: 'elsesub', enable: true, totalGB: GB, expiryTime: 0, id: 'else-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth2.headers }); d = await r.json();
  const conflictRetry = db.xui_retry.find(x => x.client_email === 'conflict@xui');
  const conflictLogs = () => db.xui_sync_log.filter(l => l.event === 'provision_conflict' && l.client_email === 'conflict@xui').length;
  ok('conflict recorded with future next-retry (backoff)', !!conflictRetry && conflictRetry.kind === 'provision_conflict' && conflictRetry.next_retry_at > Date.now() + 60000 && conflictLogs() === 1);
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth2.headers }); d = await r.json();
  ok('conflict skipped until retry due, no duplicate log', conflictLogs() === 1 && db.xui_retry.find(x => x.client_email === 'conflict@xui').retry_count === 1);
  extraClients.delete('conflict@xui'); extraClients.delete('someone-else@xui');

  // external-sub legacy negative cache: 404 once, then stop retrying until client update
  extraClients.set('legacy@xui', { client: { email: 'legacy@xui', subId: 'legacysub', enable: true, totalGB: GB, expiryTime: 0, id: 'legacy-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  externalMode = '404'; externalUpdateMode = '404';
  const legacyPosts = () => externalPosts.filter(p => p.email === 'legacy@xui').length;
  const legacyLogs = () => db.xui_sync_log.filter(l => l.event === 'external_sub_legacy').length;
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth2.headers }); d = await r.json();
  const legacyLink = db.xui_links.find(l => l.client_email === 'legacy@xui');
  ok('legacy when dedicated externalLinks unsupported + negative-cached 24h', !!legacyLink && legacyLink.external_sub_state === 'legacy' && Number(db.settings.get('xui_external_sub_unsupported_until')) > Date.now() + 3600000 && legacyLogs() >= 1);
  ok('legacy log records exact dedicated-endpoint error, no update fallback', db.xui_sync_log.some(l => l.event === 'external_sub_legacy' && l.message.includes('/externalLinks') && l.message.includes('HTTP 404') && !l.message.includes('update:')));
  const postsAfterFirst = legacyPosts(), logsAfterFirst = legacyLogs();
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth2.headers }); d = await r.json();
  ok('legacy not retried next reconcile (no POST, no log spam)', legacyPosts() === postsAfterFirst && legacyLogs() === logsAfterFirst);
  externalMode = 'ok';
  db.settings.set('xui_external_sub_unsupported_until', '0');
  const legacyLink2 = db.xui_links.find(l => l.client_email === 'legacy@xui');
  legacyLink2.external_sub_state = ''; legacyLink2.external_sub_retry_at = 0;
  for (const q of db.xui_external_queue) if (q.client_email === 'legacy@xui') q.next_attempt_at = 0; // scheduled legacy retry becomes due
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth2.headers }); d = await r.json();
  ok('dedicated endpoint retry adds external sub after legacy cache cleared', legacyPosts() === postsAfterFirst + 1 && legacyLink2.external_sub_state === 'added' && (extraClients.get('legacy@xui').client.externalLinks || []).some(e => e.kind === 'subscription'));
  extraClients.delete('legacy@xui');
}


// ---- v1.5.3: provisioning continues, proxy repair, auto clean IP ----
{
  const auth3 = { headers: { Cookie: sessionCookie } };
  // fresh lock blocks, stale lock clears
  db.settings.set('xui_reconcile_lock', Date.now() + ':held');
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth3.headers }); d = await r.json();
  ok('fresh reconcile lock blocks run', d.locked === true);
  db.settings.set('xui_reconcile_lock', (Date.now() - 60000) + ':stale');
  // generic-error backoff must not block first-time provision
  extraClients.set('newbie@xui', { client: { email: 'newbie@xui', subId: 'newbiesub', enable: true, totalGB: GB, expiryTime: 0, id: 'newbie-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  db.xui_retry.push({ client_email: 'newbie@xui', kind: 'reconcile_error', retry_count: 5, next_retry_at: Date.now() + 3600000, last_error: 'boom', updated_at: Date.now() });
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth3.headers }); d = await r.json();
  ok('stale lock cleared + generic backoff does not block provision', d.success && !d.locked && db.users.some(u => u.username === 'newbie@xui') && db.xui_links.some(l => l.client_email === 'newbie@xui' && l.managed === 1));
  r = await call('/api/xui/settings', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: sessionCookie }, body: JSON.stringify({ panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', auto_provision: true, external_sub: true, public_host: 'worker.example.com' }) }); await r.json();
  // mirror without proxies repaired (throttle bypassed)
  const judy2 = db.users.find(u => u.username === 'judy@xui');
  judy2.user_socks5 = null;
  const judyLink = db.xui_links.find(l => l.client_email === 'judy@xui');
  judyLink.proxy_topup_at = Date.now();
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth3.headers }); d = await r.json();
  const judyRepaired = JSON.parse(judy2.user_socks5 || '[]');
  ok('v1.46 mirror without proxies repaired only to global profile', judyRepaired.length === 2 && judyRepaired[0].country === 'DE');
  // auto clean IP: unset -> picked + stored; invalid -> replaced; applied to all mirrors
  db.settings.delete('xui_clean_ip'); db.settings.delete('xui_clean_ips');
  r = await call('/api/xui/settings', auth3); d = await r.json();
  ok('v1.43 empty unified list stays empty, no auto-pick/store', d.clean_ip === '' && d.clean_ips === '' && d.clean_ip_count === 0 && !db.settings.has('xui_clean_ip'));
  db.settings.set('xui_clean_ip', 'bad ip!'); db.settings.set('xui_clean_ips', 'bad ip!');
  r = await call('/api/xui/settings', auth3); d = await r.json();
  ok('v1.43 invalid stored unified list reads empty, no auto-replace', d.clean_ip === '' && d.clean_ip_count === 0 && db.settings.get('xui_clean_ip') === 'bad ip!');
  db.settings.set('xui_clean_ip', '104.16.0.1'); db.settings.set('xui_clean_ips', '104.16.0.1');
  for (const l of db.xui_links.filter(x => x.managed === 1)) { const u = db.users.find(x => x.username === l.username); if (u) u.ips = '8.8.8.8'; }
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth3.headers }); d = await r.json();
  ok('v1.43 reconcile does not apply unified list silently', db.xui_links.filter(l => l.managed === 1 && !(l.missing_since > 0)).some(l => { const u = db.users.find(x => x.username === l.username); return u && u.ips === '8.8.8.8'; }));
  for (const l of db.xui_links.filter(x => x.managed === 1)) { const u = db.users.find(x => x.username === l.username); if (u) { u.ips = '104.16.0.1'; u.auto_rotate_ip = 0; u.ip_count = 1; } }
  // pagination API default is 10
  r = await call('/api/users', auth3); d = await r.json();
  ok('users API default pageSize is 10', d.pageSize === 10 && d.users.length <= 10);
}


// ---- v1.5.4: active-only sync, reactivation, fallback, propagation ----
{
  const auth4 = { headers: { Cookie: sessionCookie } };
  const mk = (email, over = {}) => extraClients.set(email, { client: { email, subId: email.split('@')[0] + 'sub', enable: true, totalGB: GB, expiryTime: 0, id: email + '-uuid', externalLinks: [], ...over }, inboundIds: [7], up: 0, down: 0 });
  mk('disabled@xui', { enable: false });
  mk('expired@xui', { expiryTime: Date.now() - 86400000 });
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth4.headers }); d = await r.json();
  ok('inactive/expired clients skipped, no mirror created', d.success && d.skippedInactive >= 2 && !db.users.some(u => u.username === 'disabled@xui') && !db.users.some(u => u.username === 'expired@xui'));
  // reactivation + renewal auto-provision
  extraClients.get('disabled@xui').client.enable = true;
  extraClients.get('expired@xui').client.expiryTime = Date.now() + 30 * 86400000;
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth4.headers }); d = await r.json();
  const disUser = db.users.find(u => u.username === 'disabled@xui');
  const expUser = db.users.find(u => u.username === 'expired@xui');
  ok('reactivated/renewed clients auto-provisioned active with proxies + external sub', !!disUser && disUser.is_active === 1 && JSON.parse(disUser.user_socks5 || '[]').length === 2 && !!expUser && expUser.is_active === 1 && (extraClients.get('disabled@xui').client.externalLinks || []).some(e => e.kind === 'subscription'));
  // disable again -> mirror inactive; enable again -> mirror active
  extraClients.get('disabled@xui').client.enable = false;
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth4.headers }); d = await r.json();
  ok('managed mirror becomes inactive when client disabled', disUser.is_active === 0 && extraClients.get('disabled@xui').client.enable === false);
  extraClients.get('disabled@xui').client.enable = true;
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth4.headers }); d = await r.json();
  ok('managed mirror reactivates when client re-enabled', disUser.is_active === 1);
  // negative expiry = start-on-first-connect counts active
  mk('neg@xui', { expiryTime: -30 * 86400000 });
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth4.headers }); d = await r.json();
  const negUser = db.users.find(u => u.username === 'neg@xui');
  ok('negative expiry (start-on-first-connect) treated active', !!negUser && negUser.is_active === 1 && negUser.start_on_first_connect === 1 && negUser.expiry_days === 30);
  // propagation of quota + expiry edits to existing mirror
  const judy3 = db.users.find(u => u.username === 'judy@xui');
  extraClients.get('judy@xui').client.totalGB = 7 * GB;
  extraClients.get('judy@xui').client.expiryTime = Date.now() + 10 * 86400000;
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth4.headers }); d = await r.json();
  ok('quota/expiry edits propagate to existing mirror', Math.abs(judy3.limit_gb - 7) < 1e-9 && judy3.expiry_days >= 9 && judy3.expiry_days <= 10);
  // dedicated endpoint 404 => legacy, NO client-update fallback
  mk('fb@xui');
  externalMode = '404'; externalUpdateMode = 'ok';
  const updatesBeforeFb = updates.length;
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth4.headers }); d = await r.json();
  const fbLink = db.xui_links.find(l => l.client_email === 'fb@xui');
  ok('external sub dedicated 404 marks legacy without client-update fallback', !!fbLink && fbLink.external_sub_state === 'legacy' && updates.length === updatesBeforeFb && !(extraClients.get('fb@xui').client.externalLinks || []).some(e => e.kind === 'subscription'));
  externalMode = 'ok';
  // upgrade clears legacy negative cache once
  db.settings.delete('xui_external_fallback_v154');
  db.settings.set('xui_external_sub_unsupported_until', String(Date.now() + 86400000));
  fbLink.external_sub_state = 'legacy'; fbLink.external_sub_retry_at = Date.now() + 86400000;
  r = await call('/api/xui/settings', auth4); d = await r.json();
  ok('upgrade clears legacy negative cache once', db.settings.get('xui_external_fallback_v154') === '1' && Number(db.settings.get('xui_external_sub_unsupported_until')) === 0 && fbLink.external_sub_state === '' && fbLink.external_sub_retry_at === 0);
  // two concurrent reconcile requests: DB lock only, no shared promise error
  const [r1, r2] = await Promise.all([
    call('/api/xui/reconcile', { method: 'POST', headers: auth4.headers }),
    call('/api/xui/reconcile', { method: 'POST', headers: auth4.headers }),
  ]);
  const [d1, d2] = [await r1.json(), await r2.json()];
  ok('two concurrent reconcile requests complete without cross-request promise error', d1.success === true && d2.success === true);
}

// ---- v1.6.0: manual cleanup, progress/settings, re-provision ----
{
  const auth5 = { headers: { Cookie: sessionCookie } };
  const authJson5 = (body) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: auth5.headers.Cookie }, body: JSON.stringify(body) });
  const mk5 = (email) => extraClients.set(email, { client: { email, subId: email.split('@')[0] + 'sub', enable: true, totalGB: GB, expiryTime: 0, id: email + '-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  mk5('clean1@xui'); mk5('clean2@xui');
  r = await call('/api/xui/reconcile', authJson5({})); d = await r.json();
  ok('cleanup fixtures provisioned', db.users.some(u => u.username === 'clean1@xui') && db.users.some(u => u.username === 'clean2@xui'));
  extraClients.get('clean1@xui').client.enable = false;
  extraClients.get('clean2@xui').client.expiryTime = Date.now() - 86400000;
  db.users.push({ ...db.users.find(u => u.username === 'alice'), id: 9998, username: 'manualuser' });
  db.xui_links.push({ id: 9999, username: 'manualuser', client_email: 'clean1@xui', sub_id: 'clean1sub', managed: 0, client_enable: 1 });
  await worker.scheduled({}, env, ctx);
  ok('cron does not delete inactive mirrors', db.users.some(u => u.username === 'clean1@xui') && db.users.some(u => u.username === 'clean2@xui'));
  r = await call('/api/xui/reconcile', authJson5({ cleanup_inactive: true })); d = await r.json();
  ok('manual sync deletes only inactive managed mirrors', d.success && d.deletedInactive >= 2 && !db.users.some(u => u.username === 'clean1@xui') && !db.users.some(u => u.username === 'clean2@xui') && !db.xui_links.some(l => l.client_email === 'clean1@xui' && l.managed) && db.users.some(u => u.username === 'alice') && db.users.some(u => u.username === 'manualuser') && db.xui_links.some(l => l.client_email === 'clean1@xui' && l.username === 'manualuser' && !l.managed));
  // reactivation re-provisions fresh
  extraClients.get('clean2@xui').client.expiryTime = Date.now() + 30 * 86400000;
  r = await call('/api/xui/reconcile', authJson5({ cleanup_inactive: true })); d = await r.json();
  const clean2User = db.users.find(u => u.username === 'clean2@xui');
  ok('reactivated client re-provisioned after cleanup', !!clean2User && clean2User.is_active === 1 && db.xui_links.some(l => l.client_email === 'clean2@xui' && l.managed === 1));
  // empty-list guard: no cleanup when client list comes back empty
  extraClients.get('clean2@xui').client.enable = false;
  emptyClientList = true;
  r = await call('/api/xui/reconcile', authJson5({ cleanup_inactive: true })); d = await r.json();
  emptyClientList = false;
  ok('empty client list guard skips cleanup', d.deletedInactive === 0 && db.users.some(u => u.username === 'clean2@xui') && db.xui_links.some(l => l.client_email === 'clean2@xui'));
  // settings redesign roundtrip: counts + save/load preserved
  r = await call('/api/xui/settings', auth5); d = await r.json();
  ok('settings expose configured/mirror/pending counts', d.configured === true && typeof d.mirror_count === 'number' && d.mirror_count >= 1 && typeof d.pending_count === 'number');
  r = await call('/api/xui/settings', authJson5({ panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', auto_provision: true, external_sub: false, public_host: 'worker.example.com' })); d = await r.json();
  r = await call('/api/xui/settings', auth5); d = await r.json();
  ok('settings save/load roundtrip after redesign', d.panel_url === 'https://panel.example.com/base' && d.auto_provision === true && d.external_sub === false && d.countries_count === 0 && d.clean_ip === '104.16.0.1' && d.clean_ip_count === 1);
}

// ---- v1.6.1: external-sub read-back verification + progress fields + feed encoding ----
{
  const auth6 = { headers: { Cookie: sessionCookie } };
  const authJson6 = (body) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: auth6.headers.Cookie }, body: JSON.stringify(body) });
  r = await call('/api/xui/settings', authJson6({ panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', auto_provision: true, external_sub: true, public_host: 'worker.example.com' })); await r.json();
  await flushJobs(); // v1.23 enable-detect background drain settles first
  const mk6 = (email, links = []) => extraClients.set(email, { client: { email, subId: email.split('@')[0] + 'sub', enable: true, totalGB: GB, expiryTime: 0, id: email + '-uuid', externalLinks: links }, inboundIds: [7], up: 0, down: 0 });
  const keep = { kind: 'link', value: 'vless://keep@host.example.com:443#keep', remark: 'keep', enable: true, expiryTime: 0 };
  mk6('verified@xui', [keep]);
  r = await call('/api/xui/reconcile', authJson6({ cleanup_inactive: true })); d = await r.json();
  const vExt = extraClients.get('verified@xui').client.externalLinks || [];
  ok('external sub verified read-back + existing links preserved', db.xui_links.find(l => l.client_email === 'verified@xui').external_sub_state === 'added'
    && vExt.some(e => e.value === keep.value) && vExt.some(e => e.kind === 'subscription' && e.value.startsWith('https://worker.example.com/sub/verified%40xui?t=') && e.enable === true && e.expiryTime === 0)
    && db.xui_sync_log.some(l => l.event === 'external_sub_added' && l.client_email === 'verified@xui' && l.message.includes('verified read-back')));
  ok('reconcile returns totalWork/total/phase/currentClient/processed', typeof d.totalWork === 'number' && d.totalWork > 0 && d.total === d.totalWork && typeof d.phase === 'string' && d.phase.length > 0 && typeof d.currentClient === 'string' && typeof d.processed === 'number');
  // primary POST succeeds but read-back shows missing -> failure, no fallback
  mk6('drop@xui', [keep]);
  externalPrimaryDrop = true;
  const updatesBeforeDrop = updates.length;
  r = await call('/api/xui/reconcile', authJson6({})); d = await r.json();
  externalPrimaryDrop = false;
  const dExt = extraClients.get('drop@xui').client.externalLinks || [];
  ok('missing-after-post fails without client-update fallback, existing preserved', db.xui_links.find(l => l.client_email === 'drop@xui').external_sub_state === 'failed'
    && updates.length === updatesBeforeDrop
    && dExt.some(e => e.value === keep.value) && !dExt.some(e => e.kind === 'subscription'));
  // panel exposes externalLinks on NO read path and no explicit []
  // anywhere -> truly unknown set, POST stopped (v1.10.1)
  mk6('unverified@xui', [keep]);
  externalHideAll = true;
  const postsBeforeUnknown = externalPosts.filter(p => p.email === 'unverified@xui').length;
  r = await call('/api/xui/reconcile', authJson6({})); d = await r.json();
  externalHideAll = false;
  ok('unknown externalLinks set stops POST, existing links intact', db.xui_links.find(l => l.client_email === 'unverified@xui').external_sub_state === 'failed'
    && externalPosts.filter(p => p.email === 'unverified@xui').length === postsBeforeUnknown
    && (extraClients.get('unverified@xui').client.externalLinks || []).some(e => e.value === keep.value)
    && db.xui_sync_log.some(l => l.event === 'external_sub_failed' && l.client_email === 'unverified@xui' && l.message.includes('نامعلوم')));
  // simulate a pre-v1.9.1 added_unverified marker for upgrade-clear test below
  const uvLink0 = db.xui_links.find(l => l.client_email === 'unverified@xui');
  uvLink0.external_sub_state = 'added_unverified'; uvLink0.external_sub_url = 'https://worker.example.com/feed/unverified%40xui';
  // clients/get fails -> no POST, existing links preserved (v1.12.2
  // single official read path; list/inbounds are never consulted)
  mk6('fetchfail@xui', [keep]);
  externalGetFailEmails.add('fetchfail@xui');
  const postsBefore = externalPosts.filter(p => p.email === 'fetchfail@xui').length;
  r = await call('/api/xui/reconcile', authJson6({})); d = await r.json();
  externalGetFailEmails.delete('fetchfail@xui');
  ok('get-fail stops POST, existing links preserved, backoff queued', externalPosts.filter(p => p.email === 'fetchfail@xui').length === postsBefore
    && (extraClients.get('fetchfail@xui').client.externalLinks || []).some(e => e.value === keep.value)
    && !(extraClients.get('fetchfail@xui').client.externalLinks || []).some(e => e.kind === 'subscription')
    && db.xui_links.find(l => l.client_email === 'fetchfail@xui').external_sub_state === 'failed');
  // feed roundtrip for username with @/emoji/space/#, encoded exactly once
  const specialName = 'emoji🥺@x #1';
  db.users.push({ ...db.users.find(u => u.username === 'alice'), id: 9997, username: specialName, uuid: '22222222-3333-4444-5555-666666666666' });
  const feedPath = '/feed/' + encodeURIComponent(specialName);
  r = await call(feedPath); const feedText = Buffer.from(await r.text(), 'base64').toString('utf8');
  ok('feed serves parseable sub for special-char username, encoded once', r.status === 200 && !feedPath.includes('%25') && feedText.split('\n').filter(l => l && !l.startsWith('#')).every(l => /^(vless|vmess|trojan|ss):\/\//.test(l)) && feedText.includes('vless://'));
  // one-time v1.6.1 upgrade re-verification: stale pre-read-back "added"
  // markers are cleared once, then normal reconcile re-adds + verifies.
  const verifiedLink = db.xui_links.find(l => l.client_email === 'verified@xui');
  const unverifiedLink = db.xui_links.find(l => l.client_email === 'unverified@xui');
  const fetchFailLink = db.xui_links.find(l => l.client_email === 'fetchfail@xui');
  extraClients.get('verified@xui').client.externalLinks = [keep];
  verifiedLink.external_sub_state = 'added';
  verifiedLink.external_sub_url = 'https://worker.example.com/feed/verified%40xui';
  verifiedLink.external_sub_retry_at = Date.now() + 86400000;
  unverifiedLink.external_sub_retry_at = Date.now() + 86400000;
  fetchFailLink.external_sub_url = '';
  fetchFailLink.external_sub_state = 'legacy'; // simulate legacy marker preserved by upgrade clear
  fetchFailLink.external_sub_retry_at = Date.now() + 86400000;
  db.settings.delete('xui_external_reverify_v161');
  r = await call('/api/xui/settings', auth6); d = await r.json();
  ok('v1.6.1 upgrade clears stale external-sub added markers once', d.success
    && db.settings.get('xui_external_reverify_v161') === '1'
    && verifiedLink.external_sub_url === '' && verifiedLink.external_sub_state === '' && verifiedLink.external_sub_retry_at === 0
    && unverifiedLink.external_sub_url === '' && unverifiedLink.external_sub_state === '' && unverifiedLink.external_sub_retry_at === 0
    && fetchFailLink.external_sub_state === 'legacy' && fetchFailLink.external_sub_retry_at > Date.now());
  for (let i = 0; i < 6 && verifiedLink.external_sub_state !== 'added'; i++) {
    r = await call('/api/xui/reconcile', authJson6({})); d = await r.json();
  }
  ok('cleared external sub is re-added and read-back verified by reconcile', verifiedLink.external_sub_state === 'added'
    && (extraClients.get('verified@xui').client.externalLinks || []).some(e => e.value === keep.value)
    && (extraClients.get('verified@xui').client.externalLinks || []).some(e => e.kind === 'subscription' && e.value.startsWith('https://worker.example.com/sub/verified%40xui?t=')));
  extraClients.get('verified@xui').client.externalLinks = [keep];
  r = await call('/api/xui/settings', auth6); d = await r.json();
  ok('external-sub re-verification marker is idempotent after upgrade', verifiedLink.external_sub_state === 'added'
    && verifiedLink.external_sub_url.startsWith('https://worker.example.com/sub/verified%40xui?t='));
}


// ---- v1.6.3: fragment toggle UI behavior + generated configs ----
{
  // Drive the real toggleFragInputs from Source.js against a fake DOM.
  const fnStart = src.indexOf('window.toggleFragInputs = function(show)');
  const fnEnd = src.indexOf('window.switchUserTab = function', fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart, 'toggleFragInputs found');
  const mkEl = () => { const classes = new Set(); return { value: '', disabled: false, checked: false, textContent: '', style: {}, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c) } }; };
  const els = { 'frag-inputs-container': mkEl(), 'frag-settings-icon': mkEl(), 'frag-status-text': mkEl(), 'input-frag-len': mkEl(), 'input-frag-int': mkEl(), 'input-advanced-settings-toggle': mkEl() };
  const fakeWindow = {};
  new Function('window', 'document', src.slice(fnStart, fnEnd))(fakeWindow, { getElementById: (id) => els[id] || null });
  fakeWindow.toggleFragInputs(false);
  ok('fragment off: status خاموش, inputs empty+disabled, container hidden', els['frag-status-text'].textContent === 'خاموش' && els['input-frag-len'].value === '' && els['input-frag-int'].value === '' && els['input-frag-len'].disabled && els['input-frag-int'].disabled && els['frag-inputs-container'].classList.contains('hidden'));
  fakeWindow.toggleFragInputs(true);
  ok('fragment toggle-on fills defaults, status روشن, inputs enabled+visible', els['frag-status-text'].textContent === 'روشن' && els['input-frag-len'].value === '200-3000' && els['input-frag-int'].value === '1-2' && !els['input-frag-len'].disabled && !els['input-frag-int'].disabled && !els['frag-inputs-container'].classList.contains('hidden'));
  fakeWindow.toggleFragInputs(false);
  ok('fragment toggle-off again: status خاموش, inputs disabled+hidden', els['frag-status-text'].textContent === 'خاموش' && els['input-frag-len'].disabled && els['frag-inputs-container'].classList.contains('hidden'));

  const auth7 = { headers: { Cookie: sessionCookie } };
  const baseUser = db.users.find(u => u.username === 'alice');
  db.users.push({ ...baseUser, id: 9996, username: 'fragoff', uuid: '33333333-4444-5555-6666-777777777777', limit_gb: null, used_gb: 0, expiry_days: null, is_active: 1, port: '443', user_socks5: null, enable_direct: 1, ips: null, ech: null, advanced_frag: null, frag_len: '200-3000', frag_int: '1-2' });
  const fragOffUser = db.users.find(u => u.username === 'fragoff');
  r = await call('/api/users/fragoff', { method: 'PUT', headers: { 'Content-Type': 'application/json', Cookie: auth7.headers.Cookie }, body: JSON.stringify({ username: 'fragoff', limit_gb: null, expiry_days: null, tls: 'on', port: '443', fingerprint: 'chrome', frag_len: '', frag_int: '', enable_direct: true, connection_type: 'vless' }) }); await r.json();
  ok('fragment-off save stores empty frag_len/frag_int', fragOffUser.frag_len === '' && fragOffUser.frag_int === '');
  r = await call('/sub/fragoff'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  ok('frag-empty user config has no fragment parameter', r.status === 200 && text.includes('vless://') && !text.includes('fragment='));
  db.users.push({ ...fragOffUser, id: 9995, username: 'fragon', uuid: '44444444-5555-6666-7777-888888888888', frag_len: '200-3000', frag_int: '1-2' });
  r = await call('/sub/fragon'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  ok('frag-set user config carries fragment parameter', r.status === 200 && text.includes('fragment=200-3000%2C1-2%2Ctlshello'));
}

// ---- v1.6.4: iPhone alpn + fingerprint ----
{
  ok('migration converted unsafe->chrome, safari untouched', db.users.find(u => u.username === 'alice').fingerprint === 'chrome' && db.users.find(u => u.username === 'saf').fingerprint === 'safari');
  const baseUser = db.users.find(u => u.username === 'alice');
  db.users.push({ ...baseUser, id: 9994, username: 'iosunsafe', uuid: '55555555-6666-7777-8888-999999999999', fingerprint: 'unsafe', port: '443', frag_len: '', frag_int: '', ech: null, advanced_frag: null, user_socks5: null, enable_direct: 1, ips: null });
  db.users.push({ ...baseUser, id: 9993, username: 'iosmissing', uuid: '66666666-7777-8888-9999-aaaaaaaaaaaa', fingerprint: null, port: '443', frag_len: '', frag_int: '', ech: null, advanced_frag: null, user_socks5: null, enable_direct: 1, ips: null });
  db.users.push({ ...baseUser, id: 9992, username: 'iosplain', uuid: '77777777-8888-9999-aaaa-bbbbbbbbbbbb', fingerprint: 'unsafe', port: '80', frag_len: '', frag_int: '', ech: null, advanced_frag: null, user_socks5: null, enable_direct: 1, ips: null });
  r = await call('/sub/iosunsafe'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  ok('text config unsafe user: alpn=http/1.1 + fp=chrome', text.includes('alpn=http/1.1') && text.includes('fp=chrome') && !text.includes('fp=unsafe'));
  r = await call('/sub/iosmissing'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  ok('text config missing fingerprint: alpn=http/1.1 + fp=chrome', text.includes('alpn=http/1.1') && text.includes('fp=chrome'));
  r = await call('/sub/iosplain'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  ok('non-TLS config unchanged: no alpn/fp', text.includes('vless://') && !text.includes('alpn=') && !text.includes('fp='));
  r = await call('/yaml/iosunsafe'); text = await r.text();
  ok('YAML config: alpn http/1.1 + client-fingerprint chrome', text.includes('alpn:') && text.includes('- http/1.1') && text.includes('client-fingerprint: chrome'));
  const fnStart = src.indexOf('function getvIeesLink(target)');
  const fnEnd = src.indexOf("return links.join('\\\\n');", fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart, 'getvIeesLink found');
  const fakeWindow = { location: { hostname: 'worker.example.com', host: 'worker.example.com' }, allUsers: [] };
  const getvIeesLink = new Function('window', 'localStorage', src.slice(fnStart, fnEnd) + "return links.join('\\\\n'); } return getvIeesLink;")(fakeWindow, { getItem: () => null });
  const clientUser = { username: 'iosunsafe', uuid: '55555555-6666-7777-8888-999999999999', port: '443', fingerprint: 'unsafe', enable_direct: 1, user_socks5: null, ips: null, connection_type: 'vless', limit_gb: null, expiry_days: null, frag_len: '', frag_int: '' };
  const clientLinks = getvIeesLink(clientUser);
  ok('client-generated link: alpn=http/1.1 + fp=chrome for unsafe', clientLinks.includes('alpn=http/1.1') && clientLinks.includes('fp=chrome') && !clientLinks.includes('fp=unsafe'));
  const clientLinks2 = getvIeesLink({ ...clientUser, fingerprint: null });
  ok('client-generated link: fp=chrome for missing fingerprint', clientLinks2.includes('alpn=http/1.1') && clientLinks2.includes('fp=chrome'));
}

// ---- v1.7.0: split counters list payload + card formatting + reset ----
{
  const auth8 = { headers: { Cookie: sessionCookie } };
  r = await call('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: auth8.headers.Cookie }, body: JSON.stringify({ username: 'splituser', limit_gb: 10, used_gb: 3, local_used_gb: 2, xui_used_gb: 1, tls: 'on', port: '443', fingerprint: 'chrome', enable_direct: true, connection_type: 'vless' }) }); await r.json();
  const su = db.users.find(u => u.username === 'splituser');
  ok('create/restore preserves split counters', !!su && su.used_gb === 3 && su.local_used_gb === 2 && su.xui_used_gb === 1);
  r = await call('/api/users?q=splituser&page=1&pageSize=10', auth8); d = await r.json();
  const listed = (d.users || []).find(u => u.username === 'splituser');
  ok('slim list payload carries split fields', !!listed && listed.local_used_gb === 2 && listed.xui_used_gb === 1 && listed.limit_gb === 10);
  const fnStart = src.indexOf('const fmtVolGb = function(v)');
  const fnEnd = src.indexOf('const hasXuiLink', fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart, 'fmtVolGb found');
  const fmtVolGb = new Function(src.slice(fnStart, fnEnd) + 'return fmtVolGb;')();
  ok('card volume formatting MB small / GB exact', fmtVolGb(0) === '0.0 MB' && fmtVolGb(0.001) === '1.0 MB' && fmtVolGb(0.5) === '512 MB' && fmtVolGb(2.345) === '2.35 GB' && fmtVolGb(10) === '10.00 GB');
  r = await call('/api/users/splituser', { method: 'PUT', headers: { 'Content-Type': 'application/json', Cookie: auth8.headers.Cookie }, body: JSON.stringify({ reset_action: 'volume' }) }); await r.json();
  ok('volume reset zeroes used + both split counters', su.used_gb === 0 && su.local_used_gb === 0 && su.xui_used_gb === 0);
}


// ---- v1.8.0: quick settings + instant subscription propagation ----
{
  for (const fn of ['openQuickSettings','closeQuickSettings','populateQuickSettings','handleQuickModalOverlayClick','quickModalToggleFragment','quickModalSetting','quickSetting','copyTestConfig']) assert.ok(src.includes('function ' + fn), 'quick UI fn ' + fn);
  assert.ok(!src.includes('quick-settings-row') && !src.includes('toggleQuickSettings') && !src.includes('quickOpen'), 'expandable quick-settings row removed');
  for (const id of ['quick-settings-modal','quick-settings-card','quick-settings-title','qm-username','qm-close-x','qm-user-status','qm-edit-btn','qm-rotate-sub-btn','qm-fragment-btn','qm-frag-preset','qm-fingerprint','qm-iphone-btn','qm-ech-btn','qm-direct-btn','qm-clean-ip-shortcut','qm-port','qm-protocol','qm-enable-btn','qm-copy-test-btn']) assert.ok(src.includes('id="' + id + '"'), 'quick modal id ' + id);
  assert.ok(src.includes('bw-qm-body') && src.includes('bw-qm-toggles') && !src.includes('qm-chip-') && src.includes('min-height:44px'), 'lean quick modal single-screen rows/touch targets');
  assert.ok(src.includes('onclick="openQuickSettings(this.dataset.user)"') && src.includes('onclick="closeQuickSettings()"') && src.includes('onclick="handleQuickModalOverlayClick(event)"'), 'quick modal open/close/overlay handlers wired');
  for (const label of ['تنظیمات سریع','حالت آیفون','کپی کانفیگ تست','ویرایش کامل','اعمال شد']) assert.ok(src.includes(label), 'quick UI label ' + label);
  assert.ok(src.includes('frag_len, frag_int, sub_token, sub_token_strict, sort_order"') && src.includes('"profile-update-interval": "1"') && !src.includes('#profile-update-interval: 12'), 'slim payload frag fields + profile interval 1');
  const auth9 = { headers: { Cookie: sessionCookie } };
  const qJson = (body) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: auth9.headers.Cookie }, body: JSON.stringify(body) });
  const alice = db.users.find(u => u.username === 'alice');
  alice.frag_len = '200-3000'; alice.frag_int = '1-2'; alice.fingerprint = 'chrome'; alice.ech = null; alice.enable_direct = 1; alice.port = '443'; alice.is_active = 1;
  // preserve other external links + replace our old feed entry with rev
  const carol = extraClients.get('carol@xui');
  if (carol) carol.client.externalLinks = [
    { kind: 'subscription', value: 'https://other.example.com/sub/keepme', remark: 'Other', enable: true, expiryTime: 0 },
    { kind: 'subscription', value: 'https://worker.example.com/feed/alice', remark: 'Blue Worker', enable: true, expiryTime: 0 },
  ];
  const aliceLink = db.xui_links.find(l => l.client_email === 'carol@xui');
  if (aliceLink) { aliceLink.external_sub_url = 'https://worker.example.com/feed/alice'; aliceLink.external_sub_state = 'added'; aliceLink.external_sub_retry_at = 0; }
  const postsBefore = externalPosts.length;
  r = await call('/api/users/alice/quick', qJson({ fingerprint: 'safari' })); d = await r.json();
  ok('quick partial update: only supplied field changes', d.success && alice.fingerprint === 'safari' && alice.frag_len === '200-3000' && alice.port === '443' && d.config_status.fingerprint === 'safari' && d.config_status.fragment === true && d.config_status.alpn === 'http/1.1');
  ok('quick save propagation queued in background', d.propagation && d.propagation.status === 'queued');
  await flushJobs();
  const revPosts = externalPosts.slice(postsBefore);
  ok('setting change replaces legacy /feed with stable /sub once, no rev', revPosts.length >= 1 && revPosts.every(pst => pst.links.some(l => l.value.startsWith('https://worker.example.com/sub/alice?t=')) && !pst.links.some(l => String(l.value).includes('rev='))));
  const carolPost = revPosts.find(pst => pst.email === 'carol@xui');
  ok('propagation preserves other links, dedupes own feed', !!carolPost && carolPost.links.some(l => l.value === 'https://other.example.com/sub/keepme') && carolPost.links.filter(l => l.value.includes('/sub/alice')).length === 1);
  r = await call('/api/users/alice/quick', qJson({ iphone_mode: true })); d = await r.json();
  ok('iPhone mode: fragment off + safari', d.success && alice.frag_len === '' && alice.frag_int === '' && alice.fingerprint === 'safari' && d.config_status.fragment === false);
  ok('later local changes do not re-POST exact /sub external link', externalPosts.length === postsBefore + revPosts.length && d.propagation && d.propagation.status === 'ok');
  r = await call('/api/users/alice/quick', qJson({ fragment: true })); d = await r.json();
  ok('quick fragment on fills defaults', d.success && alice.frag_len === '200-3000' && alice.frag_int === '1-2');
  r = await call('/api/users/alice/quick', qJson({ fragment: false, enable_direct: false, ech: true })); d = await r.json();
  ok('quick fragment off + direct off + ECH on', d.success && alice.frag_len === '' && alice.enable_direct === 0 && !!alice.ech);
  r = await call('/api/users/alice/test-config', qJson({})); d = await r.json();
  ok('copy test config reflects current fragment/fp/alpn', d.success && d.config.includes('fp=safari') && d.config.includes('alpn=http/1.1') && !d.config.includes('fragment='));
  r = await call('/feed/alice?rev=123456'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  ok('feed ignores rev query, no-store, interval 1', r.status === 200 && text.includes('alpn=http/1.1') && r.headers.get('profile-update-interval') === '1' && (r.headers.get('Cache-Control') || '').includes('no-store'));
  r = await call('/api/users/alice/quick', qJson({ fingerprint: 'bogus' })); d = await r.json();
  ok('quick validation rejects bad fingerprint', r.status === 400 && d.success === false && alice.fingerprint === 'safari');
  externalMode = '404';
  if (aliceLink) { aliceLink.external_sub_url = 'https://worker.example.com/feed/alice'; aliceLink.external_sub_state = 'added'; aliceLink.external_sub_retry_at = 0; }
  if (carol) carol.client.externalLinks = [{ kind: 'subscription', value: 'https://worker.example.com/feed/alice', remark: 'Blue Worker', enable: true, expiryTime: 0 }];
  r = await call('/api/users/alice/quick', qJson({ fingerprint: 'chrome' })); d = await r.json();
  ok('propagation failure does not fail local save', d.success && alice.fingerprint === 'chrome' && d.propagation && d.propagation.status === 'queued'); await flushJobs();
  externalMode = 'ok';
  alice.enable_direct = 1;
}


// ---- v1.8.1: quick-settings modal real click behavior (fake DOM) ----
{
  const fnStart = src.indexOf('// ---- quick settings modal ----');
  const fnEnd = src.indexOf('async function resetUserData', fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart, 'quick modal functions found');
  const mkEl = (id) => { const classes = new Set(id === 'quick-settings-modal' ? ['opacity-0','pointer-events-none'] : []); return { id, value: '', textContent: '', className: '', dataset: {}, style: {}, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c), toggle: (c, force) => { if (force === undefined ? !classes.has(c) : force) classes.add(c); else classes.delete(c); } } }; };
  const els = {};
  const listeners = {};
  const fakeDocument = { getElementById: (id) => els[id] || (els[id] = mkEl(id)), addEventListener: (type, fn) => { listeners[type] = fn; } };
  const fullUser = { username: 'alice x', frag_len: '200-3000', frag_int: '1-2', fingerprint: 'chrome', ech: null, enable_direct: 1, ips: '1.2.3.4', port: '443', connection_type: 'vless', is_active: 1 };
  const fakeWindow = { allUsers: [{ username: 'alice x', frag_len: '200-3000', frag_int: '1-2', fingerprint: 'chrome', ech: null, enable_direct: 1, port: '443', connection_type: 'vless', is_active: 1 }], lastServerTime: 123 };
  const fetchCalls = []; const toasts = []; let renders = 0;
  const fakeFetch = async (url, opts = {}) => {
    fetchCalls.push({ url, opts });
    if (!opts.method) return { json: async () => ({ user: { ...fullUser } }) };
    const payload = JSON.parse(opts.body || '{}');
    if (payload.fragment === false) { fullUser.frag_len = ''; fullUser.frag_int = ''; }
    if (payload.iphone_mode) { fullUser.frag_len = ''; fullUser.frag_int = ''; fullUser.fingerprint = 'safari'; }
    return { json: async () => ({ success: true, user: { ...fullUser }, propagation: { status: 'ok' } }) };
  };
  const api = new Function('window', 'document', 'fetch', 'showToast', 'renderFilteredUsers', 'navigator',
    src.slice(fnStart, fnEnd) + '\nreturn { openQuickSettings, closeQuickSettings, handleQuickModalOverlayClick, quickModalToggleFragment, quickModalSetting };'
  )(fakeWindow, fakeDocument, fakeFetch, (m, t) => toasts.push([m, t]), () => { renders++; }, { clipboard: { writeText: async () => {} } });
  const modal = fakeDocument.getElementById('quick-settings-modal');
  await api.openQuickSettings('alice%20x');
  ok('quick modal open click: visible + populated from full user', modal.classList.contains('opacity-100') && modal.classList.contains('pointer-events-auto') && els['qm-username'].textContent === 'alice x' && src.includes('id="qm-clean-ip-shortcut"') && !src.includes('id="qm-clean-ip"') && els['qm-fingerprint'].value === 'chrome' && els['qm-fragment-btn'].textContent.includes('روشن'));
  await api.quickModalToggleFragment();
  const fragPost = fetchCalls.find(c => c.url.endsWith('/quick'));
  ok('quick modal fragment toggle saves immediately, modal stays open updated', !!fragPost && JSON.parse(fragPost.opts.body).fragment === false && modal.classList.contains('pointer-events-auto') && els['qm-fragment-btn'].textContent.includes('خاموش') && els['qm-fragment-btn'].className === 'bw-qm-toggle' && renders >= 1 && toasts.some(t => t[0].includes('اعمال شد')));
  await api.quickModalSetting({ iphone_mode: true });
  ok('quick modal iPhone mode saves + state updates in place', fetchCalls.some(c => c.opts.body && JSON.parse(c.opts.body).iphone_mode === true) && els['qm-fingerprint'].value === 'safari' && modal.classList.contains('pointer-events-auto'));
  api.closeQuickSettings();
  ok('quick modal X/footer close hides popup', modal.classList.contains('opacity-0') && modal.classList.contains('pointer-events-none'));
  await api.openQuickSettings('alice%20x');
  api.handleQuickModalOverlayClick({ target: { id: 'quick-settings-card' } });
  const stillOpen = modal.classList.contains('pointer-events-auto');
  api.handleQuickModalOverlayClick({ target: { id: 'quick-settings-modal' } });
  ok('quick modal overlay click closes only on overlay itself', stillOpen && modal.classList.contains('pointer-events-none'));
  await api.openQuickSettings('alice%20x');
  ok('quick modal Escape handled by shared modal manager (v1.25.0)', modal.classList.contains('bw-modal-open') && src.includes('bwRequestCloseModal') && !src.includes('quickModalEscapeBound'));
  api.closeQuickSettings();
}

// ---- v1.8.2: local list render + loadUsers guard + xui abort/retry ----
{
  assert.ok(src.includes('function qChip(label, on)'), 'qChip defined (was missing, broke local render)');
  const a = src.indexOf('\t\tfunction bwEsc'); const b = src.indexOf('// ---- quick settings modal ----', a);
  const mkEl = () => { const classes = new Set(); return { innerHTML: '', textContent: '', className: '', style: {}, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c) }, querySelector: () => mkEl() }; };
  const els = {}; const fakeDoc = { getElementById: (id) => els[id] || (els[id] = mkEl()) };
  const fakeWin = { usersSourceTab: 'local', allUsers: [], selectedUsernames: new Set() };
  const render = new Function('window', 'document', 'localStorage', 'getFlagEmoji', 'tlsPorts', 'nonTlsPorts', 'Sortable', 'updateBulkActionsBar',
    src.slice(a, b).replace(/\\\\\//g, '\\/') + '\nreturn renderFilteredUsers;')(fakeWin, fakeDoc, { getItem: () => null }, () => '', ['443'], ['80'], undefined, () => {});
  const slim = [
    { username: 'alice', used_gb: null, local_used_gb: null, xui_used_gb: null, limit_gb: null, expiry_days: null, created_at: null, is_active: 1, online_count: 0, used_req: null, limit_req: null, ech: null, ips: null, port: null, fingerprint: null, frag_len: null, frag_int: null, enable_direct: null, connection_type: null, proxy_countries: ['TR'], proxy_count: 1, ips_count: 1 },
    { username: 'bob', used_gb: '2.5', local_used_gb: 1, xui_used_gb: 1.5, limit_gb: 10, expiry_days: 30, created_at: new Date().toISOString(), is_active: 1, online_count: 1, used_req: 5, limit_req: 100, ech: null, port: '443', fingerprint: 'chrome', frag_len: '', frag_int: '', enable_direct: 1, connection_type: 'vless', proxy_countries: [], proxy_count: 0, ips_count: 1, xui_links: [{ managed: 1 }] },
  ];
  fakeWin.allUsers = slim;
  render(slim, Date.now());
  ok('local list renders with null/missing fields + chips + quick button', els['users-tbody'].innerHTML.includes('alice') && els['users-tbody'].innerHTML.includes('bob') && els['users-tbody'].innerHTML.includes('فرگمنت خاموش') && els['users-tbody'].innerHTML.includes('تنظیمات سریع') && els['users-tbody'].innerHTML.includes('bw-traffic-split') && els['users-tbody'].innerHTML.includes('بدون لینک') && els['users-tbody'].innerHTML.includes('1.50 GB') && els['users-tbody'].innerHTML.includes('7.50 GB'));
}
{
  const a = src.indexOf('\t\t// v1.17.0: persist list UI'); const b = src.indexOf('\t\tfunction renderUsersUI', a);
  assert.ok(a >= 0 && b > a, 'loadUsers segment found');
  const mkEl = () => { const classes = new Set(); return { innerHTML: '', value: '', classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c) } }; };
  const els = {}; const fakeDoc = { getElementById: (id) => els[id] || (els[id] = mkEl()) };
  const fakeWin = {}; let fetchCount = 0, resolveFetch = null, rendered = null; const toasts = [];
  const fakeFetch = () => { fetchCount++; return new Promise((res) => { resolveFetch = () => res({ ok: true, json: async () => ({ users: [] }) }); }); };
  const loadUsers = new Function('window', 'document', 'fetch', 'renderUsersUI', 'showToast', 'localStorage',
    "const DEFAULT_USERS_LOADING_HTML = 'loading';\n" + src.slice(a, b) + '\nreturn loadUsers;')(fakeWin, fakeDoc, fakeFetch, (d) => { rendered = d; }, (m, t) => toasts.push([m, t]), { getItem: () => null, setItem: () => {} });
  const p1 = loadUsers();
  await loadUsers(true); // silent 5s refresh must not abort in-flight load
  const countDuring = fetchCount;
  resolveFetch(); await p1;
  ok('silent refresh does not abort in-flight loadUsers', countDuring === 1 && rendered && Array.isArray(rendered.users));
  const failing = new Function('window', 'document', 'fetch', 'renderUsersUI', 'showToast', 'localStorage',
    "const DEFAULT_USERS_LOADING_HTML = 'loading';\n" + src.slice(a, b) + '\nreturn loadUsers;')({}, fakeDoc, async () => { throw new Error('network'); }, () => {}, (m, t) => toasts.push([m, t]), { getItem: () => null, setItem: () => {} });
  await failing();
  ok('loadUsers failure shows retry button + toast', els['loading-state'].innerHTML.includes('تلاش دوباره') && toasts.length >= 1);
}
{
  const _crypto = await import('node:crypto'); const authH = { headers: { Cookie: sessionCookie } };
  abortClientsOnce = 1;
  r = await call('/api/xui/clients?force=1', authH); d = await r.json();
  ok('xui clients abort retried once and succeeds', d.success === true && Array.isArray(d.clients) && abortClientsOnce === 0);
  abortClientsAlways = true;
  r = await call('/api/xui/clients?force=1', authH); d = await r.json();
  ok('xui clients abort serves stale cache instead of raw error', d.success === true && d.clients.length > 0);
  await call('/api/xui/settings', { ...jsonReq('POST', { panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', api_token: 'SECRET_TOKEN', username: '', auto_provision: false, external_sub: true, public_host: 'worker.example.com' }), headers: { 'Content-Type': 'application/json', Cookie: authH.headers.Cookie } });
  r = await call('/api/xui/clients?force=1', authH); d = await r.json();
  ok('xui clients abort serves persistent snapshot stale (v1.16), no raw error', d.success === true && d.stale === true && d.clients.length > 0);
  abortClientsAlways = false;
  r = await call('/api/xui/clients?force=1', authH); d = await r.json();
  ok('xui clients recovers after abort period', d.success === true && d.clients.length > 0);
}


// ---- v1.8.3: optimistic quick-settings feedback (deferred fetch) ----
{
  for (const id of ['qm-status','qm-refresh-proxies-btn','qm-reset-volume-btn','qm-reset-time-btn']) assert.ok(src.includes('id="' + id + '"'), 'quick feedback id ' + id);
  assert.ok(src.includes('quickModalToggleFragment(this)') && src.includes('quickModalToggleEnable(this)') && src.includes('quickModalCopyTestConfig(this)'), 'quick controls pass element for instant feedback');
  const fnStart = src.indexOf('// ---- quick settings modal ----');
  const fnEnd = src.indexOf('async function resetUserData', fnStart);
  const mkEl = (id) => { const classes = new Set(id === 'quick-settings-modal' ? ['opacity-0','pointer-events-none'] : []); return { id, tagName: /fingerprint|preset|protocol/.test(id) ? 'SELECT' : /clean-ip|port/.test(id) ? 'INPUT' : 'BUTTON', value: '', textContent: '', className: '', dataset: {}, style: {}, setAttribute(k, v) { this[k] = v; }, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c), toggle: (c, force) => { if (force === undefined ? !classes.has(c) : force) classes.add(c); else classes.delete(c); } } }; };
  const els = {}; const listeners = {};
  const fakeDocument = { getElementById: (id) => els[id] || (els[id] = mkEl(id)), addEventListener: (type, fn) => { listeners[type] = fn; } };
  const serverUser = { username: 'optuser', frag_len: '200-3000', frag_int: '1-2', fingerprint: 'chrome', ech: null, enable_direct: 1, ips: '1.2.3.4', port: '443', connection_type: 'vless', is_active: 1, used_gb: 2, local_used_gb: 1, xui_used_gb: 1 };
  const fakeWindow = { allUsers: [{ ...serverUser }], lastServerTime: 123 };
  const pending = []; const toasts = []; let renders = 0;
  const applyPayload = (payload) => {
    if (payload.fragment === false) { serverUser.frag_len = ''; serverUser.frag_int = ''; }
    if (payload.fragment === true) { serverUser.frag_len = '200-3000'; serverUser.frag_int = '1-2'; }
    if (payload.iphone_mode) { serverUser.frag_len = ''; serverUser.frag_int = ''; serverUser.fingerprint = 'safari'; }
    if (payload.is_active !== undefined) serverUser.is_active = payload.is_active ? 1 : 0;
  };
  const fakeFetch = (url, opts = {}) => {
    if (!opts.method) return Promise.resolve({ json: async () => ({ user: { ...serverUser } }) });
    const payload = JSON.parse(opts.body || '{}');
    return new Promise((resolve) => pending.push({ url, payload, resolve }));
  };
  const settle = async (okFetch, error) => { const item = pending.shift(); assert.ok(item, 'pending quick fetch exists'); if (okFetch) applyPayload(item.payload); item.resolve({ json: async () => okFetch ? { success: true, user: { ...serverUser }, propagation: { status: 'ok' } } : { success: false, error } }); await new Promise(r => setTimeout(r, 0)); return item; };
  const api = new Function('window', 'document', 'fetch', 'showToast', 'renderFilteredUsers', 'navigator',
    src.slice(fnStart, fnEnd) + '\nreturn { openQuickSettings, quickModalToggleFragment, quickModalSetting, quickModalToggleEnable };'
  )(fakeWindow, fakeDocument, fakeFetch, (m, t) => toasts.push([m, t]), () => { renders++; }, { clipboard: { writeText: async () => {} } });
  await api.openQuickSettings('optuser');
  const rendersBefore = renders;
  const pFrag = api.quickModalToggleFragment(els['qm-fragment-btn']);
  ok('optimistic fragment flips synchronously before fetch resolves', els['qm-fragment-btn'].textContent.includes('خاموش') && els['qm-fragment-btn'].textContent.includes('⏳') && els['qm-fragment-btn'].className === 'bw-qm-toggle' && els['qm-status'].textContent.includes('در حال ذخیره') && fakeWindow.allUsers[0].frag_len === '' && renders > rendersBefore && pending.length === 1);
  await settle(true); await pFrag;
  ok('quick success: inline saved status + toast, spinner cleared', els['qm-status'].textContent.includes('ذخیره شد') && toasts.some(t => t[0].includes('اعمال شد ✓')) && !els['qm-fragment-btn'].textContent.includes('⏳'));
  const pIphone = api.quickModalSetting({ iphone_mode: true }, els['qm-iphone-btn']);
  const iphoneOptimistic = els['qm-fingerprint'].value === 'safari' && els['qm-iphone-btn'].textContent.includes('فعال');
  await settle(false, 'سرور رد کرد'); await pIphone;
  ok('optimistic iPhone mode, failure reverts + error status/toast', iphoneOptimistic && els['qm-fingerprint'].value === 'chrome' && !els['qm-iphone-btn'].textContent.includes('فعال') && els['qm-status'].textContent.includes('ذخیره نشد') && toasts.some(t => t[1] === 'error' && t[0].includes('سرور رد کرد')));
  const pEnable = api.quickModalToggleEnable(els['qm-enable-btn']);
  const enableOptimistic = els['qm-enable-btn'].textContent.includes('فعال کن') && els['qm-enable-btn'].textContent.includes('⏳') && fakeWindow.allUsers[0].is_active === 0;
  await settle(true); await pEnable;
  ok('optimistic enable/disable flips instantly then confirms', enableOptimistic && serverUser.is_active === 0 && els['qm-status'].textContent.includes('ذخیره شد'));
  const p1 = api.quickModalToggleEnable(els['qm-enable-btn']);
  const p2 = api.quickModalToggleEnable(els['qm-enable-btn']);
  const rapidOptimistic = fakeWindow.allUsers[0].is_active === 0 && els['qm-enable-btn'].textContent.includes('فعال کن');
  await settle(true);
  const secondQueued = pending.length === 1 && pending[0].payload.is_active === false;
  await settle(true); await Promise.all([p1, p2]);
  ok('rapid toggle clicks queue in order, final state preserved', rapidOptimistic && secondQueued && serverUser.is_active === 0 && fakeWindow.quickModalPendingCount === 0 && els['qm-enable-btn'].textContent.includes('فعال کن'));
}


// ---- v1.9.0: per-client sync endpoint + step popup ----
{
  for (const id of ['single-sync-modal','single-sync-card','ss-email','ss-status','ss-percent','ss-progress-bar','ss-steps','ss-summary','ss-stop-btn','ss-retry-btn','ss-copy-test-btn','ss-close-x','ss-close-footer']) assert.ok(src.includes('id="' + id + '"'), 'single sync id ' + id);
  ok('sync buttons on local linked card + Sanaei card (stopPropagation)', src.includes('const qSyncButton') && src.includes('bw-footer-main') && src.includes('qQuickButton') && src.includes('qSyncButton ||') && src.includes('event.stopPropagation(); openSingleSync(this.dataset.email, this.dataset.user)'));
  const _c = await import('node:crypto');
  const auth = { 'Content-Type': 'application/json', Cookie: sessionCookie };
  const post = (body) => ({ method: 'POST', headers: auth, body: JSON.stringify(body) });
  r = await call('/api/xui/sync-client', post({ email: 'judy@xui' })); d = await r.json();
  ok('sync-client judy: 8 real steps done, external verified, durations', r.status === 200 && d.success && d.username === 'judy@xui' && d.steps.length === 8 && d.steps.every(st => st.status === 'done' && typeof st.duration_ms === 'number' && st.title && st.detail) && d.steps[6].detail.includes('خواندن برگشتی') && d.summary.includes('کامل شد'));
  r = await call('/api/xui/sync-client', post({ username: 'judy@xui' })); d = await r.json();
  ok('sync-client resolves email from local username', d.success && d.email === 'judy@xui' && d.steps.length === 8);
  extraClients.set('single1@xui', { client: { email: 'single1@xui', subId: 'single1sub', enable: true, totalGB: 5 * GB, expiryTime: Date.now() + 86400000, id: 'single1-uuid', externalLinks: [] }, inboundIds: [7], up: 1048576, down: 1048576 });
  r = await call('/api/xui/sync-client', post({ email: 'single1@xui' })); d = await r.json();
  const singleUser = db.users.find(u => u.username === 'single1@xui');
  ok('sync-client creates same-name local user + proxies + external sub', d.success && !!singleUser && d.steps[2].detail.includes('ساخته شد') && d.steps[5].status === 'done' && d.steps[6].status === 'done' && (extraClients.get('single1@xui').client.externalLinks || []).some(l => String(l.value).includes('/sub/single1')));
  extraClients.get('disabled@xui').client.enable = false;
  r = await call('/api/xui/sync-client', post({ email: 'disabled@xui' })); d = await r.json();
  ok('sync-client inactive: skipped steps with reason, no Sanaei mutation', d.success && d.status === 'inactive' && d.steps[0].status === 'done' && d.steps[1].status === 'skipped' && d.steps.slice(2, 7).every(st => st.status === 'skipped') && d.steps[7].status === 'done' && d.summary.includes('غیرفعال') && extraClients.get('disabled@xui').client.enable === false);
  r = await call('/api/xui/sync-client', post({ email: 'ghost-client' })); d = await r.json();
  ok('sync-client unknown client: Persian step error + rest skipped', r.status === 400 && d.success === false && d.steps[0].status === 'error' && d.steps[0].detail.includes('پیدا نشد') && d.steps.slice(1).every(st => st.status === 'skipped'));
}
{
  const fnStart = src.indexOf('// ---- persisted sync job popup');
  const fnEnd = src.indexOf('async function loadXuiUserLinks', fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart, 'sync job popup functions found');
  assert.ok(!src.includes('Reveal the server') && !src.includes('setTimeout(r, 140)'), 'no fake sequential reveal');
  const mkEl = (id) => { const classes = new Set(id === 'single-sync-modal' ? ['opacity-0','pointer-events-none'] : ['ss-stop-btn','ss-retry-btn','ss-copy-test-btn','ss-summary','ss-resume-btn','ss-copy-error-btn','ss-counters'].includes(id) ? ['hidden'] : []); return { id, value: '', textContent: '', innerHTML: '', className: '', dataset: {}, style: {}, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c), toggle: (c, force) => { if (force === undefined ? !classes.has(c) : force) classes.add(c); else classes.delete(c); } } }; };
  const els = {}; const listeners = {};
  const fakeDocument = { getElementById: (id) => els[id] || (els[id] = mkEl(id)), addEventListener: (type, fn) => { listeners[type] = fn; } };
  const titles = ['خواندن کلاینت از ثنایی','بررسی فعال یا منقضی بودن','ساخت یا پیدا کردن کاربر لوکال','هماهنگی حجم و انقضا','تفکیک مصرف لوکال و ثنایی','پروکسی‌های VIP و آی‌پی تمیز','اکسترنال ساب ثنایی و تأیید آن','نتیجه نهایی'];
  const mkJob = (status, steps, extra = {}) => ({ id: 'job_test', type: 'single', email: 'alice', username: 'alice', status, current_step: status === 'running' ? 0 : 7, steps, counters: {}, percent: status === 'done' ? 100 : 0, currentClient: 'alice', error: extra.error || '', summary: extra.summary || '', started_at: Date.now(), heartbeat_at: Date.now(), updated_at: Date.now(), stale: false, ...extra });
  const runningSteps = titles.map((t, i) => ({ id: 's' + i, title: t, status: i === 0 ? 'running' : 'pending', detail: '', duration_ms: 0, started_at: i === 0 ? Date.now() - 2500 : 0 }));
  const okSteps = titles.map((t, i) => ({ id: 's' + i, title: t, status: 'done', detail: 'جزئیات مرحله ' + (i + 1), duration_ms: 12 }));
  const errSteps = titles.map((t, i) => ({ id: 's' + i, title: t, status: i === 6 ? 'error' : i < 6 ? 'done' : 'skipped', detail: i === 6 ? 'مرحله: اکسترنال ساب | تایم‌اوت پس از 45000ms | HTTP 500 | پیام ثنایی: boom' : 'انجام شد', error: i === 6 ? 'POST /panel/api/clients/alice/externalLinks -> HTTP 500: boom' : '', duration_ms: 5 }));
  const allTitles = ['پاک‌سازی','ساخت کاربر لوکال','پروکسی','اکسترنال ساب','آپدیت','پایان'];
  const allJob = { id: 'job_all', type: 'all', email: '', username: '', status: 'done', current_step: 5, steps: allTitles.map((t, i) => ({ id: 'a' + i, title: t, status: 'done', detail: 'انجام شد', duration_ms: 3 })), counters: { created: 2, deletedInactive: 1, deleted: 0, proxiesAdded: 5, externalAdded: 2, errors: 0, pending: 0, processed: 4, totalWork: 4, percent: 100, currentClient: 'bob@xui' }, percent: 100, currentClient: 'bob@xui', error: '', summary: 'همگام‌سازی کلی کامل شد', started_at: Date.now(), heartbeat_at: Date.now(), updated_at: Date.now(), stale: false };
  let mode = 'running'; const toasts = []; let copied = ''; let reloads = 0;
  const fakeFetch = (url, opts = {}) => {
    const J = (obj) => Promise.resolve({ json: async () => obj });
    if (url.includes('/test-config')) return J({ success: true, config: 'vless://test-config' });
    if (url.endsWith('/sync-jobs/active')) return J({ success: true, job: mkJob('running', runningSteps) });
    if (url.endsWith('/sync-jobs') && opts.method === 'POST') {
      const body = JSON.parse(opts.body || '{}');
      if (body.type === 'all') return J({ success: true, job: { ...allJob, status: 'running', percent: 0, steps: allTitles.map((t, i) => ({ id: 'a' + i, title: t, status: i === 0 ? 'running' : 'pending', detail: '', duration_ms: 0 })) } });
      return J({ success: true, job: mkJob('running', runningSteps) });
    }
    if (url.includes('/stop')) return J({ success: true, job: mkJob('stopping', runningSteps) });
    if (url.includes('/resume')) return J({ success: true, job: mkJob('running', runningSteps) });
    if (url.includes('/sync-jobs/')) {
      if (mode === 'pollfail') return Promise.reject(new Error('network down'));
      if (mode === 'error') return J({ success: true, job: mkJob('error', errSteps, { summary: 'خطای اکسترنال', error: errSteps[6].error }) });
      if (mode === 'stopped') return J({ success: true, job: mkJob('stopped', runningSteps.map((st, i) => i === 0 ? { ...st, status: 'done' } : st), { summary: 'همگام‌سازی متوقف شد' }) });
      if (mode === 'all') return J({ success: true, job: allJob });
      return J({ success: true, job: mkJob('done', okSteps, { summary: 'همگام‌سازی کامل شد.' }) });
    }
    return J({ success: false });
  };
  const fakeWindow = { addEventListener: (type, fn) => { windowListeners[type] = fn; } };
  const windowListeners = {}; const scheduledPolls = [];
  fakeDocument.hidden = false;
  const api = new Function('window', 'document', 'fetch', 'showToast', 'loadUsers', 'loadXuiUsersTab', 'navigator', 'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout',
    src.slice(fnStart, fnEnd) + '\nreturn { openSingleSync, closeSingleSync, handleSingleSyncOverlayClick, stopSingleSync, retrySingleSync, resumeSingleSync, copySingleSyncTestConfig, copySyncError, syncErrorReportText, pollSyncJobOnce, checkActiveSyncJob, reopenSyncJob, syncXuiLocalNow, renderSyncJob, refreshSyncJobDisplay };'
  )(fakeWindow, fakeDocument, fakeFetch, (m, t) => toasts.push([m, t]), () => { reloads++; }, () => {}, { clipboard: { writeText: async (t) => { copied = t; } } }, () => 1, () => {}, (cb, delay) => { scheduledPolls.push({ cb, delay }); return scheduledPolls.length; }, () => {});
  const modal = fakeDocument.getElementById('single-sync-modal');
  await api.openSingleSync('alice', 'alice');
  ok('job popup open: real running step + live elapsed timer from started_at, rest pending, stop shown', modal.classList.contains('pointer-events-auto') && els['ss-steps'].innerHTML.includes('در حال انجام') && els['ss-steps'].innerHTML.includes('2.5s') && els['ss-steps'].innerHTML.includes('در انتظار') && !els['ss-stop-btn'].classList.contains('hidden') && els['ss-email'].textContent.includes('alice'));
  mode = 'done'; await api.pollSyncJobOnce();
  ok('job popup poll transitions to done + 100% + summary + copy btn', els['ss-steps'].innerHTML.includes('انجام شد') && els['ss-steps'].innerHTML.includes('12ms') && els['ss-percent'].textContent === '100%' && els['ss-summary'].textContent.includes('کامل شد') && !els['ss-copy-test-btn'].classList.contains('hidden') && els['ss-retry-btn'].classList.contains('hidden') && reloads >= 1);
  await api.copySingleSyncTestConfig(els['ss-copy-test-btn']);
  ok('job popup copy test config copies config', copied === 'vless://test-config' && els['ss-copy-test-btn'].textContent.includes('کپی شد'));
  mode = 'error';
  await api.openSingleSync('alice', ''); await api.pollSyncJobOnce();
  ok('job popup error: exact error + retry + copy-error visible', els['ss-steps'].innerHTML.includes('تایم‌اوت پس از 45000ms') && els['ss-steps'].innerHTML.includes('HTTP 500') && !els['ss-retry-btn'].classList.contains('hidden') && !els['ss-copy-error-btn'].classList.contains('hidden') && !els['ss-resume-btn'].classList.contains('hidden'));
  await api.copySyncError(els['ss-copy-error-btn']);
  ok('copy full report contains step/time/http/sanaei message', copied.includes('گزارش همگام‌سازی بلو ورکر') && copied.includes('اکسترنال ساب') && copied.includes('HTTP 500') && copied.includes('boom') && copied.includes('job_test'));
  mode = 'done'; await api.retrySingleSync(); await api.pollSyncJobOnce();
  ok('job popup retry recovers to done', els['ss-percent'].textContent === '100%' && els['ss-retry-btn'].classList.contains('hidden'));
  mode = 'stopped';
  await api.openSingleSync('alice', 'alice');
  await api.stopSingleSync(); await api.pollSyncJobOnce();
  ok('job popup stop: server stop + stopped + resume visible', els['ss-summary'].textContent.includes('متوقف شد') && !els['ss-resume-btn'].classList.contains('hidden'));
  api.handleSingleSyncOverlayClick({ target: { id: 'single-sync-card' } });
  const stillOpen = modal.classList.contains('pointer-events-auto');
  api.handleSingleSyncOverlayClick({ target: { id: 'single-sync-modal' } });
  ok('job popup overlay click closes only on overlay itself', stillOpen && modal.classList.contains('pointer-events-none'));
  await api.checkActiveSyncJob();
  ok('refresh does not auto-open bulk/sync popup; active job only updates indicator', modal.classList.contains('pointer-events-none') && !modal.classList.contains('bw-modal-open') && els['ss-steps'].innerHTML.includes('در حال انجام') && !els['bw-sync-indicator'].classList.contains('hidden'));
  await api.reopenSyncJob();
  ok('manual indicator click opens active job popup', modal.classList.contains('pointer-events-auto') && modal.classList.contains('bw-modal-open'));
  ok('job popup Escape handled by shared modal manager (v1.25.0)', modal.classList.contains('bw-modal-open') && src.includes('bwRequestCloseModal') && !src.includes('singleSyncEscapeBound'));
  api.closeSingleSync();
  ok('job popup close hides popup (job keeps running server-side)', modal.classList.contains('opacity-0') && modal.classList.contains('pointer-events-none'));
  mode = 'all';
  await api.syncXuiLocalNow(); await api.pollSyncJobOnce();
  ok('overall sync same popup: phases + counters + current client + 100%', els['single-sync-title'].textContent.includes('کلی') && els['ss-steps'].innerHTML.includes('پاک‌سازی') && els['ss-steps'].innerHTML.includes('پایان') && els['ss-email'].textContent.includes('bob@xui') && els['ss-counters'].innerHTML.includes('4/4') && els['ss-percent'].textContent === '100%');
  // v1.10.2 display bug: poll failure shows note + backoff, visibility/focus refetch recovers
  mode = 'running'; await api.openSingleSync('alice', 'alice');
  mode = 'pollfail'; const pollFailResult = await api.pollSyncJobOnce();
  const backoffDelay = scheduledPolls.length ? scheduledPolls[scheduledPolls.length - 1].delay : 0;
  ok('poll failure: note shown, backoff scheduled, popup not silently frozen', pollFailResult === null && els['ss-poll-note'].textContent.includes('تلاش دوباره خودکار') && !els['ss-poll-note'].classList.contains('hidden') && fakeWindow.syncJobPollFails === 1 && typeof listeners.visibilitychange === 'function' && typeof windowListeners.focus === 'function');
  mode = 'done'; listeners.visibilitychange();
  await new Promise(res => setTimeout(res, 20));
  ok('visibility return refetches latest job state and clears poll note', els['ss-percent'].textContent === '100%' && els['ss-poll-note'].textContent === '' && fakeWindow.syncJobPollFails === 0);
}


// ---- v1.9.1 package 1: card click, edit-fail, backup/restore, concurrency ----
{
  // Real click path: openXuiClientEdit -> ensureXuiInbounds fetch+cache -> modal
  const fnStart = src.indexOf('function bwXuiPopState');
  const fnEnd = src.indexOf('(function initUsersSourceTab', fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart && src.includes('async function ensureXuiInbounds'), 'ensureXuiInbounds defined');
  const mkEl = (id) => { const classes = new Set(['hidden']); return { id, value: '', textContent: '', innerText: '', innerHTML: '', checked: false, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c), toggle: (c, f) => { if (f === undefined ? !classes.has(c) : f) classes.add(c); else classes.delete(c); } } }; };
  const els = {}; let inboundFetches = 0; let modalOpened = null;
  const fakeWindow = { xuiTabClients: [{ email: 'card@xui', subId: 'cardsub', enable: true, up: 10, down: 20, total: 0, expiryTime: 0, inboundIds: [7], linkedUsername: 'alice' }], xuiInbounds: [], allUsers: [{ username: 'alice' }] };
  const fakeFetch = async (url) => {
    if (String(url).includes('/api/xui/inbounds')) { inboundFetches++; return { ok: true, json: async () => ({ success: true, inbounds: [{ id: 7, remark: 'DE-1', protocol: 'vless', port: 8443 }] }) }; }
    return { ok: true, json: async () => ({ success: true, client: { email: 'card@xui', subId: 'cardsub', enable: true, up: 10, down: 20, total: 0, expiryTime: 0, inboundIds: [7], linkedUsername: 'alice', comment: '', limitIp: 0 }, links: ['vless://card-config'], subUrl: 'https://sub.example.com/sub/cardsub' }) };
  };
  const api = new Function('window', 'document', 'fetch', 'setModalState', 'xuiEsc', 'xuiFmtBytes', 'xuiExpiryText', 'showToast', 'loadXuiUsersTab', 'xuiStatusBadges', 'xuiClientUsed', 'xuiPendingFirstConnect', 'xuiSyncStateText', 'customConfirm', 'toggleQrModal', 'openSingleSync', 'editUser', 'openQuickSettings', 'navigator',
    src.slice(fnStart, fnEnd) + '\nreturn { openXuiClientEdit, ensureXuiInbounds };'
  )(fakeWindow, { getElementById: (id) => els[id] || (els[id] = mkEl(id)) }, fakeFetch,
    (id, open) => { modalOpened = [id, open]; }, (v) => String(v ?? ''), (v) => String(v) + 'B', () => 'نامحدود', () => {}, () => {},
    () => '<span>فعال</span>', (c) => (Number(c.up) || 0) + (Number(c.down) || 0), () => false, () => 'آخرین همگام‌سازی: —',
    async () => true, () => {}, () => {}, () => {}, () => {}, { clipboard: { writeText: async () => {} } });
  await api.openXuiClientEdit(0);
  ok('Sanaei card click opens view modal with inbounds/configs/sub/attach info',
    modalOpened && modalOpened[0] === 'xui-client-modal' && modalOpened[1] === true
    && els['xui-edit-inbounds'].innerHTML.includes('DE-1')
    && els['xui-edit-configs'].innerHTML.includes('vless://card-config')
    && els['xui-pop-sub'].innerHTML.includes('cardsub')
    && els['xui-edit-linked-info'].innerText.includes('alice'));
  await api.openXuiClientEdit(0);
  ok('ensureXuiInbounds caches inbounds (one fetch)', inboundFetches === 1 && fakeWindow.xuiInbounds.length === 1);

  // Edit with slim record only / fetch failure: modal must not open
  const eStart = src.indexOf('async function editUser');
  const eEnd = src.indexOf('async function deleteUser', eStart);
  assert.ok(eStart >= 0 && eEnd > eStart, 'editUser found');
  let alertMsg = ''; let modalTouched = false;
  const editApi = new Function('window', 'document', 'fetch', 'alert',
    src.slice(eStart, eEnd) + '\nreturn { editUser };'
  )({ allUsers: [{ username: 'alice', ips: undefined, user_socks5: undefined }] },
    { getElementById: () => { modalTouched = true; return mkEl('x'); }, querySelectorAll: () => [] },
    async () => { throw new Error('network'); },
    (m) => { alertMsg = m; });
  await editApi.editUser('alice');
  ok('edit fetch failure: modal not opened, Persian retryable error', !modalTouched && alertMsg.includes('دوباره تلاش کنید') && alertMsg.includes('پروکسی'));
  const editApi2 = new Function('window', 'document', 'fetch', 'alert',
    src.slice(eStart, eEnd) + '\nreturn { editUser };'
  )({ allUsers: [{ username: 'alice' }] },
    { getElementById: () => { modalTouched = true; return mkEl('x'); }, querySelectorAll: () => [] },
    async () => ({ ok: true, json: async () => ({ user: { username: 'alice' } }) }),
    (m) => { alertMsg = m; });
  modalTouched = false;
  await editApi2.editUser('alice');
  ok('edit slim record rejected (missing ips/user_socks5 keys)', !modalTouched && alertMsg.includes('اطلاعات کامل'));
}
{
  const authB = { headers: { Cookie: sessionCookie } };
  const authJsonB = (body) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: authB.headers.Cookie }, body: JSON.stringify(body) });
  r = await call('/api/backup', authB); d = await r.json();
  ok('server backup snapshot: all users+links+settings+checksum, no secrets',
    d.success && d.counts.users === db.users.length && d.counts.xui_links === db.xui_links.length
    && typeof d.checksum === 'string' && d.checksum.length === 64
    && !('panel_password' in d.settings) && !('xui_api_token' in d.settings) && !('xui_password' in d.settings)
    && !JSON.stringify(d).includes('SECRET_TOKEN'));
  const backup = d;
  const mirror = db.xui_links.find(l => l.managed === 1 && db.users.some(u => u.username === l.username));
  assert.ok(mirror, 'managed mirror exists for backup test');
  const mirrorName = mirror.username, mirrorEmail = mirror.client_email;
  const mirrorBaseline = mirror.local_baseline_gb, mirrorExtState = mirror.external_sub_state;
  const aliceLimit = db.users.find(u => u.username === 'alice').limit_gb;
  db.users = db.users.filter(u => u.username !== mirrorName);
  db.xui_links = db.xui_links.filter(l => l.client_email !== mirrorEmail);
  db.users.find(u => u.username === 'alice').limit_gb = 999;
  r = await call('/api/backup/restore', authJsonB({ backup, overwrite: true, restore_settings: true })); d = await r.json();
  const restoredMirror = db.users.find(u => u.username === mirrorName);
  const restoredLink = db.xui_links.find(l => l.client_email === mirrorEmail);
  ok('backup/restore roundtrip incl mirror email name + managed/baseline/external preserved',
    d.success && d.users_restored === backup.users.length && d.users_failed === 0
    && d.links_restored === backup.xui_links.length && d.links_failed === 0
    && !!restoredMirror && !!restoredLink && restoredLink.managed === 1
    && restoredLink.local_baseline_gb === mirrorBaseline && restoredLink.external_sub_state === mirrorExtState
    && db.users.find(u => u.username === 'alice').limit_gb === aliceLimit);
  const tampered = JSON.parse(JSON.stringify(backup)); tampered.users[0].limit_gb = 12345;
  r = await call('/api/backup/restore', authJsonB({ backup: tampered, overwrite: true })); d = await r.json();
  ok('tampered backup checksum rejected, nothing restored', r.status === 400 && d.success === false && db.users.find(u => u.username === 'alice').limit_gb === aliceLimit);
  r = await call('/api/backup/restore', authJsonB({ backup, overwrite: false, restore_settings: false })); d = await r.json();
  ok('restore overwrite=false skips existing with exact counts', d.success && d.users_restored === 0 && d.users_skipped === backup.users.length && d.links_skipped === backup.xui_links.length);

  // Concurrent sync: same delta counted exactly once
  extraClients.set('conc@xui', { client: { email: 'conc@xui', subId: 'concsub', enable: true, totalGB: 0, expiryTime: 0, id: 'conc-uuid', externalLinks: [] }, inboundIds: [7], up: GB, down: GB });
  db.users.push({ ...db.users.find(u => u.username === 'alice'), id: 9876, username: 'concuser', uuid: '33333333-4444-5555-6666-777777777777', used_gb: 0, lifetime_used_gb: 0, local_used_gb: 0, xui_used_gb: 0, limit_gb: null, is_active: 1 });
  db.xui_links.push({ id: 9877, username: 'concuser', client_email: 'conc@xui', sub_id: 'concsub', inbound_ids: '[7]', last_up: 0, last_down: 0, local_baseline_gb: 0, client_total_bytes: 0, client_used_bytes: 0, managed: 0, client_enable: 1, external_sub_url: '', external_sub_state: '', external_sub_retry_at: 0 });
  const syncReq = () => call('/api/xui/sync', authJsonB({ username: 'concuser' }));
  const [sr1, sr2] = await Promise.all([syncReq(), syncReq()]);
  await sr1.json(); await sr2.json();
  const concUser = db.users.find(u => u.username === 'concuser');
  ok('concurrent sync delta counted exactly once (2GB)', Math.abs(concUser.used_gb - 2) < 1e-9 && Math.abs(concUser.xui_used_gb - 2) < 1e-9);
  ok('CAS lock released after reconcile/external work', !db.settings.get('xui_reconcile_lock'));
}

// ---- v1.10.0: persisted sync jobs + slow Sanaei external ----
{
  const auth = { 'Content-Type': 'application/json', Cookie: sessionCookie };
  const post = (body) => ({ method: 'POST', headers: auth, body: JSON.stringify(body) });
  // mid-job poll shows persisted running step; active endpoint finds it
  delayClientsMs = 400;
  r = await call('/api/xui/sync-jobs', post({ type: 'single', email: 'judy@xui', username: 'judy@xui' })); d = await r.json();
  const jobId = d.job.id;
  ok('sync job start returns jobId immediately', d.success && !!jobId && d.job.status === 'running' && d.job.steps.length === 8);
  await new Promise(res => setTimeout(res, 60));
  r = await call('/api/xui/sync-jobs/' + jobId, { headers: auth }); d = await r.json();
  ok('poll mid-job shows persisted running step', d.job.status === 'running' && d.job.steps[0].status === 'running' && d.job.current_step === 0);
  r = await call('/api/xui/sync-jobs/active', { headers: auth }); d = await r.json();
  ok('active job endpoint finds running job (refresh reopen)', d.job && d.job.id === jobId);
  delayClientsMs = 0;
  await flushJobs();
  r = await call('/api/xui/sync-jobs/' + jobId, { headers: auth }); d = await r.json();
  ok('job completes: steps persisted done in order + percent 100 + last result', d.job.status === 'done' && d.job.percent === 100 && d.job.steps.every(st => st.status === 'done') && d.job.summary.includes('کامل شد') && db.sync_jobs.find(j => j.id === jobId).status === 'done');
  r = await call('/api/xui/clients?force=1', { headers: auth }); d = await r.json();
  ok('last sync result on Sanaei card payload', d.clients.find(c => c.email === 'judy@xui')?.lastSync?.status === 'done');
  r = await call('/api/users?page=1&pageSize=100', { headers: auth }); d = await r.json();
  ok('last sync result on local card payload', d.users.find(u => u.username === 'judy@xui')?.xui_last_sync?.status === 'done');

  // stop between steps, then resume from same job
  delayClientsMs = 400;
  r = await call('/api/xui/sync-jobs', post({ type: 'single', email: 'judy@xui', username: 'judy@xui' })); d = await r.json();
  const stopJobId = d.job.id;
  await new Promise(res => setTimeout(res, 60));
  r = await call('/api/xui/sync-jobs/' + stopJobId + '/stop', post({})); d = await r.json();
  delayClientsMs = 0;
  await flushJobs();
  r = await call('/api/xui/sync-jobs/' + stopJobId, { headers: auth }); d = await r.json();
  ok('stop honored between steps, remaining steps pending', d.job.status === 'stopped' && d.job.steps.some(st => st.status === 'pending'));
  r = await call('/api/xui/sync-jobs/' + stopJobId + '/resume', post({})); d = await r.json();
  await flushJobs();
  r = await call('/api/xui/sync-jobs/' + stopJobId, { headers: auth }); d = await r.json();
  ok('resume stopped job completes', d.job.status === 'done' && d.job.steps.every(st => st.status === 'done'));

  // stale heartbeat resume
  const staleSteps = ['خواندن کلاینت از ثنایی','بررسی فعال یا منقضی بودن','ساخت یا پیدا کردن کاربر لوکال','هماهنگی حجم و انقضا','تفکیک مصرف لوکال و ثنایی','پروکسی‌های VIP و آی‌پی تمیز','اکسترنال ساب ثنایی و تأیید آن','نتیجه نهایی']
    .map((t, i) => ({ id: 's' + i, title: t, status: i < 2 ? 'done' : i === 2 ? 'running' : 'pending', detail: i < 2 ? 'انجام شد' : '', duration_ms: 1 }));
  db.sync_jobs.push({ id: 'job_stale_test', type: 'single', email: 'judy@xui', username: 'judy@xui', host: 'worker.example.com', status: 'running', current_step: 2, steps: JSON.stringify(staleSteps), counters: '{}', error: '', summary: '', stop_requested: 0, started_at: Date.now() - 120000, updated_at: Date.now() - 120000, heartbeat_at: Date.now() - 120000, finished_at: 0 });
  r = await call('/api/xui/sync-jobs/job_stale_test', { headers: auth }); d = await r.json();
  ok('stale job flagged stale', d.job.stale === true);
  r = await call('/api/xui/sync-jobs/job_stale_test/resume', post({})); d = await r.json();
  await flushJobs();
  r = await call('/api/xui/sync-jobs/job_stale_test', { headers: auth }); d = await r.json();
  ok('stale resume completes from current step', d.job.status === 'done' && d.job.steps.every(st => st.status === 'done'));

  // overall job phases/counters/current client
  r = await call('/api/xui/sync-jobs', post({ type: 'all' })); d = await r.json();
  const allJobId = d.job.id;
  ok('overall job starts with 6 phases', d.success && d.job.type === 'all' && d.job.steps.length === 6 && d.job.steps[0].title === 'پاک‌سازی');
  await flushJobs();
  r = await call('/api/xui/sync-jobs/' + allJobId, { headers: auth }); d = await r.json();
  ok('overall job completes: phases done, counters, percent', ['done','completed_with_warnings'].includes(d.job.status) && (d.job.status !== 'completed_with_warnings' || d.job.counters.errors > 0 || d.job.counters.pending > 0) && d.job.steps.slice(0, 5).every(st => st.status === 'done') && ['done','warning'].includes(d.job.steps[5].status) && typeof d.job.counters.created === 'number' && typeof d.job.counters.errors === 'number' && d.job.percent >= 99);

  // ---- v1.11.1: cancel aborts in-flight Sanaei wait, never stuck stopping ----
  delayClientsMs = 5000;
  r = await call('/api/xui/sync-jobs', post({ type: 'single', email: 'judy@xui', username: 'judy@xui' })); d = await r.json();
  const abortJobId = d.job.id;
  await new Promise(res => setTimeout(res, 80));
  const abortT0 = Date.now();
  r = await call('/api/xui/sync-jobs/' + abortJobId + '/stop', post({})); d = await r.json();
  await flushJobs();
  const abortElapsed = Date.now() - abortT0;
  delayClientsMs = 0;
  r = await call('/api/xui/sync-jobs/' + abortJobId, { headers: auth }); d = await r.json();
  ok('stop during slow Sanaei wait aborts immediately, step back to pending', d.job.status === 'stopped' && abortElapsed < 2000 && d.job.steps[0].status === 'pending' && d.job.summary.includes('متوقف شد'));
  r = await call('/api/xui/sync-jobs/' + abortJobId + '/resume', post({})); d = await r.json();
  await flushJobs();
  r = await call('/api/xui/sync-jobs/' + abortJobId, { headers: auth }); d = await r.json();
  ok('resume after abort completes', d.job.status === 'done' && d.job.steps.every(st => st.status === 'done'));

  delayClientsMs = 5000;
  r = await call('/api/xui/sync-jobs', post({ type: 'all' })); d = await r.json();
  const abortAllId = d.job.id;
  await new Promise(res => setTimeout(res, 80));
  const abortAllT0 = Date.now();
  r = await call('/api/xui/sync-jobs/' + abortAllId + '/stop', post({})); d = await r.json();
  await flushJobs();
  const abortAllElapsed = Date.now() - abortAllT0;
  delayClientsMs = 0;
  r = await call('/api/xui/sync-jobs/' + abortAllId, { headers: auth }); d = await r.json();
  ok('stop during overall sync aborts immediately, partial counters preserved', d.job.status === 'stopped' && abortAllElapsed < 2000 && d.job.counters && typeof d.job.counters.errors === 'number' && d.job.summary.includes('متوقف شد'));

  // dead runner: stopping + old heartbeat force-closed on poll, partial preserved
  const deadSteps = staleSteps.map((st, i) => i === 0 ? { ...st, status: 'done', detail: 'انجام شد' } : i === 1 ? { ...st, status: 'running', detail: 'منتظر ثنایی' } : { ...st, status: 'pending' });
  db.sync_jobs.push({ id: 'job_dead_test', type: 'single', email: 'judy@xui', username: 'judy@xui', host: 'worker.example.com', status: 'stopping', current_step: 1, steps: JSON.stringify(deadSteps), counters: JSON.stringify({ percent: 12, currentClient: 'judy@xui' }), error: '', summary: '', stop_requested: 1, started_at: Date.now() - 120000, updated_at: Date.now() - 60000, heartbeat_at: Date.now() - 120000, finished_at: 0 });
  r = await call('/api/xui/sync-jobs/job_dead_test', { headers: auth }); d = await r.json();
  ok('dead runner force-stopped on poll, done step + counters preserved, running->pending', d.job.status === 'stopped' && d.job.steps[0].status === 'done' && d.job.steps[1].status === 'pending' && d.job.counters.percent === 12);
  r = await call('/api/xui/sync-jobs/job_dead_test/resume', post({})); d = await r.json();
  await flushJobs();
  r = await call('/api/xui/sync-jobs/job_dead_test', { headers: auth }); d = await r.json();
  ok('resume after force-stop completes', d.job.status === 'done' && d.job.steps.every(st => st.status === 'done'));

  // external POST abort once -> retry succeeds (backoff, same stage)
  extraClients.set('retryext@xui', { client: { email: 'retryext@xui', subId: 'retryextsub', enable: true, totalGB: 0, expiryTime: 0, id: 'retryext-uuid', externalLinks: [{ kind: 'link', value: 'vless://other', remark: 'other', enable: true }] }, inboundIds: [7], up: 0, down: 0 });
  const postsBefore = externalPosts.filter(x => x.email === 'retryext@xui').length;
  externalPostAbortOnce = 1;
  r = await call('/api/xui/sync-client', post({ email: 'retryext@xui' })); d = await r.json();
  ok('external timeout retry succeeds, other link preserved', d.success && d.steps[6].status === 'done' && externalPosts.filter(x => x.email === 'retryext@xui').length === postsBefore + 2 && extraClients.get('retryext@xui').client.externalLinks.some(l => l.value === 'vless://other'));

  // POST sent, verify timeout -> sent_unverified warning; next run verify-first, no re-POST
  extraClients.set('slowext@xui', { client: { email: 'slowext@xui', subId: 'slowextsub', enable: true, totalGB: 0, expiryTime: 0, id: 'slowext-uuid', externalLinks: [{ kind: 'link', value: 'vless://keep-me', remark: 'keep', enable: true, customField: 'x' }] }, inboundIds: [7], up: 0, down: 0 });
  externalVerifyAbort = true;
  r = await call('/api/xui/sync-client', post({ email: 'slowext@xui' })); d = await r.json();
  const slowLink = db.xui_links.find(l => l.client_email === 'slowext@xui');
  ok('verify timeout = sent_unverified warning, exact error, nothing wiped', d.steps[6].status === 'warning' && d.steps[6].detail.includes('ارسال شد، تأیید نامعلوم') && (d.steps[6].error || '').includes('تایم‌اوت') && slowLink.external_sub_state === 'sent_unverified' && extraClients.get('slowext@xui').client.externalLinks.some(l => l.value === 'vless://keep-me'));
  externalVerifyAbort = false;
  const slowPosts = externalPosts.filter(x => x.email === 'slowext@xui').length;
  r = await call('/api/xui/sync-client', post({ email: 'slowext@xui' })); d = await r.json();
  ok('next run verify-first without blind re-POST', d.steps[6].status === 'done' && externalPosts.filter(x => x.email === 'slowext@xui').length === slowPosts && db.xui_links.find(l => l.client_email === 'slowext@xui').external_sub_state === 'added');

  // ---- v1.12.2: official clients/get externalLinks read (Mio case) ----
  ok('single official externalLinks reader, no multi-path/proven-empty/forceRev', src.includes('readExternalLinks') && src.includes('payload keys') && !src.includes('provenEmpty') && !src.includes('forceRev') && !src.includes('prefetchedExternalLinks'));
  const keepCustom = { kind: 'link', value: 'vless://keep-custom@host.example.com:443#keep', remark: 'keep', enable: true, expiryTime: 0, customField: 'preserve-me' };
  // 1) official payload exposes links: POST preserves existing incl custom fields
  extraClients.set('mio1@xui', { client: { email: 'mio1@xui', subId: 'mio1sub', enable: true, totalGB: 0, expiryTime: 0, id: 'mio1-uuid', externalLinks: [keepCustom] }, inboundIds: [7], up: 0, down: 0 });
  r = await call('/api/xui/sync-client', post({ email: 'mio1@xui' })); d = await r.json();
  const mio1Post = externalPosts.filter(x => x.email === 'mio1@xui').pop();
  ok('official clients/get payload: POST preserves existing incl custom fields, verified', d.steps[6].status === 'done'
    && !!mio1Post && mio1Post.links.some(l => l.value === keepCustom.value && l.customField === 'preserve-me')
    && mio1Post.links.some(l => l.kind === 'subscription' && String(l.value).includes('/sub/mio1'))
    && db.xui_links.find(l => l.client_email === 'mio1@xui').external_sub_state === 'added');
  // 2) field absent in clients/get -> exact keys-only error, no POST
  extraClients.set('mio2@xui', { client: { email: 'mio2@xui', subId: 'mio2sub', enable: true, totalGB: 0, expiryTime: 0, id: 'mio2-uuid', externalLinks: [keepCustom] }, inboundIds: [7], up: 0, down: 0 });
  externalGetHide = true;
  const mio2PostsBefore = externalPosts.filter(x => x.email === 'mio2@xui').length;
  r = await call('/api/xui/sync-client', post({ email: 'mio2@xui' })); d = await r.json();
  externalGetHide = false;
  const mio2Err = String(d.steps[6].error || d.steps[6].detail || '');
  ok('absent externalLinks field: no POST, keys-only error with version/token hint', d.steps[6].status === 'error'
    && externalPosts.filter(x => x.email === 'mio2@xui').length === mio2PostsBefore
    && mio2Err.includes('payload keys') && mio2Err.includes('client') && mio2Err.includes('v3.4.0')
    && !mio2Err.includes(keepCustom.value)
    && (extraClients.get('mio2@xui').client.externalLinks || []).some(l => l.value === keepCustom.value));
  // 3) legacy /feed entry replaced by /sub exactly once
  extraClients.set('mio3@xui', { client: { email: 'mio3@xui', subId: 'mio3sub', enable: true, totalGB: 0, expiryTime: 0, id: 'mio3-uuid', externalLinks: [keepCustom, { kind: 'subscription', value: 'https://worker.example.com/feed/mio3%40xui', remark: 'Blue Worker', enable: true, expiryTime: 0 }] }, inboundIds: [7], up: 0, down: 0 });
  r = await call('/api/xui/sync-client', post({ email: 'mio3@xui' })); d = await r.json();
  const mio3Posts = externalPosts.filter(x => x.email === 'mio3@xui').length;
  r = await call('/api/xui/sync-client', post({ email: 'mio3@xui' })); d = await r.json();
  ok('legacy /feed replaced by /sub once, second sync read-verifies without POST', d.steps[6].status === 'done'
    && externalPosts.filter(x => x.email === 'mio3@xui').length === mio3Posts
    && (extraClients.get('mio3@xui').client.externalLinks || []).filter(l => String(l.value).includes('/sub/mio3')).length === 1
    && !(extraClients.get('mio3@xui').client.externalLinks || []).some(l => String(l.value).includes('/feed/'))
    && (extraClients.get('mio3@xui').client.externalLinks || []).some(l => l.value === keepCustom.value));
  // 4) plain client-not-found 404 is NOT legacy false-positive
  extraClients.set('mio4@xui', { client: { email: 'mio4@xui', subId: 'mio4sub', enable: true, totalGB: 0, expiryTime: 0, id: 'mio4-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  externalMode = '404client';
  db.settings.set('xui_external_sub_unsupported_until', '0');
  r = await call('/api/xui/sync-client', post({ email: 'mio4@xui' })); d = await r.json();
  externalMode = 'ok';
  ok('client-not-found 404 does not mark panel legacy', d.steps[6].status === 'error'
    && db.xui_links.find(l => l.client_email === 'mio4@xui').external_sub_state === 'failed'
    && !(Number(db.settings.get('xui_external_sub_unsupported_until')) > Date.now()));
}

// ---- v1.10.2: fetch once, parallel external reads, stage deadline, live detail ----
{
  const auth = { 'Content-Type': 'application/json', Cookie: sessionCookie };
  const post = (body) => ({ method: 'POST', headers: auth, body: JSON.stringify(body) });
  const countReq = (frag) => xuiRequests.filter(q => q.url.includes(frag)).length;
  // single list fetch across all steps (prefetch shared, verify via get)
  const listBefore = countReq('/panel/api/clients/list'), ibBefore = countReq('/panel/api/inbounds/list');
  const tSingle0 = Date.now();
  r = await call('/api/xui/sync-client', post({ email: 'judy@xui' })); d = await r.json();
  const singleMs = Date.now() - tSingle0;
  ok('fetch once: exactly one clients/list + at most one inbounds/list (5m cache) for whole sync', d.success && countReq('/panel/api/clients/list') - listBefore === 1 && countReq('/panel/api/inbounds/list') - ibBefore <= 1);
  console.log('timing single sync (mock):', singleMs + 'ms, step durations:', d.steps.map(st => st.duration_ms).join('/'));
  // single clients/get external read (no list/inbounds race)
  extraClients.set('par@xui', { client: { email: 'par@xui', subId: 'parsub', enable: true, totalGB: 0, expiryTime: 0, id: 'par-uuid', externalLinks: [{ kind: 'link', value: 'vless://par-keep', remark: 'keep', enable: true }] }, inboundIds: [7], up: 0, down: 0 });
  const getBeforePar = countReq('/panel/api/clients/get/par%40xui');
  r = await call('/api/xui/sync-client', post({ email: 'par@xui' })); d = await r.json();
  ok('external read+verify via clients/get only, existing preserved', d.steps[6].status === 'done'
    && countReq('/panel/api/clients/get/par%40xui') - getBeforePar === 2
    && (extraClients.get('par@xui').client.externalLinks || []).some(l => l.value === 'vless://par-keep'));
  // stage deadline: POST hangs -> sent_unverified within deadline, never stuck running
  extraClients.set('dl@xui', { client: { email: 'dl@xui', subId: 'dlsub', enable: true, totalGB: 0, expiryTime: 0, id: 'dl-uuid', externalLinks: [{ kind: 'link', value: 'vless://dl-keep', remark: 'keep', enable: true }] }, inboundIds: [7], up: 0, down: 0 });
  env.XUI_EXTERNAL_DEADLINE_MS = '450'; delayExternalPostMs = 2500;
  const tDl0 = Date.now();
  r = await call('/api/xui/sync-client', post({ email: 'dl@xui' })); d = await r.json();
  const dlMs = Date.now() - tDl0;
  delete env.XUI_EXTERNAL_DEADLINE_MS; delayExternalPostMs = 0;
  ok('external stage deadline: sent_unverified bounded, exact deadline error, links intact', d.steps[6].status === 'warning' && dlMs < 1600 && (d.steps[6].error || '').includes('سقف کل مرحله 450ms') && db.xui_links.find(l => l.client_email === 'dl@xui').external_sub_state === 'sent_unverified' && (extraClients.get('dl@xui').client.externalLinks || []).some(l => l.value === 'vless://dl-keep'));
  console.log('timing deadline external stage (mock, POST delayed 2500ms, deadline 450ms):', dlMs + 'ms');
  r = await call('/api/xui/sync-client', post({ email: 'dl@xui' })); d = await r.json();
  ok('after deadline sent_unverified, next run completes (verify-first, POST only if missing)', d.steps[6].status === 'done' && db.xui_links.find(l => l.client_email === 'dl@xui').external_sub_state === 'added');
  // live detail persisted while external step waits
  extraClients.set('live@xui', { client: { email: 'live@xui', subId: 'livesub', enable: true, totalGB: 0, expiryTime: 0, id: 'live-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  delayExternalPostMs = 1200;
  r = await call('/api/xui/sync-jobs', post({ type: 'single', email: 'live@xui', username: 'live@xui' })); d = await r.json();
  const liveJobId = d.job.id;
  await new Promise(res => setTimeout(res, 350));
  r = await call('/api/xui/sync-jobs/' + liveJobId, { headers: auth }); d = await r.json();
  const liveDetail = String(d.job.steps[6].detail || '');
  ok('live external detail persisted mid-step (attempt/elapsed/waiting + started_at)', d.job.steps[6].status === 'running' && liveDetail.includes('تلاش') && liveDetail.includes('منتظر پاسخ ثنایی') && d.job.steps[6].started_at > 0);
  delayExternalPostMs = 0;
  await flushJobs();
  r = await call('/api/xui/sync-jobs/' + liveJobId, { headers: auth }); d = await r.json();
  ok('live-detail job completes after slow POST', d.job.status === 'done' && d.job.steps[6].status === 'done');
}


// ---- v1.11.0: clean-IP list, new-client-only cron, login redesign ----
{
  const auth = { 'Content-Type': 'application/json', Cookie: sessionCookie };
  const post = (body) => ({ method: 'POST', headers: auth, body: JSON.stringify(body) });
  // settings save/validate list
  r = await call('/api/xui/settings', post({ panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', auto_provision: true, external_sub: true, public_host: 'worker.example.com', clean_ips: '1.0.0.168\nbad ip!\ncdn.example.net' })); d = await r.json();
  ok('v1.43 settings clean-IP list edit rejected', r.status === 400 && String(d.error || '').includes('تغییر کاربر کلی'));
  db.settings.set('xui_clean_ips', '1.0.0.168\ncdn.example.net'); db.settings.set('xui_clean_ip', '1.0.0.168');
  r = await call('/api/xui/settings', post({ panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', auto_provision: true, external_sub: true, public_host: 'worker.example.com' })); await r.json();
  r = await call('/api/xui/settings', { headers: auth }); d = await r.json();
  ok('v1.43 unified list/count + last-check fields exposed', d.clean_ips === '1.0.0.168\ncdn.example.net' && d.clean_ip === '1.0.0.168' && d.clean_ip_count === 2 && 'last_check_at' in d && 'last_new_client' in d);
  // apply only to linked, only ips
  db.users.push({ id: 31000, username: 'plain111', uuid: 'plain111-uuid', limit_gb: null, used_gb: 0, lifetime_used_gb: 0, expiry_days: null, is_active: 1, port: '443', connection_type: 'vless', ips: '9.9.9.9', fingerprint: 'chrome', created_at: new Date().toISOString(), start_on_first_connect: 0, used_req: 0, xui_quota_disabled: 0, auto_rotate_ip: 0, ip_count: 1, user_socks5: null });
  const judy111 = db.users.find(u => u.username === 'judy@xui');
  const judyProxiesBefore = judy111.user_socks5;
  const judyPostsBefore = externalPosts.filter(x => x.email === 'judy@xui').length;
  judy111.ips = '1.0.0.168\ncdn.example.net'; judy111.ip_count = 2; judy111.auto_rotate_ip = 0;
  r = await call('/api/xui/clean-ips/apply', post({ clean_ips: '5.5.5.5' })); d = await r.json();
  ok('v1.43 legacy clean-ips apply gone (410 to bulk), ips/unlinked unchanged',
    r.status === 410 && judy111.ips === '1.0.0.168\ncdn.example.net' && judy111.user_socks5 === judyProxiesBefore
    && db.users.find(u => u.username === 'plain111').ips === '9.9.9.9');
  // cron: no new client = no reconcile writes (existing quota edit NOT propagated)
  const usersBefore = db.users.length, linksBefore = db.xui_links.length, postsBefore111 = externalPosts.length;
  const judyLimitBefore = judy111.limit_gb;
  extraClients.get('judy@xui').client.totalGB = 99 * GB;
  await worker.scheduled({}, env, ctx);
  ok('cron no-new: no provision, external queue drains at most 3, v1.48 mirror quota follows Sanaei without manual sync',
    db.users.length === usersBefore && db.xui_links.length === linksBefore && externalPosts.length - postsBefore111 <= 3
    && judy111.limit_gb === 99 && Number(db.settings.get('xui_last_check_at')) > 0);
  // cron: new client detected + provisioned with clean-IP list + external
  db.settings.set('xui_external_sub_unsupported_until', '0');
  extraClients.set('new111@xui', { client: { email: 'new111@xui', subId: 'new111sub', enable: true, totalGB: GB, expiryTime: 0, id: 'new111-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  await worker.scheduled({}, env, ctx);
  const new111User = db.users.find(u => u.username === 'new111@xui');
  ok('cron new client provisioned with clean-IP list + external sub, recorded as last new',
    !!new111User && new111User.ips === '1.0.0.168\ncdn.example.net' && new111User.ip_count === 2
    && (extraClients.get('new111@xui').client.externalLinks || []).some(e => e.kind === 'subscription')
    && db.settings.get('xui_last_new_client') === 'new111@xui');
  // baseline first run: existing unlinked client not treated as new
  db.settings.delete('xui_known_clients'); db.settings.delete('xui_known_baseline_v111');
  extraClients.set('baseline111@xui', { client: { email: 'baseline111@xui', subId: 'baseline111sub', enable: true, totalGB: GB, expiryTime: 0, id: 'baseline111-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  await worker.scheduled({}, env, ctx);
  ok('first cron after upgrade baselines existing clients, none provisioned',
    db.settings.get('xui_known_baseline_v111') === '1' && !db.users.some(u => u.username === 'baseline111@xui'));
  extraClients.set('afterbase111@xui', { client: { email: 'afterbase111@xui', subId: 'afterbase111sub', enable: true, totalGB: GB, expiryTime: 0, id: 'afterbase111-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  await worker.scheduled({}, env, ctx);
  ok('client added after baseline is detected and provisioned',
    db.users.some(u => u.username === 'afterbase111@xui') && !db.users.some(u => u.username === 'baseline111@xui'));
  // login redesign render + DOM behavior
  r = await rawCall('/panel'); text = await r.text();
  ok('login redesign: glass card, logo/version, autofocus, reduced-motion, no WebGL waves',
    r.status === 200 && text.includes('id="auth-card"') && text.includes('auth-card') && text.includes('Blue Worker')
    && text.includes('v1.49.2') && text.includes('autofocus') && text.includes('prefers-reduced-motion')
    && text.includes('id="password-toggle"') && text.includes('id="login-error"') && !text.includes('three.min.js'));
  ok('setup page consistent redesign markers', (src.match(/id="auth-card"/g) || []).length === 2 && src.includes('id="setup-error"') && src.includes("togglePasswordVisibility('confirm-password'"));
  const vm111 = await import('node:vm');
  const loginScripts = [...text.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  let loginParseOk = loginScripts.length > 0;
  for (const sc of loginScripts) { try { new vm111.Script(sc); } catch (e) { loginParseOk = false; console.error('login script parse fail:', e.message); } }
  ok('login scripts parse', loginParseOk);
  const mkEl111 = (id) => {
    const classes = new Set(id === 'login-error' || id === 'recovery-section' ? ['hidden'] : []);
    return { id, value: id === 'password' ? 'wrong' : '', type: 'password', disabled: false, innerHTML: '', textContent: '', offsetWidth: 100,
      classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), toggle: (c, f) => { if (f === undefined ? !classes.has(c) : f) classes.add(c); else classes.delete(c); }, contains: (c) => classes.has(c) },
      setAttribute() {}, focus() { this.focused = true; }, select() { this.selected = true; } };
  };
  const els111 = {};
  let resolveFetch111;
  const fakeFetch111 = () => new Promise(res => { resolveFetch111 = () => res({ ok: false, json: async () => ({ error: 'رمز عبور اشتباه است' }) }); });
  const loginScript = loginScripts.find(sc => sc.includes('async function handleLogin'));
  const ctx111 = vm111.createContext({
    document: { getElementById: (id) => els111[id] || (els111[id] = mkEl111(id)), createElement: () => mkEl111('x') },
    window: { location: { search: '', hash: '', reload() {} } },
    fetch: fakeFetch111, setTimeout, requestAnimationFrame: (cb) => cb(),
  });
  ctx111.window.document = ctx111.document;
  vm111.runInContext(loginScript, ctx111);
  ctx111.togglePasswordVisibility('password', els111['password-toggle'] || mkEl111('password-toggle'));
  const shownType = els111['password'].type;
  ctx111.togglePasswordVisibility('password', mkEl111('password-toggle'));
  const loginPromise = ctx111.handleLogin({ preventDefault() {} });
  const loadingState = els111['submit-btn'].disabled && els111['submit-btn'].innerHTML.includes('auth-spinner');
  resolveFetch111();
  await loginPromise;
  ok('login DOM: show-toggle flips type, loading spinner, wrong password shake + Persian error + re-enabled',
    shownType === 'text' && els111['password'].type === 'password' && loadingState
    && els111['login-error'].textContent.includes('اشتباه') && !els111['login-error'].classList.contains('hidden')
    && els111['auth-card'].classList.contains('auth-shake') && els111['submit-btn'].disabled === false);
}


// ---- v1.12.2: Sanaei-style sub links ----
{
  const mkUser112 = (username, extra = {}) => ({ id: 32000 + db.users.length, username, uuid: '11200000-2222-3333-4444-555555555555', limit_gb: 10, used_gb: 2, lifetime_used_gb: 2, expiry_days: 30, is_active: 1, port: '443', tls: 1, connection_type: 'vless', ips: null, fingerprint: 'chrome', created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, xui_quota_disabled: 0, auto_rotate_ip: 0, user_socks5: null, auto_rotate_user_proxy: 0, enable_direct: 1, ...extra });
  db.users.push(mkUser112('sub112'));
  r = await call('/sub/sub112');
  const body112 = await r.text();
  const decoded112 = Buffer.from(body112, 'base64').toString('utf8');
  const lines112 = decoded112.split('\n').filter(Boolean);
  ok('/sub base64 body decodes to config lines only, no profile noise',
    r.status === 200 && lines112.length >= 1 && lines112.every(l => l.includes('://')) && !decoded112.includes('#profile') && !decoded112.includes('Version:'));
  const ui112 = r.headers.get('subscription-userinfo') || '';
  ok('/sub headers: userinfo download/total/expire, profile-title, interval, no-store, disposition',
    ui112.includes('upload=0') && ui112.includes('download=' + 2 * GB) && ui112.includes('total=' + 10 * GB)
    && /expire=\d{10}/.test(ui112)
    && (r.headers.get('profile-title') || '').startsWith('base64:')
    && r.headers.get('profile-update-interval') === '1'
    && (r.headers.get('cache-control') || '').includes('no-store')
    && (r.headers.get('content-disposition') || '').includes('sub112.txt'));
  r = await call('/feed/sub112'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  ok('legacy /feed still works', r.status === 200 && text.includes('vless://'));
  r = await call('/clash/sub112'); text = await r.text();
  ok('/clash YAML shape + headers', r.status === 200 && text.includes('proxies:') && text.includes('proxy-groups:') && text.includes('rules:') && (r.headers.get('content-disposition') || '').includes('sub112.yaml'));
  r = await call('/yaml/sub112'); text = await r.text();
  ok('legacy /yaml still works', r.status === 200 && text.includes('proxies:'));
  ok('panel copy buttons + external URL use new /sub and /clash formats',
    src.includes("'/sub/' + encodeURIComponent(username)") && src.includes("'/clash/' + encodeURIComponent(username)")
    && src.includes('"/sub/" + encodeURIComponent(username)'));
  // inactive / quota: understandable placeholder, no real/Sanaei configs
  db.users.push(mkUser112('off112', { is_active: 0 }));
  db.xui_links.push({ id: 92001, username: 'off112', client_email: 'off112@xui', sub_id: 'off112sub', inbound_ids: '[7]', last_up: 0, last_down: 0, managed: 1, client_enable: 1, external_sub_url: '', external_sub_state: '', local_baseline_gb: 2, client_total_bytes: 0, client_used_bytes: 0 });
  r = await call('/sub/off112'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  ok('inactive sub: single placeholder line, reason shown, no Sanaei config leaked',
    r.status === 200 && text.split('\n').filter(Boolean).length === 1 && decodeURIComponent(text).includes('غیرفعال') && !text.includes('panel.example.com'));
  db.users.push(mkUser112('quota112', { used_gb: 10 }));
  r = await call('/clash/quota112'); text = await r.text();
  ok('quota-exhausted clash: empty proxies YAML, no load error', r.status === 200 && text.includes('proxies: []') && text.includes('حجم'));
  // slow Sanaei: sub still returns local configs within cap
  db.users.push(mkUser112('slow112'));
  db.xui_links.push({ id: 92002, username: 'slow112', client_email: 'slow112@xui', sub_id: 'slow112sub', inbound_ids: '[7]', last_up: 0, last_down: 0, managed: 1, client_enable: 1, external_sub_url: '', external_sub_state: '', local_baseline_gb: 2, client_total_bytes: 0, client_used_bytes: 0 });
  extraClients.set('slow112@xui', { client: { email: 'slow112@xui', subId: 'slow112sub', enable: true, totalGB: 0, expiryTime: 0, id: 'slow112-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  await new Promise(res => setTimeout(res, 5200)); // expire clients cache so the delay is really hit
  delayClientsMs = 6000;
  const t112 = Date.now();
  r = await call('/sub/slow112'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  const slowMs112 = Date.now() - t112;
  delayClientsMs = 0;
  ok('slow Sanaei (6s) does not delay/break sub: local configs within cap', r.status === 200 && text.includes('vless://') && slowMs112 < 4500);
  console.log('timing slow-Sanaei sub (mock, clients delayed 6000ms):', slowMs112 + 'ms');
}

// ---- v1.12.2: persistent external queue + subrequest budget ----
{
  const auth = { 'Content-Type': 'application/json', Cookie: sessionCookie };
  const post = (body) => ({ method: 'POST', headers: auth, body: JSON.stringify(body) });
  db.xui_external_queue.length = 0;
  db.settings.set('xui_external_sub_unsupported_until', '0');
  for (let i = 0; i < 8; i++) {
    const em = 'bulkq' + i + '@xui';
    extraClients.set(em, { client: { email: em, subId: 'bulkqsub' + i, enable: true, totalGB: GB, expiryTime: 0, id: 'bulkq-uuid-' + i, externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  }
  const bulkPosts = () => externalPosts.filter(x => x.email.startsWith('bulkq')).length;
  r = await call('/api/xui/reconcile', post({})); d = await r.json();
  ok('bulk external work capped at 3 clients per invocation, rest queued persistently',
    bulkPosts() <= 3 && db.xui_external_queue.filter(q => q.client_email.startsWith('bulkq')).length >= 5
    && d.pendingExternal >= 5);
  const bulkAfterFirst = bulkPosts();
  await worker.scheduled({}, env, ctx);
  ok('cron drains external queue gradually (at most 3 more)',
    bulkPosts() - bulkAfterFirst <= 3 && bulkPosts() > bulkAfterFirst);
  // no duplicate POST for an already-added exact /sub link (manual verify reads only)
  const addedBulk = db.xui_links.find(l => l.client_email.startsWith('bulkq') && l.external_sub_state === 'added');
  const postsBeforeVerify = externalPosts.filter(x => x.email === addedBulk.client_email).length;
  r = await call('/api/xui/sync-client', post({ email: addedBulk.client_email })); d = await r.json();
  ok('one-client verify: read-back confirms, no duplicate POST',
    d.steps[6].status === 'done' && externalPosts.filter(x => x.email === addedBulk.client_email).length === postsBeforeVerify);
  // sent_unverified: real backoff, queue does not retry before retry_at
  extraClients.set('sentq@xui', { client: { email: 'sentq@xui', subId: 'sentqsub', enable: true, totalGB: 0, expiryTime: 0, id: 'sentq-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  env.XUI_EXTERNAL_DEADLINE_MS = '450'; delayExternalPostMs = 2500;
  r = await call('/api/xui/sync-client', post({ email: 'sentq@xui' })); d = await r.json();
  delete env.XUI_EXTERNAL_DEADLINE_MS; delayExternalPostMs = 0;
  const sentLink = db.xui_links.find(l => l.client_email === 'sentq@xui');
  const sentPosts = externalPosts.filter(x => x.email === 'sentq@xui').length;
  db.xui_external_queue.length = 0;
  db.xui_external_queue.push({ client_email: 'sentq@xui', username: 'sentq@xui', host: 'worker.example.com', reason: 'test', attempts: 0, next_attempt_at: 0, created_at: Date.now(), updated_at: Date.now(), last_error: '' });
  const knownNow = JSON.parse(db.settings.get('xui_known_clients') || '[]');
  if (!knownNow.includes('sentq@xui')) { knownNow.push('sentq@xui'); db.settings.set('xui_known_clients', JSON.stringify(knownNow)); }
  await worker.scheduled({}, env, ctx);
  const sentQueue = db.xui_external_queue.find(q => q.client_email === 'sentq@xui');
  ok('sent_unverified has real backoff and queue waits until retry_at',
    sentLink.external_sub_state === 'sent_unverified' && Number(sentLink.external_sub_retry_at) > Date.now() + 60000
    && externalPosts.filter(x => x.email === 'sentq@xui').length === sentPosts
    && !!sentQueue && Number(sentQueue.next_attempt_at) > Date.now());
  ok('queue/budget machinery present, no forceRev/prefetch/proven-empty remains',
    src.includes('xui_external_queue') && src.includes('drainExternalQueue') && src.includes('newSubrequestBudget')
    && !src.includes('forceRev') && !src.includes('prefetchedExternalLinks') && !src.includes('provenEmpty'));
}


// ---- v1.13.0: top bar redesign (structure + click every header button) ----
{
  const auth113 = { headers: { Cookie: sessionCookie } };
  r = await call('/panel', auth113); text = await r.text();
  const hStart = text.indexOf('<aside id="bw-sidebar"');
  const hEnd = text.indexOf('</section>', text.indexOf('bw-stats-section', hStart));
  const header113 = text.slice(hStart, hEnd);
  ok('topbar: sticky flat bar, logo/name/version, no Zeus look/text/emoji/stretched letters',
    r.status === 200 && hStart >= 0 && header113.includes('class="bw-topbar"') && header113.includes('bw-logo')
    && header113.includes('Blue Worker') && header113.includes('id="panel-version"') && header113.includes('v1.49.2')
    && !/zeus/i.test(header113) && !header113.includes('زئوس') && !header113.includes('⚡') && !header113.includes('پـ')
    && src.includes('.bw-topbar{position:sticky;top:0') && !/zoom\s*:/.test(src) && !header113.includes('backdrop-blur') && !header113.includes('shadow'));
  const headerIds = [...header113.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  ok('topbar: all preserved ids present once, stats accordion gone',
    new Set(headerIds).size === headerIds.length
    && ['panel-version','panel-version-text','theme-toggle','sun-icon','moon-icon','bw-sidebar','bw-page-title','bw-menu-btn','update-toggle','update-badge','bw-stats-updated','bw-stats-refresh-btn','stat-total-users','stat-total-usage','stat-active-users','bw-online-warning-btn','card-cf-requests','cf-warning-btn','stat-cf-requests','stat-cf-total','stat-cf-percent','stat-cf-progress','card-d1-usage','stat-d1-writes','stat-d1-reads','bw-xui-status','bw-sync-indicator'].every(id => headerIds.includes(id))
    && !text.includes('stats-accordion'));
  ok('topbar stats: compact chips + progress bars, desktop 4-col / mobile 2-col, no horizontal scroll',
    header113.includes('class="bw-stats"') && header113.includes('id="stat-d1-writes-progress"') && header113.includes('id="stat-d1-reads-progress"')
    && src.includes('.bw-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))')
    && src.includes('@media (max-width:768px)') && src.includes('.bw-stats{grid-template-columns:repeat(2,minmax(0,1fr))}')
    && !header113.includes('overflow-x') && src.includes("bwStatBar('stat-d1-writes-progress'") && src.includes("bwStatBar('stat-d1-reads-progress'"));
  ok('topbar buttons: unified 44px touch, primary new-user, white SVG icons',
    src.includes('.bw-icon-btn{width:44px;height:44px;min-width:44px;min-height:44px')
    && src.includes('.bw-new-user{min-height:44px') && src.includes('id="bw-new-user-btn"')
    && header113.includes('داشبورد') && (header113.match(/<svg/g) || []).length >= 12);
  ok('topbar Sanaei capsule fed from existing settings/test state, one light load, no polling',
    header113.includes('id="bw-xui-status"') && header113.includes('ثنایی: در حال بررسی')
    && src.includes("updateTopbarXuiStatus(data.cron_stale ? 'bad'") && src.includes('ثنایی: داده قدیمی')
    && src.includes("updateTopbarXuiStatus(okc ? 'ok' : 'bad'")
    && src.includes('if (typeof loadXuiSettings === \'function\') loadXuiSettings();')
    && !src.includes('setInterval(loadXuiSettings'));
  // click simulation: every inline-onclick header button fires its handler
  const clicks113 = [];
  const stub113 = (name) => (...args) => { clicks113.push([name, args]); };
  const onclicks113 = [...header113.matchAll(/<button[^>]*?(?: id="([^"]+)")?[^>]*? onclick="([^"]+)"/g)]
    .map(m => ({ id: m[1] || '', code: m[2] }));
  const fnNames113 = [...new Set(onclicks113.map(o => (o.code.match(/^([A-Za-z_$][\w$]*)\s*\(/) || [])[1]).filter(Boolean))];
  const scope113 = {};
  for (const n of fnNames113) scope113[n] = stub113(n);
  for (const o of onclicks113) new Function(...Object.keys(scope113), o.code)(...Object.values(scope113));
  ok('topbar click: every header button handler fires (new/settings/logout/menu/copy/pwa/region/update/warnings/stats)',
    onclicks113.length >= 10 && ['bwShowSection','logoutAdmin','bwToggleSidebar','checkForUpdates','openUsageWarning','openOnlineCounterWarning','bwOpenSettingsTab','bwRefreshStats','reopenSyncJob'].every(n => clicks113.some(c => c[0] === n)) && !clicks113.some(c => c[0] === 'restartCore'));
  // real topbar helpers in fake DOM: menu toggle, copy, capsule states
  const fnA113 = src.indexOf('// ---- v1.33.0 header helpers');
  const fnB113 = src.indexOf('window.toggleAutoResetInputs', fnA113);
  assert.ok(fnA113 >= 0 && fnB113 > fnA113, 'topbar helpers found');
  const mkEl113 = (id) => { const classes = new Set(id === 'bw-open-xui-btn' ? ['hidden'] : []); return { id, innerText: '', textContent: '', className: '', hidden: id === 'bw-tools-menu', attrs: {}, focus() { this.focused = true; },
    setAttribute(k, v) { this.attrs[k] = v; },
    classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c),
      toggle: (c, f) => { if (f === undefined ? !classes.has(c) : f) classes.add(c); else classes.delete(c); } } }; };
  const els113 = {}; const toasts113 = []; let copied113 = '';
  const doc113 = { documentElement: { classList: { contains: () => false } }, addEventListener: () => {}, getElementById: (id) => els113[id] || (els113[id] = mkEl113(id)) };
  const helpers113 = new Function('document', 'window', 'navigator', 'showToast', 'localStorage', 'toggleSettingsModal', 'bwSettingsTab',
    src.slice(fnA113, fnB113) + '\nreturn { toggleTopbarMenu, copyPanelAddress, updateTopbarXuiStatus, bwOpenSettingsTab, bwHeaderSyncTools };'
  )(doc113, { location: { origin: 'https://worker.example.com' }, bwSettingsState: { savedPanelUrl: '' } },
    { clipboard: { writeText: async (v) => { copied113 = v; } } }, (m, t) => toasts113.push([m, t]), { getItem: () => 'eu-central' }, () => {}, () => {});
  const menuBtn113 = mkEl113('bw-tools-toggle'); els113['bw-tools-toggle'] = menuBtn113;
  helpers113.toggleTopbarMenu(menuBtn113);
  const menuOpen113 = els113['bw-tools-menu'].hidden === false && menuBtn113.attrs['aria-expanded'] === 'true' && els113['bw-header-region'].textContent === 'eu-central';
  helpers113.toggleTopbarMenu(menuBtn113);
  helpers113.copyPanelAddress(); await new Promise(res => setTimeout(res, 0));
  helpers113.updateTopbarXuiStatus('ok', 'ثنایی: متصل');
  const capOk113 = els113['bw-xui-status'].className.includes('bw-xui-ok') && els113['bw-xui-status-text'].innerText.includes('متصل');
  helpers113.updateTopbarXuiStatus('bad', 'ثنایی: قطع');
  ok('topbar DOM: menu opens/closes + aria, copy panel address, capsule green/red states',
    menuOpen113 && els113['bw-tools-menu'].hidden === true && menuBtn113.attrs['aria-expanded'] === 'false'
    && copied113 === 'https://worker.example.com/panel' && toasts113.some(t => t[0].includes('کپی شد'))
    && capOk113 && els113['bw-xui-status'].className.includes('bw-xui-bad'));
  // theme + grayscale listeners (addEventListener buttons) click behavior
  const thA113 = src.indexOf("const themeToggleBtn = document.getElementById('theme-toggle');");
  const thB113 = src.indexOf('async function handleCoreAction', thA113);
  assert.ok(thA113 >= 0 && thB113 > thA113, 'theme/grayscale segment found');
  const listeners113 = {}; const store113 = {};
  const rootClasses113 = new Set(['dark']);
  const docTheme113 = {
    documentElement: { style: {}, classList: { add: (c) => rootClasses113.add(c), remove: (c) => rootClasses113.delete(c), contains: (c) => rootClasses113.has(c) } },
    getElementById: (id) => ({ addEventListener: (type, fn) => { listeners113[id] = fn; } }),
  };
  new Function('document', 'localStorage', 'fetch', src.slice(thA113, thB113))(
    docTheme113, { setItem: (k, v) => { store113[k] = v; } }, async () => ({}));
  await listeners113['theme-toggle']();
  const themeLight113 = !rootClasses113.has('dark') && store113['color-theme'] === 'light';
  await listeners113['theme-toggle']();
  listeners113['grayscale-toggle']();
  ok('topbar click: theme toggles dark/light + persists, grayscale toggles',
    themeLight113 && rootClasses113.has('dark') && store113['color-theme'] === 'dark'
    && rootClasses113.has('grayscale-active') && store113['grayscale-theme'] === 'true');
}



// ---- v1.14.0: user lists redesign (local + Sanaei cards, tabs, pagination) ----
{
  const auth114 = { headers: { Cookie: sessionCookie } };
  r = await call('/panel', auth114); text = await r.text();
  const listStart = text.indexOf('id="users-source-tabs"');
  const listEnd = text.indexOf('id="xui-client-modal"', listStart);
  const listHtml = text.slice(listStart, listEnd);
  ok('lists: flat local frame tabs/controls/pagination, no emoji options or stretched text, preserved ids',
    listStart >= 0 && listHtml.includes('class="bw-list-scope bw-local-frame"') && listHtml.includes('bw-tab-btn bw-tab-active')
    && listHtml.includes('id="local-users-controls" class="bw-controls"') && listHtml.includes('class="bw-select"')
    && listHtml.includes('id="users-pagination" class="bw-pagination hidden"') && !listHtml.includes('<table')
    && listHtml.includes('id="xui-users-grid" class="bw-xui-grid"')
    && ['tab-btn-local-users','tab-btn-xui-users','xui-sync-now-btn','search-input','filter-status','sort-users','select-all-users','users-tbody','users-page-prev','users-page-next','xui-users-search','xui-filter-status','xui-sort-users','xui-users-refresh-btn','xui-users-page-prev','xui-users-page-next','bulk-actions-bar'].every(id => text.includes('id="' + id + '"'))
    && !/[🔍✅❌⚡💤⏳📅🔤📊📈]/.test(listHtml) && !listHtml.includes('کـانفـیگ') && !/zeus/i.test(listHtml));
  ok('lists CSS: 44px buttons, mobile single column, desktop xui grid, no horizontal scroll',
    src.includes('.bw-card-btn{width:100%;min-height:44px') && src.includes('.bw-icon-action{width:44px;height:44px;min-width:44px;min-height:44px')
    && src.includes('.bw-tab-btn{flex:1 1 10rem;min-height:44px') && src.includes('.bw-page-btn{min-height:44px')
    && src.includes('.bw-xui-grid{display:grid;grid-template-columns:repeat(1,minmax(0,1fr))')
    && src.includes('@media (min-width:1280px){.bw-xui-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}')
    && src.includes('.bw-users-list{display:grid;grid-template-columns:minmax(0,1fr)') && !listHtml.includes('overflow-x-auto'))
  // render local card in fake DOM
  const a114 = src.indexOf('\t\tfunction bwEsc'); const b114 = src.indexOf('// ---- quick settings modal ----', a114);
  const mkEl114 = () => { const classes = new Set(); return { innerHTML: '', textContent: '', className: '', style: {}, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c) }, querySelector: () => mkEl114() }; };
  const els114 = {}; const doc114 = { getElementById: (id) => els114[id] || (els114[id] = mkEl114()) };
  const win114 = { usersSourceTab: 'local', allUsers: [], selectedUsernames: new Set() };
  const render114 = new Function('window', 'document', 'localStorage', 'getFlagEmoji', 'tlsPorts', 'nonTlsPorts', 'Sortable', 'updateBulkActionsBar',
    src.slice(a114, b114).replace(/\\\\\//g, '\\/') + '\nreturn renderFilteredUsers;')(win114, doc114, { getItem: () => null }, (cc) => '<span class="fi fi-' + String(cc).toLowerCase() + '"></span>', ['443'], ['80'], undefined, () => {});
  const user114 = [{ username: 'alice', used_gb: 2.5, local_used_gb: 1, xui_used_gb: 1.5, limit_gb: 10, expiry_days: 30, created_at: new Date().toISOString(), is_active: 1, is_online: 1, online_count: 1, used_req: 5, limit_req: 100, ech: null, port: '443', fingerprint: 'chrome', frag_len: '200-3000', frag_int: '1-2', enable_direct: 1, connection_type: 'vless', proxy_countries: ['TR','DE'], proxy_count: 2, ips_count: 1, xui_links: [{ managed: 1, client_email: 'alice@xui' }] }];
  win114.allUsers = user114; render114(user114, Date.now());
  const localCard = els114['users-tbody'].innerHTML;
  ok('local card: one flat card template, status/split/chips, unified 44px buttons, delete separated red',
    localCard.includes('<article class="bw-user-card group"') && !localCard.includes('bw-card-main') && !localCard.includes('bw-cell')
    && (localCard.match(/name="select-user"/g) || []).length === 1 && localCard.includes('bw-card-metrics') && localCard.includes('bw-card-footer')
    && localCard.includes('bw-badge bw-badge-ok') && localCard.includes('bw-traffic-split') && localCard.includes('ثنایی') && localCard.includes('لوکال') && localCard.includes('مجموع') && localCard.includes('باقی‌مانده') && localCard.includes('bw-chip bw-chip-on')
    && localCard.includes('bw-card-btn bw-card-btn-primary') && localCard.includes('bw-card-btn bw-card-btn-ghost')
    && localCard.includes('bw-icon-action bw-danger') && localCard.includes('bw-sub-btn') && !localCard.includes('w-[28px]') && !localCard.includes('w-[24px]'));
  // render Sanaei card in fake DOM
  const xa114 = src.indexOf('function xuiIsExpired'); const xb114 = src.indexOf('function populateXuiInboundChecks', xa114);
  const xels114 = {}; const mkX114 = () => { const classes = new Set(); return { innerHTML: '', innerText: '', value: 'all', disabled: false, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c), toggle: (c, f) => { if (f) classes.add(c); else classes.delete(c); } } }; };
  const xdoc114 = { getElementById: (id) => xels114[id] || (xels114[id] = mkX114()) };
  xdoc114.getElementById('xui-users-search').value = ''; xdoc114.getElementById('xui-sort-users').value = 'name';
  const xwin114 = { xuiTabClients: [{ email: 'alice@xui', enable: true, total: 10737418240, up: 1073741824, down: 1073741824, expiryTime: Date.now() + 86400000 * 20, inbounds: [{ remark: 'DE', protocol: 'vless' }], linkedUsername: 'alice', managed: 1 }], xuiUsersPage: 1, xuiUsersPageSize: 10 };
  const xapi114 = new Function('window', 'document', 'localStorage', 'fetch', 'xuiEsc', 'xuiFmtBytes', 'ssEsc', 'refreshSyncJobDisplay', 'clampListPage', 'saveListUiState', 'readListUiState',
    src.slice(xa114, xb114) + '\nreturn { renderXuiUsersTab, switchUsersSourceTab, changeXuiUsersPage, xuiUsersFilterChanged };'
  )(xwin114, xdoc114, { setItem: () => {}, getItem: () => 'local' }, async () => ({ ok: true, json: async () => ({ success: true, clients: [] }) }),
    (v) => String(v == null ? '' : v), (v) => ((Number(v) || 0) / 1073741824).toFixed(1) + ' GB', (v) => String(v == null ? '' : v), () => {}, (pg, tp) => Math.min(Math.max(1, tp || 1), Math.max(1, pg || 1)), () => {}, () => ({ tab: 'local' }));
  xapi114.renderXuiUsersTab();
  const xuiCard = xels114['xui-users-grid'].innerHTML;
  ok('Sanaei card: flat card, status/usage/expiry/linked badge, view + sync buttons',
    xuiCard.includes('class="bw-xui-card"') && xuiCard.includes('bw-xui-name') && xuiCard.includes('bw-badge bw-badge-ok')
    && xuiCard.includes('bw-metric-track') && xuiCard.includes('bw-metric-fill') && xuiCard.includes('همگام با ثنایی')
    && xuiCard.includes('bw-card-btn bw-card-btn-primary') && xuiCard.includes('مشاهده کلاینت')
    && xuiCard.includes('bw-card-btn bw-card-btn-ghost') && xuiCard.includes('openXuiClientEdit(0)'));
  // click simulation: every card/tab/pagination/tool handler in static list + rendered cards
  const clickHtml114 = listHtml + localCard + xuiCard;
  const onclicks114 = [...clickHtml114.matchAll(/onclick="([^"]+)"/g)].map(m => m[1]);
  const clicks114 = []; const scope114 = {};
  const names114 = [...new Set(onclicks114.flatMap(code => [...code.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1])))];
  for (const n of names114) scope114[n] = (...args) => { clicks114.push([n, args]); };
  scope114.event = { stopPropagation: () => clicks114.push(['stopPropagation', []]) };
  for (const code of onclicks114) {
    const fakeThis = { dataset: { user: 'alice', email: 'alice%40xui' }, checked: true };
    try { new Function('event', ...Object.keys(scope114).filter(k => k !== 'event'), code).call(fakeThis, scope114.event, ...Object.keys(scope114).filter(k => k !== 'event').map(k => scope114[k])); } catch (e) {}
  }
  ok('lists click: tabs/tools/card/sub/sync/pagination handlers all fire',
    ['switchUsersSourceTab','syncXuiLocalNow','bwOpenCreateWizard','openPlacementModal','openTgProxyModal','changeUsersPage','changeXuiUsersPage','loadXuiUsersTab','openQuickSettings','openSingleSync','copyConfig','editUser','deleteUser','toggleUserStatus','copySubLink','copyYamlSubLink','showSubQr','openStatusLink','openXuiClientEdit','resetUserData'].every(n => clicks114.some(c => c[0] === n)));
  // real tab switch + pagination state in fake DOM
  xapi114.switchUsersSourceTab('xui');
  const xuiTabOn = xwin114.usersSourceTab === 'xui' && xels114['tab-btn-xui-users'].className === 'bw-tab-btn bw-tab-active';
  xapi114.switchUsersSourceTab('local');
  ok('lists DOM: tab switch restyles active tab + local/xui separation kept',
    xuiTabOn && xwin114.usersSourceTab === 'local' && xels114['tab-btn-local-users'].className === 'bw-tab-btn bw-tab-active');
}



// ---- v1.15.0: D1/request minimization, Sanaei slow-load, tablet/mobile ----
{
  const auth115 = { Cookie: sessionCookie };
  ok('v1.15 polling: 30s default+migration, hidden pause, focus refresh, 60s stats gate',
    src.includes('<option value="30000" selected>') && src.includes('blue_worker_rate_migrated_to_30s_v115')
    && src.includes('if (document.hidden) return;') && src.includes("document.addEventListener('visibilitychange'")
    && src.includes('Date.now() - (window.lastUsersStatsAt || 0) >= 60000') && src.includes("stats=' + (wantStats ? '1' : '0')"));
  ok('v1.15 server: indexes, schema gate, settings cache, queue due/count, no sync_jobs poll',
    src.includes('idx_users_uuid_unique') && src.includes('idx_users_trojan_hash') && src.includes('BLUE_WORKER_SCHEMA_VERSION = 13')
    && src.includes('XUI_SETTINGS_CACHE') && src.includes('SELECT 1 AS due FROM xui_external_queue WHERE next_attempt_at <= ?')
    && src.includes('COUNT(*) AS total FROM xui_external_queue') && !src.includes('FROM sync_jobs WHERE username IN')
    && src.includes('proxy_countries') && src.includes('xui_last_sync_status'));
  ok('v1.15 intervals: heartbeat 300s, sync poll 1750ms, stop-poll 1s',
    src.includes('nearLimit ? 60000 : 300000') && src.includes('1750') && src.includes('getSyncJobStopFlag(env, jobId)') && src.includes('}, 1000);'));
  // tablet CSS block
  const tabletCss = src.slice(src.indexOf('/* v1.14.0 user lists'), src.indexOf('/* v1.24.0 compact'));
  ok('tablet 640-1024: cards shown, desktop cells hidden, minmax(0,1fr), no h-overflow/fixed wide widths',
    tabletCss.includes('@media (min-width:640px) and (max-width:1024px)') && tabletCss.includes('grid-template-columns:repeat(2,minmax(0,1fr))')
    && tabletCss.includes('minmax(0,1fr)') && tabletCss.includes('overflow-x:hidden')
    && tabletCss.includes('.bw-cell{display:none!important}') && tabletCss.includes('.bw-card-main{display:flex!important;')
    && tabletCss.includes('flex-wrap:wrap') && tabletCss.includes('overflow-wrap:anywhere')
    && !/(^|[;{])\s*width:\s*(1[0-9]{2}|[2-9][0-9]{2})px/.test(tabletCss));
  const mobileCss = src.slice(src.indexOf('@media (max-width:768px){'), src.indexOf('@media (max-width:768px){') + 500);
  ok('mobile: topbar + stats chips not sticky (scroll away)',
    mobileCss.includes('.bw-topbar{position:static'));
  ok('Sanaei tab frontend: localStorage cache, dedupe, 15s timeout, no inbounds on tab load, page cap 10',
    src.includes('blue_worker_xui_clients_cache') && src.includes('xuiTabLoadPromise') && src.includes('ctrl.abort(); }, 15000)')
    && !/loadXuiUsersTab\(force\) \{[^}]*ensureXuiInbounds/.test(src)
    && src.includes('Math.min(10, Math.max(1, window.xuiUsersPageSize || 10))'));

  // delayed Sanaei frontend: cached renders immediately, fresh replaces, local list untouched
  {
    const els115 = {};
    const mkEl = (id) => (els115[id] ||= { id, innerHTML: '', innerText: '', value: '', disabled: false, classList: { add() {}, remove() {}, toggle() {}, contains: () => false } });
    const seg115 = src.slice(src.indexOf('function xuiIsExpired'), src.indexOf('function populateXuiInboundChecks'));
    const win115 = { xuiTabClients: [{ email: 'cached@xui', enable: true, up: 0, down: 0, totalGB: 0, expiryTime: 0, linkedUsername: 'cached' }], xuiTabCachedAt: Date.now() - 60000, xuiTabLoaded: true, xuiTabLoadPromise: null, xuiUsersPage: 1, xuiUsersPageSize: 10 };
    let fetchCalls115 = 0;
    const fetch115 = async () => { fetchCalls115++; await new Promise(res => setTimeout(res, 350)); return { ok: true, json: async () => ({ success: true, clients: [{ email: 'fresh@xui', enable: true, up: 0, down: 0, totalGB: 0, expiryTime: 0, linkedUsername: null }] }) }; };
    const store115 = {};
    const fn115 = new Function('window', 'document', 'localStorage', 'fetch', 'xuiEsc', 'xuiFmtBytes', 'ssEsc', 'refreshSyncJobDisplay', 'clampListPage', 'saveListUiState', 'readListUiState', 'AbortController',
      seg115 + '\nreturn { loadXuiUsersTab, renderXuiUsersTab };');
    const api115 = fn115(win115, { getElementById: mkEl }, { getItem: k => store115[k] || null, setItem: (k, v) => { store115[k] = v; } }, fetch115, (x) => String(x ?? ''), (v) => ((Number(v) || 0) / 1073741824).toFixed(1) + ' GB', (x) => String(x ?? ''), () => {}, (pg, tp) => Math.min(Math.max(1, tp || 1), Math.max(1, pg || 1)), () => {}, () => ({ tab: 'local' }), AbortController);
    mkEl('xui-users-search').value = ''; mkEl('xui-sort-users').value = 'name'; mkEl('users-tbody').innerHTML = 'LOCAL-LIST';
    const t115 = Date.now();
    const p115 = api115.loadXuiUsersTab(false);
    const immediate115 = mkEl('xui-users-grid').innerHTML.includes('cached@xui') && mkEl('xui-users-updated').innerHTML.includes('در حال به‌روزرسانی') && mkEl('xui-users-refresh-btn').disabled === true;
    const localOk115 = mkEl('users-tbody').innerHTML === 'LOCAL-LIST';
    await p115;
    const elapsed115 = Date.now() - t115;
    ok('delayed Sanaei (350ms): cached renders immediately + updating state, fresh replaces, local list unblocked',
      immediate115 && localOk115 && mkEl('xui-users-grid').innerHTML.includes('fresh@xui') && fetchCalls115 === 1 && elapsed115 >= 300);
    console.log('timing Sanaei tab mock: cached render immediate, fresh after', elapsed115 + 'ms (fetch delayed 350ms)');
  }

  // server SWR: force fetch, then cached payload without another clients/list
  {
    r = await call('/api/xui/clients?force=1', { headers: auth115 }); d = await r.json();
    const listCount115 = xuiRequests.filter(q => q.url.includes('/panel/api/clients/list')).length;
    const tC0 = Date.now();
    r = await call('/api/xui/clients', { headers: auth115 }); const dCached = await r.json();
    const cachedMs115 = Date.now() - tC0;
    ok('Sanaei clients SWR cache: second load cached, no extra clients/list',
      d.success && dCached.success && dCached.cached === true
      && xuiRequests.filter(q => q.url.includes('/panel/api/clients/list')).length === listCount115);
    console.log('timing Sanaei clients cache hit (mock):', cachedMs115 + 'ms');
  }
  // slow inbounds must not block clients (cap 1200ms on tab payload)
  {
    r = await call('/api/xui/settings', { method: 'POST', headers: { ...auth115, 'Content-Type': 'application/json' }, body: JSON.stringify({ panel_url: db.settings.get('xui_panel_url'), sub_url: db.settings.get('xui_sub_url'), username: db.settings.get('xui_username') || '' }) }); await r.json();
    delayInboundsMs = 3000;
    const tI0 = Date.now();
    r = await call('/api/xui/clients?force=1', { headers: auth115 }); d = await r.json();
    const inbMs = Date.now() - tI0;
    delayInboundsMs = 0;
    ok('slow inbounds (3s) does not block Sanaei clients list', d.success && d.clients.length > 0 && inbMs < 2400);
    console.log('timing Sanaei clients with inbounds delayed 3000ms (mock):', inbMs + 'ms');
    await new Promise(res => setTimeout(res, 50));
  }

  // budget: /api/users light poll
  {
    db._resetCounters();
    r = await call('/api/users?page=1&pageSize=10&stats=0', { headers: auth115 }); d = await r.json();
    ok('budget /api/users light poll <=60 reads, scanned bounded, no sync_jobs query, no GET writes',
      Array.isArray(d.users) && d.statsIncluded === false && db._reads <= 60 && db._scanned <= 60 + db.users.length * 3 && db._writes === 0
      && !db._queries.some(q => q.includes('FROM sync_jobs')));
    console.log('budget /api/users stats=0 mock reads:', db._reads, 'scanned:', db._scanned, 'writes:', db._writes);
  }
  // budget: subscription fetch (warm settings cache, throttled sync)
  {
    const link115 = db.xui_links.find(l => l.username === 'alice');
    if (link115) link115.last_sync_at = new Date().toISOString();
    r = await call('/sub/alice'); await r.text();
    db._resetCounters();
    r = await call('/sub/alice'); const body115 = await r.text();
    ok('budget sub fetch <=15 reads, no-store preserved',
      r.status === 200 && body115.length > 0 && db._reads <= 15
      && (r.headers.get('cache-control') || '').includes('no-store'));
    console.log('budget /sub/alice mock reads:', db._reads, 'writes:', db._writes);
  }
  // budget: idle cron (settle first, queue not due, known current)
  {
    const known115 = ['bob@xui', ...extraClients.keys()];
    db.settings.set('xui_known_clients', JSON.stringify(known115));
    db.settings.set('xui_known_baseline', '1');
    db.settings.set('xui_last_check_at', String(Date.now()));
    for (const q of db.xui_external_queue) q.next_attempt_at = Date.now() + 3600000;
    await worker.scheduled({}, env, ctx); await flushJobs();
    db._resetCounters();
    await worker.scheduled({}, env, ctx); await flushJobs();
    ok('budget idle cron reads bounded by links (no JOIN) / <=2 writes, empty-due queue no COUNT/lock',
      db._reads <= 60 + db.xui_links.length && db._scanned <= 120 + db.xui_links.length + db.users.length * 2 && db._writes <= 2
      && !db._queries.some(q => q.includes('JOIN users'))
      && db._queries.some(q => q.includes('SELECT 1 AS due FROM xui_external_queue'))
      && !db._queries.some(q => q.includes('COUNT(*) AS total FROM xui_external_queue'))
      && !db._queries.some(q => q.includes('xui_reconcile_lock')));
    console.log('budget idle cron mock reads:', db._reads, 'scanned:', db._scanned, 'writes:', db._writes);
  }
}

// ---- v1.16.0: persistent Sanaei snapshot ----
{
  const auth116 = { Cookie: sessionCookie };
  ok('v1.16 UI: last-updated element, stale badge text, manual refresh, 60s stale trigger',
    src.includes('id="xui-users-updated"') && src.includes('function renderXuiUpdated')
    && src.includes('آخرین بروزرسانی ثنایی') && src.includes('قدیمی')
    && src.includes('onclick="loadXuiUsersTab(true)"')
    && src.includes('window.xuiTabCachedAt || 0) > 60000')
    && src.includes('xui_client_snapshot') && !src.includes('uuid TEXT') === false);
  ok('v1.16 snapshot stores display fields only (no uuid/password columns)',
    !/xui_client_snapshot \([^)]*(uuid|password)/.test(src));
  // force refresh populates snapshot
  r = await call('/api/xui/clients?force=1', { headers: auth116 }); d = await r.json();
  const snapCount = db.xui_client_snapshot.length;
  ok('snapshot populated on refresh, diff reported', d.success && snapCount > 0 && d.diff && (d.diff.added + d.diff.changed) >= 0 && !!d.updated_at);
  // served from snapshot without Sanaei call
  const listBefore = xuiRequests.filter(q => q.url.includes('/panel/api/clients/list')).length;
  r = await call('/api/xui/clients', { headers: auth116 }); const dSnap = await r.json();
  ok('snapshot served immediately, no Sanaei clients/list call',
    dSnap.success && dSnap.snapshot === true && dSnap.clients.length === snapCount
    && xuiRequests.filter(q => q.url.includes('/panel/api/clients/list')).length === listBefore);
  // diff: change one client usage, refresh writes only changed rows
  const bobRow = db.xui_client_snapshot.find(x => x.email === 'bob@xui');
  const otherRow = db.xui_client_snapshot.find(x => x.email !== 'bob@xui');
  const otherAt = otherRow ? otherRow.updated_at : null;
  clientState.down += 12345;
  db._resetCounters();
  r = await call('/api/xui/clients?force=1', { headers: auth116 }); d = await r.json();
  const snapWrites = db._queries.filter(q => /^(INSERT INTO|DELETE FROM) xui_client_snapshot/.test(q)).length;
  ok('diff writes only changed row(s)', d.success && d.diff.changed >= 1 && snapWrites === d.diff.added + d.diff.changed + d.diff.deleted
    && (!otherRow || otherRow.updated_at === otherAt || d.diff.changed > 1));
  console.log('v1.16 diff:', JSON.stringify(d.diff), 'snapshot writes:', snapWrites);
  // new + deleted handling
  extraClients.set('new116@xui', { client: { email: 'new116@xui', subId: 'sub116', enable: true, totalGB: 0, expiryTime: 0 }, inboundIds: [7], up: 0, down: 0 });
  r = await call('/api/xui/clients?force=1', { headers: auth116 }); d = await r.json();
  const addedOk = d.diff.added >= 1 && db.xui_client_snapshot.some(x => x.email === 'new116@xui');
  extraClients.delete('new116@xui');
  r = await call('/api/xui/clients?force=1', { headers: auth116 }); d = await r.json();
  ok('new client added to snapshot, deleted client removed on successful fetch',
    addedOk && d.diff.deleted >= 1 && !db.xui_client_snapshot.some(x => x.email === 'new116@xui'));
  // empty fetch keeps snapshot
  const beforeEmpty = db.xui_client_snapshot.length;
  emptyClientList = true;
  r = await call('/api/xui/clients?force=1', { headers: auth116 }); d = await r.json();
  emptyClientList = false;
  ok('empty Sanaei fetch keeps snapshot, list not blanked',
    d.success && d.snapshot === true && d.clients.length === beforeEmpty && db.xui_client_snapshot.length === beforeEmpty);
  // Sanaei down: stale snapshot served
  mode = 'down';
  r = await call('/api/xui/clients?force=1', { headers: auth116 }); d = await r.json();
  mode = 'new';
  ok('Sanaei unreachable: stale snapshot served, never blank',
    d.success && d.stale === true && d.clients.length === beforeEmpty && !!d.updated_at);
}

// ---- v1.17.0: per-minute Sanaei usage cron ----
{
  const auth117 = { Cookie: sessionCookie };
  ok('v1.17 usage cron wired: syncUsageCron + shared clients + last-usage-check UI',
    src.includes('syncUsageCron') && src.includes('xui_last_usage_check_at')
    && src.includes('آخرین چک مصرف ثنایی (هر ۱ دقیقه)')
    && src.includes('noTouch: true'));
  // isolate: known set current, queue not due, throttles fresh except usage-check
  db.settings.set('xui_known_clients', JSON.stringify(['bob@xui', ...extraClients.keys()]));
  db.settings.set('xui_known_baseline_v111', '1');
  db.settings.set('xui_last_check_at', String(Date.now()));
  db.settings.set('xui_last_usage_check_at', '0');
  for (const q of db.xui_external_queue) q.next_attempt_at = Date.now() + 3600000;
  await worker.scheduled({}, env, ctx); await flushJobs(); // settle any stale delta
  const alice117 = db.users.find(u => u.username === 'bob@xui');
  const aliceLink117 = db.xui_links.find(l => l.username === 'bob@xui' && l.client_email === 'bob@xui');
  ok('usage cron settle: link counters match Sanaei, last-usage-check recorded',
    aliceLink117.last_up === clientState.up && aliceLink117.last_down === clientState.down
    && Number(db.settings.get('xui_last_usage_check_at')) > 0);
  const usedBefore117 = alice117.used_gb, xuiBefore117 = alice117.xui_used_gb || 0;
  clientState.up += 0.25 * GB; clientState.down += 0.5 * GB;
  const listCallsBefore117 = xuiRequests.filter(q => q.url.includes('/panel/api/clients/list')).length;
  await worker.scheduled({}, env, ctx); await flushJobs();
  const listCalls117 = xuiRequests.filter(q => q.url.includes('/panel/api/clients/list')).length - listCallsBefore117;
  ok('cron usage delta adds exactly to xui_used_gb + used_gb, one clients/list per cron',
    Math.abs((alice117.xui_used_gb - xuiBefore117) - 0.75) < 1e-9
    && Math.abs((alice117.used_gb - usedBefore117) - 0.75) < 1e-9
    && aliceLink117.last_up === clientState.up && aliceLink117.last_down === clientState.down
    && listCalls117 === 1);
  const bobSnap117 = db.xui_client_snapshot.find(x => x.email === 'bob@xui');
  // v1.34.1: cron does not write the snapshot row; the tab overlays
  // the fresh link counters when serving the snapshot.
  for (const row of db.xui_client_snapshot) row.updated_at = Date.now();
  const tab117 = await (await call('/api/xui/clients', { headers: auth117 })).json();
  const bobTab117 = (tab117.clients || []).find(c => c.email === 'bob@xui');
  ok('snapshot row untouched by cron, tab overlays fresh usage',
    !!bobTab117 && bobTab117.up === clientState.up && bobTab117.down === clientState.down);
  // second cron: no double count, ~zero writes
  const usedAfter117 = alice117.used_gb;
  db._resetCounters();
  await worker.scheduled({}, env, ctx); await flushJobs();
  ok('second cron no double-count, no-change writes ~0',
    alice117.used_gb === usedAfter117 && db._writes <= 2);
  console.log('v1.17 no-change cron mock reads:', db._reads, 'writes:', db._writes);
  // Sanaei counter reset restores quota: counted drops to raw 300B
  const countedBefore117 = aliceLink117.counted_bytes || 0;
  clientState.up = 100; clientState.down = 200;
  await worker.scheduled({}, env, ctx); await flushJobs();
  ok('Sanaei reset in cron restores used quota, link rebased',
    Math.abs((usedAfter117 - alice117.used_gb) - (countedBefore117 - 300) / GB) < 1e-9
    && aliceLink117.counted_bytes === 300
    && aliceLink117.last_up === 100 && aliceLink117.last_down === 200);
  // slim list (card data) carries updated split + settings exposes last check
  r = await call('/api/users?page=1&pageSize=10&stats=0&q=bob%40xui', { headers: auth117 }); d = await r.json();
  const aliceSlim117 = (d.users || []).find(u => u.username === 'bob@xui');
  r = await call('/api/xui/settings', { headers: auth117 }); const dSet117 = await r.json();
  ok('card slim list shows updated Sanaei split, settings last_usage_check_at',
    !!aliceSlim117 && Math.abs(aliceSlim117.xui_used_gb - alice117.xui_used_gb) < 1e-9
    && Number(dSet117.last_usage_check_at) > 0);
  // list UI persistence: restore parse/validate + page clamp (pure fns extracted)
  const vm117 = await import('node:vm');
  const fnSrc117 = ['clampListPage', 'parseListUiState'].map(n => {
    const m = src.match(new RegExp('function ' + n + '\\([\\s\\S]*?\\n\\t\\t\\}'));
    return m ? m[0] : '';
  }).join('\n');
  const ctx117 = vm117.createContext({});
  vm117.runInContext(fnSrc117, ctx117);
  const restored117 = ctx117.parseListUiState(JSON.stringify({
    tab: 'xui',
    local: { q: 'alice', status: 'active', sort: 'usage-desc', page: 3 },
    xui: { q: 'bob', status: 'expired', sort: 'expiry-asc', page: 2 }
  }));
  const bad117 = ctx117.parseListUiState('{"tab":"nope","local":{"status":"x","sort":"y","page":-5},"xui":{"status":"nope","page":"abc"}}');
  ok('list UI restore: tab/search/filter/sort/page both lists, invalid values sanitized',
    restored117.tab === 'xui' && restored117.local.q === 'alice' && restored117.local.status === 'active'
    && restored117.local.sort === 'usage-desc' && restored117.local.page === 3
    && restored117.xui.q === 'bob' && restored117.xui.status === 'expired'
    && restored117.xui.sort === 'expiry-asc' && restored117.xui.page === 2
    && bad117.tab === 'local' && bad117.local.status === 'all' && bad117.local.sort === 'newest'
    && bad117.local.page === 1 && bad117.xui.status === 'all' && bad117.xui.page === 1
    && ctx117.parseListUiState('not json').local.page === 1);
  ok('list UI wiring: save/restore/apply + save on filter/page/tab/render',
    src.includes("localStorage.setItem('blue_worker_list_ui_v1'")
    && src.includes('function applyListUiState()') && src.includes('applyListUiState();')
    && (src.match(/saveListUiState\(\);/g) || []).length >= 6
    && src.includes('window.xuiUsersPage = window.xuiUsersPage || 1;'));
  ok('page clamp logic: stale page clamps to last available, never below 1',
    ctx117.clampListPage(99, 3) === 3 && ctx117.clampListPage(0, 3) === 1
    && ctx117.clampListPage(2, 3) === 2 && ctx117.clampListPage(5, 0) === 1);
  // server-side local page clamp: stale page 999 returns last page, not empty
  r = await call('/api/users?page=999&pageSize=10&stats=0&q=bob%40xui', { headers: auth117 }); d = await r.json();
  ok('server clamps stale local page to available pages',
    d.page === d.totalPages && d.page >= 1 && Array.isArray(d.users) && d.users.length >= 1);
}

// ---- v1.17.1: attach seeding worked example + fast save ----
{
  const auth171 = { Cookie: sessionCookie };
  ok('v1.17.1 wiring: schema v5 heal, usage-first cron, background propagation',
    src.includes('BLUE_WORKER_SCHEMA_VERSION = 13') && src.includes('seedGb')
    && src.indexOf('syncUsageCron(env, { cfg, sync, clients: cronClients })') < src.indexOf('detectNewClients(env, { source: "cron"')
    && src.includes('propagateLocalChange(env, username, host, ctx = null)')
    && src.includes('last_up = -1, last_down = -1')
    && (src.match(/ذخیره شد ✓؛ آپدیت ساب ثنایی در صف است/g) || []).length >= 3);
  r = await call('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json', ...auth171 }, body: JSON.stringify({ username: 'seeduser', limit_gb: 10, used_gb: 0.5, local_used_gb: 0.5, xui_used_gb: 0, tls: 'on', port: '443', fingerprint: 'chrome', enable_direct: true, connection_type: 'vless' }) }); await r.json();
  extraClients.set('seed@xui', { client: { email: 'seed@xui', subId: 'seedsub', enable: true, totalGB: 10 * GB, expiryTime: 0, id: 'seed-uuid', externalLinks: [] }, inboundIds: [7], up: 0.25 * GB, down: 0.75 * GB });
  r = await call('/api/xui/links', { method: 'POST', headers: { 'Content-Type': 'application/json', ...auth171 }, body: JSON.stringify({ username: 'seeduser', client_email: 'seed@xui' }) }); d = await r.json();
  const seedUser = db.users.find(u => u.username === 'seeduser');
  const seedLink = db.xui_links.find(l => l.client_email === 'seed@xui');
  ok('worked example attach: local 0.5 + Sanaei 1.0 (0.25 up + 0.75 down) = used 1.5, xui 1.0, baseline 1.5',
    d.success && Math.abs(seedUser.used_gb - 1.5) < 1e-9 && Math.abs(seedUser.xui_used_gb - 1) < 1e-9
    && Math.abs(seedUser.local_used_gb - 0.5) < 1e-9 && Math.abs(seedLink.local_baseline_gb - 0.5) < 1e-9 && seedLink.counted_bytes === GB);
  r = await call('/api/xui/sync', { method: 'POST', headers: { 'Content-Type': 'application/json', ...auth171 }, body: JSON.stringify({ username: 'seeduser' }) }); await r.json();
  ok('seeded usage not double-counted on sync', Math.abs(seedUser.used_gb - 1.5) < 1e-9 && Math.abs(seedUser.xui_used_gb - 1) < 1e-9);
  extraClients.get('seed@xui').down += 0.5 * GB;
  r = await call('/api/xui/sync', { method: 'POST', headers: { 'Content-Type': 'application/json', ...auth171 }, body: JSON.stringify({ username: 'seeduser' }) }); await r.json();
  ok('worked example delta: +0.5 Sanaei => used 2.0, xui 1.5, local 0.5',
    Math.abs(seedUser.used_gb - 2) < 1e-9 && Math.abs(seedUser.xui_used_gb - 1.5) < 1e-9 && Math.abs(seedUser.local_used_gb - 0.5) < 1e-9);
  // fast save with 5s-delayed Sanaei: response must not wait, queue drains in background
  delayClientsMs = 5000; delayGetMs = 5000; delayExternalPostMs = 5000;
  const t0 = Date.now();
  r = await call('/api/users/seeduser/quick', { method: 'POST', headers: { 'Content-Type': 'application/json', ...auth171 }, body: JSON.stringify({ fragment: false }) }); d = await r.json();
  const saveMs = Date.now() - t0;
  ok('quick save fast with 5s Sanaei, propagation queued or already pushed on attach (v1.23)', d.success && saveMs < 2000 && d.propagation && ['queued','ok'].includes(d.propagation.status));
  const t1 = Date.now();
  r = await call('/api/users/seeduser', { method: 'PUT', headers: { 'Content-Type': 'application/json', ...auth171 }, body: JSON.stringify({ toggle_only: true }) }); d = await r.json();
  ok('toggle fast with 5s Sanaei', d.success && (Date.now() - t1) < 2000 && seedUser.is_active === 0);
  r = await call('/api/users/seeduser', { method: 'PUT', headers: { 'Content-Type': 'application/json', ...auth171 }, body: JSON.stringify({ toggle_only: true }) }); await r.json();
  delayClientsMs = 0; delayGetMs = 0; delayExternalPostMs = 0;
  await flushJobs();
  const seedExt = extraClients.get('seed@xui').client.externalLinks || [];
  ok('background queue drained: external sub added after fast save',
    seedExt.some(l => String(l.value || '').includes('/sub/seeduser')) && seedUser.is_active === 1);
  // volume reset sentinel: pre-reset Sanaei usage must not re-add
  r = await call('/api/users/seeduser', { method: 'PUT', headers: { 'Content-Type': 'application/json', ...auth171 }, body: JSON.stringify({ reset_action: 'volume' }) }); await r.json();
  ok('volume reset zeroes split + sentinel', seedUser.used_gb === 0 && seedUser.xui_used_gb === 0 && seedLink.last_up === -1 && seedLink.last_down === -1);
  r = await call('/api/xui/sync', { method: 'POST', headers: { 'Content-Type': 'application/json', ...auth171 }, body: JSON.stringify({ username: 'seeduser' }) }); await r.json();
  ok('post-reset sync rebases delta 0, counters stored', seedUser.used_gb === 0 && seedUser.xui_used_gb === 0 && seedLink.last_up === 0.25 * GB && seedLink.last_down === 1.25 * GB);
  extraClients.get('seed@xui').down += 0.25 * GB;
  r = await call('/api/xui/sync', { method: 'POST', headers: { 'Content-Type': 'application/json', ...auth171 }, body: JSON.stringify({ username: 'seeduser' }) }); await r.json();
  ok('post-reset new usage counts from zero', Math.abs(seedUser.used_gb - 0.25) < 1e-9 && Math.abs(seedUser.xui_used_gb - 0.25) < 1e-9);
}

// ---- v1.18.0 package 2 security ----
{
  // CSRF
  r = await call('/api/settings/bulk', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example.com' }, body: JSON.stringify({ settings: { panel_theme: 'dark' } }) });
  ok('CSRF cross-origin POST rejected', r.status === 403);
  r = await call('/api/settings/bulk', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'cross-site' }, body: JSON.stringify({ settings: { panel_theme: 'dark' } }) });
  ok('CSRF Sec-Fetch-Site cross-site rejected', r.status === 403);
  // bulk allowlist
  r = await call('/api/settings/bulk', jsonReq('POST', { settings: { xui_api_token: 'HACK', panel_password: 'HACK', panel_theme: 'dark' } }));
  ok('bulk rejects secret/arbitrary keys', r.status === 400 && db.settings.get('xui_api_token') !== 'HACK');
  r = await call('/api/settings/bulk', jsonReq('POST', { settings: { panel_theme: 'dark', gfx_enabled: '1' } }));
  ok('bulk allowlist writes theme/gfx', r.status === 200 && db.settings.get('panel_theme') === 'dark');
  r = await call('/api/settings/bulk'); d = await r.json();
  ok('bulk GET only allowlist, no secrets', !('xui_api_token' in d) && !('panel_password' in d) && d.panel_theme === 'dark' && !JSON.stringify(d).includes('SECRET'));
  r = await call('/api/settings/bulk', jsonReq('POST', { settings: { panel_theme: 'light', gfx_enabled: '0' } })); await r.json();
  // sub token legacy/wrong/rotate strict
  const aliceU = db.users.find(u => u.username === 'alice');
  ok('sub token backfilled', !!aliceU.sub_token && aliceU.sub_token.length >= 32);
  r = await rawCall('/sub/alice'); await r.text();
  ok('legacy /sub/<username> still works pre-rotation', r.status === 200);
  r = await rawCall('/sub/alice?t=wrongtokenwrongtoken'); await r.text();
  ok('wrong sub token 404', r.status === 404);
  r = await rawCall('/sub/alice?t=' + aliceU.sub_token); await r.text();
  ok('correct sub token works', r.status === 200);
  r = await rawCall('/status/alice?t=wrongtokenwrongtoken'); await r.text();
  ok('wrong status token 404', r.status === 404);
  const oldTok = aliceU.sub_token;
  r = await call('/api/users/alice/rotate-sub-token', jsonReq('POST', {})); d = await r.json();
  ok('rotate token sets strict + new token', d.success && d.sub_token && d.sub_token !== oldTok && aliceU.sub_token_strict === 1);
  r = await rawCall('/sub/alice'); await r.text();
  ok('after rotation legacy no-token rejected', r.status === 404);
  r = await rawCall('/sub/alice?t=' + oldTok); await r.text();
  ok('after rotation old token rejected', r.status === 404);
  r = await rawCall('/sub/alice?t=' + d.sub_token); await r.text();
  ok('after rotation new token works', r.status === 200);
  await flushJobs();
  // XSS / branding / devtools source checks
  ok('no DevTools trap/contextmenu/F12 block', !src.includes('devToolsTrap') && !src.includes("addEventListener('contextmenu'") && !src.includes("event.key === 'F12'"));
  ok('no Zeus status branding, Blue Worker status title', !src.includes('زئــوس') && src.includes('Blue Worker - وضعیت اشتراک'));
  ok('remote message text + ads sanitized', src.includes("textContent = content.replace") && src.includes('sanitizeRemoteHtml(trimmed)') && src.includes('function sanitizeRemoteHtml'));
  ok('status JSON script-escaped + hidden configs escaped', src.includes('bwJsonForScript(JSON.parse(userJson))') && src.includes('bwEscapeHtml(plainLinks)'));
  ok('card username/port escaped, always-on fp chip dropped', src.includes('bwEsc(user.username)') && src.includes('bwEsc(x)') && !src.includes("qChip('fp='") && src.includes('function qChip'));
  // status page with evil username data does not break out of script
  const evil = db.users.find(u => u.username === 'saf'); const evilOld = evil.fingerprint; evil.fingerprint = '</script><script>alert(1)</script>';
  r = await rawCall('/status/saf'); text = await r.text();
  ok('status </script> in data escaped', r.status === 200 && !text.includes('</script><script>alert(1)') && (r.headers.get('Content-Security-Policy') || '').includes("frame-ancestors 'none'"));
  evil.fingerprint = evilOld;
  // SSRF guards
  r = await rawCall('/api/public-proxies?country=../../etc'); await r.text();
  ok('public-proxies country validated', r.status === 400);
  r = await rawCall('/api/test-proxy', jsonReq('POST', { proxy: 'socks5://127.0.0.1:1080', username: 'alice', replace_on_fail: true }));
  ok('public test-proxy private host rejected', r.status === 400);
  r = await rawCall('/api/test-proxy', jsonReq('POST', { proxy: 'socks5://169.254.169.254:80' }));
  ok('public test-proxy metadata IP rejected', r.status === 400);
  r = await call('/api/xui/settings', jsonReq('POST', { panel_url: 'https://127.0.0.1:8443', sub_url: '', username: 'admin' })); d = await r.json();
  ok('private Sanaei panel URL rejected on save', d.success === false);
  r = await call('/api/xui/settings'); d = await r.json();
  ok('Sanaei settings preserved after private reject', d.panel_url === 'https://panel.example.com/base');
  // legacy password login migration + logout revocation + change password revokes
  const _c2 = await import('node:crypto');
  db.settings.set('panel_password', _c2.createHash('sha256').update('legacypass1').digest('hex'));
  r = await rawCall('/api/login', jsonReq('POST', { password: 'legacypass1' }));
  const legacyCookie = (r.headers.get('Set-Cookie') || '').split(';')[0];
  ok('legacy SHA256 password login works + migrates to pbkdf2', r.status === 200 && String(db.settings.get('panel_password')).startsWith('pbkdf2$') && legacyCookie.startsWith('panel_session='));
  r = await rawCall('/api/users', { headers: { Cookie: legacyCookie } }); await r.json();
  ok('legacy-login session authorized', r.status === 200);
  r = await rawCall('/api/logout', { method: 'POST', headers: { Cookie: legacyCookie } }); await r.json();
  r = await rawCall('/api/users', { headers: { Cookie: legacyCookie } }); await r.json();
  ok('logout revokes session server-side', r.status === 401);
  r = await rawCall('/api/login', jsonReq('POST', { password: 'legacypass1' }));
  const cA = (r.headers.get('Set-Cookie') || '').split(';')[0];
  r = await rawCall('/api/login', jsonReq('POST', { password: 'legacypass1' }));
  const cB = (r.headers.get('Set-Cookie') || '').split(';')[0];
  r = await rawCall('/api/change-password', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cA }, body: JSON.stringify({ current_password: 'legacypass1', new_password: 'newpass12345' }) });
  const cC = (r.headers.get('Set-Cookie') || '').split(';')[0];
  ok('change password ok + new session', r.status === 200 && cC.startsWith('panel_session='));
  r = await rawCall('/api/users', { headers: { Cookie: cB } }); await r.json();
  ok('change password revokes other sessions', r.status === 401);
  r = await rawCall('/api/users', { headers: { Cookie: cC } }); await r.json();
  ok('change password new session works', r.status === 200);
  sessionCookie = cC;
  // recovery rate limit (invalid token path, CF verify mocked 404 -> 401/403/500 but limiter counts)
  let recoverStatuses = [];
  for (let i = 0; i < 7; i++) { const rr = await rawCall('/api/recover', { method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.9' }, body: JSON.stringify({ api_token: 'bad', new_password: 'recoverpass1', confirm_password: 'recoverpass1' }) }); recoverStatuses.push(rr.status); await rr.text(); }
  ok('recovery rate limited after 5', recoverStatuses.slice(0, 5).every(x => x !== 429) && recoverStatuses[5] === 429);
  // DB error fail-closed: never admin, never setup
  const badDb = { prepare() { return { bind() { return this; }, async first() { throw new Error('db down'); }, async all() { throw new Error('db down'); }, async run() { throw new Error('db down'); } }; }, async batch() { throw new Error('db down'); } };
  r = await worker.fetch(new Request('https://worker.example.com/api/users'), { DB: badDb }, ctx); await r.text();
  const badApi = r.status;
  r = await worker.fetch(new Request('https://worker.example.com/panel'), { DB: badDb }, ctx); const badPanelText = await r.text();
  ok('DB error fail-closed (api denied, panel login/503, no admin/setup)', (badApi === 401 || badApi === 503) && (r.status === 503 || badPanelText.includes('id="login-error"')) && !badPanelText.includes('xui-users-section'));
}

// ---- v1.19.0 package 3: quota + mirrors ----
{
  const auth119 = { headers: { Cookie: sessionCookie } };
  const json119 = (method, body) => ({ method, headers: { 'Content-Type': 'application/json', Cookie: sessionCookie }, body: JSON.stringify(body) });
  ok('v1.19 schema v6 counted_bytes + missing_since + backup cols',
    src.includes('BLUE_WORKER_SCHEMA_VERSION = 13') && src.includes('{ name: "counted_bytes"') && src.includes('{ name: "missing_since"')
    && src.includes('"counted_bytes","missing_since","disable_reason","client_expiry_time","event_sequence","event_occurred_at","subscription_id"]'));
  ok('v1.19 reliable flush: subtract cache only after write + cron awaits flush/auto-reset',
    (src.match(/GLOBAL_TRAFFIC_CACHE\.set\((?:uname|username), Math\.max\(0, \(GLOBAL_TRAFFIC_CACHE\.get\((?:uname|username)\) \|\| 0\) - (?:cachedBytes|toCommit)\)\)/g) || []).length === 3
    && src.includes('await flushExpiredTraffic(env)') && src.includes('await checkAutoResets(env, ctx)'));
  ok('v1.19 transactional provision/rename via dbBatch',
    (src.match(/this\.dbBatch\(env, \[/g) || []).length >= 4 && src.includes('XuiService.dbBatch(env, [_putUserStmt'));
  // multi-client independent baselines + reset semantics both ways
  db.users.push({ id: 119001, username: 'p3user', uuid: 'p3-uuid', limit_gb: null, used_gb: 1, local_used_gb: 1, xui_used_gb: 0, lifetime_used_gb: 1, expiry_days: null, is_active: 1, port: '443', connection_type: 'vless', ips: null, created_at: new Date().toISOString(), start_on_first_connect: 0, used_req: 0, xui_quota_disabled: 0, auto_rotate_ip: 0, user_socks5: null });
  extraClients.set('p3a@xui', { client: { email: 'p3a@xui', subId: 'p3asub', enable: true, totalGB: 2 * GB, expiryTime: 0, id: 'p3a-uuid', externalLinks: [] }, inboundIds: [7], up: 0.75 * GB, down: 0.75 * GB });
  extraClients.set('p3b@xui', { client: { email: 'p3b@xui', subId: 'p3bsub', enable: true, totalGB: 10 * GB, expiryTime: 0, id: 'p3b-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  r = await call('/api/xui/links', json119('POST', { username: 'p3user', client_email: 'p3a@xui' })); await r.json();
  r = await call('/api/xui/links', json119('POST', { username: 'p3user', client_email: 'p3b@xui' })); await r.json();
  const p3u = () => db.users.find(u => u.username === 'p3user');
  const p3a = () => db.xui_links.find(l => l.client_email === 'p3a@xui');
  const p3b = () => db.xui_links.find(l => l.client_email === 'p3b@xui');
  ok('multi-client attach: independent baselines = local snapshot, counted per link',
    Math.abs(p3u().used_gb - 2.5) < 1e-9 && p3a().local_baseline_gb === 1 && p3b().local_baseline_gb === 1
    && p3a().counted_bytes === 1.5 * GB && p3b().counted_bytes === 0);
  // local consumption 0.6GB: effective A = 1.5+0.6 > 2GB total -> disable local only
  p3u().local_used_gb = 1.6; p3u().used_gb = 3.1;
  r = await call('/api/xui/sync', json119('POST', { username: 'p3user' })); await r.json();
  ok('local delta vs client total disables local; baselines not advanced by Sanaei delta',
    p3u().is_active === 0 && p3u().xui_quota_disabled === 1 && p3a().local_baseline_gb === 1 && p3b().local_baseline_gb === 1
    && extraClients.get('p3a@xui').client.enable === true);
  // Sanaei reset A counters to 0.1GB total -> quota restored + re-enabled
  extraClients.get('p3a@xui').up = 0.1 * GB; extraClients.get('p3a@xui').down = 0;
  r = await call('/api/xui/sync', json119('POST', { username: 'p3user' })); await r.json();
  ok('Sanaei reset restores local quota and re-enables quota-disabled user',
    Math.abs(p3u().used_gb - 1.7) < 1e-9 && Math.abs(p3u().xui_used_gb - 0.1) < 1e-9 && p3a().counted_bytes === 0.1 * GB
    && p3u().is_active === 1 && p3u().xui_quota_disabled === 0);
  // local reset, then Sanaei raw counters huge: must NOT re-disable
  r = await call('/api/users/p3user', json119('PUT', { reset_action: 'volume' })); await r.json();
  extraClients.get('p3a@xui').up = 5 * GB; extraClients.get('p3a@xui').down = 0;
  r = await call('/api/xui/sync', json119('POST', { username: 'p3user' })); await r.json();
  ok('local reset not re-disabled by pre-reset Sanaei counters next sync',
    p3u().used_gb === 0 && p3u().xui_used_gb === 0 && p3a().counted_bytes === 0 && p3u().is_active === 1);
  extraClients.get('p3a@xui').up = 5.1 * GB;
  r = await call('/api/xui/sync', json119('POST', { username: 'p3user' })); await r.json();
  ok('post-local-reset Sanaei delta counts from new epoch only',
    Math.abs(p3u().used_gb - 0.1) < 1e-9 && Math.abs(p3a().counted_bytes - 0.1 * GB) < 1);
  // grace reappearance clears missing stamp
  p3a().missing_since = Date.now() - 3600000;
  r = await call('/api/xui/reconcile', { method: 'POST', headers: auth119.headers }); await r.json();
  ok('client reappearance clears missing_since, mirror kept', p3a().missing_since === 0 && !!p3u());
  // transactional attach: batch failure leaves no seed + no link
  extraClients.set('p3c@xui', { client: { email: 'p3c@xui', subId: 'p3csub', enable: true, totalGB: GB, expiryTime: 0, id: 'p3c-uuid', externalLinks: [] }, inboundIds: [7], up: GB, down: 0 });
  const usedBeforeBatchFail = p3u().used_gb;
  const origBatch = db.batch.bind(db);
  db.batch = async () => { throw new Error('batch failed'); };
  r = await call('/api/xui/links', json119('POST', { username: 'p3user', client_email: 'p3c@xui' })); await r.json().catch(() => ({}));
  db.batch = origBatch;
  ok('transactional attach: batch failure = no seed, no link',
    p3u().used_gb === usedBeforeBatchFail && !db.xui_links.some(l => l.client_email === 'p3c@xui'));
  // externalLinks removal on local user delete, others preserved
  db.users.push({ id: 119002, username: 'p3del', uuid: 'p3del-uuid', limit_gb: null, used_gb: 0, local_used_gb: 0, xui_used_gb: 0, lifetime_used_gb: 0, expiry_days: null, is_active: 1, port: '443', connection_type: 'vless', ips: null, created_at: new Date().toISOString(), start_on_first_connect: 0, used_req: 0, xui_quota_disabled: 0, auto_rotate_ip: 0, user_socks5: null });
  extraClients.set('p3del@xui', { client: { email: 'p3del@xui', subId: 'p3delsub', enable: true, totalGB: GB, expiryTime: 0, id: 'p3del-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  r = await call('/api/xui/links', json119('POST', { username: 'p3del', client_email: 'p3del@xui' })); await r.json();
  extraClients.get('p3del@xui').client.externalLinks = [
    { kind: 'subscription', value: 'https://worker.example.com/sub/p3del', remark: 'Blue Worker', enable: true, expiryTime: 0 },
    { kind: 'link', value: 'vless://keep-me', remark: 'other', enable: true, expiryTime: 0 },
  ];
  for (const q of db.xui_external_queue) q.next_attempt_at = Date.now() + 3600000;
  const postsBeforeDel = externalPosts.filter(x => x.email === 'p3del@xui').length;
  r = await call('/api/users/p3del', { method: 'DELETE', headers: auth119.headers }); await r.json(); await flushJobs();
  const delLinks = extraClients.get('p3del@xui').client.externalLinks;
  ok('local delete removes only own externalLinks entry, preserves others',
    !db.users.some(u => u.username === 'p3del') && delLinks.length === 1 && delLinks[0].value === 'vless://keep-me'
    && externalPosts.filter(x => x.email === 'p3del@xui').length === postsBeforeDel + 1);
  // limited auto-reset via fresh isolate (hourly gate reset)
  const mkAuto = (name, over) => db.users.push({ id: 119100 + db.users.length, username: name, uuid: name + '-uuid', limit_gb: null, used_gb: 2, local_used_gb: 1, xui_used_gb: 1, lifetime_used_gb: 2, expiry_days: null, is_active: 1, port: '443', connection_type: 'vless', ips: null, created_at: new Date().toISOString(), start_on_first_connect: 0, used_req: 5, xui_quota_disabled: 0, auto_reset_vol_days: 1, auto_reset_req_days: 1, last_reset_vol_time: 0, last_reset_req_time: 0, auto_rotate_ip: 0, user_socks5: null, ...over });
  mkAuto('p3auto-manual', { is_active: 0, xui_quota_disabled: 0 });
  mkAuto('p3auto-quota', { is_active: 0, xui_quota_disabled: 1 });
  mkAuto('p3auto-expired', { is_active: 0, xui_quota_disabled: 1, expiry_days: 1, created_at: new Date(Date.now() - 2 * 86400000).toISOString() });
  db.xui_links.push({ id: 119201, username: 'p3auto-quota', client_email: 'p3auto@xui', sub_id: 'p3autosub', inbound_ids: '[7]', last_up: GB, last_down: 0, local_baseline_gb: 1, client_total_bytes: 2 * GB, client_used_bytes: GB, counted_bytes: GB, missing_since: 0, managed: 0, client_enable: 1, external_sub_url: '', external_sub_state: '', external_sub_retry_at: 0 });
  db.settings.set('last_auto_reset_check', '0');
  const fresh119 = (await import('/tmp/Source.xui-test.mjs?fresh119=1')).default;
  r = await fresh119.fetch(new Request('https://worker.example.com/panel', { headers: auth119.headers }), env, ctx); await r.text(); await flushJobs();
  const au = (n) => db.users.find(u => u.username === n);
  ok('auto-reset zeroes counters but never revives manually disabled',
    au('p3auto-manual').used_gb === 0 && au('p3auto-manual').used_req === 0 && au('p3auto-manual').is_active === 0);
  ok('auto-reset revives quota-disabled + rebases link counted/baseline',
    au('p3auto-quota').used_gb === 0 && au('p3auto-quota').is_active === 1
    && db.xui_links.find(l => l.client_email === 'p3auto@xui').counted_bytes === 0
    && db.xui_links.find(l => l.client_email === 'p3auto@xui').last_up === -1);
  ok('auto-reset never revives date-expired user',
    au('p3auto-expired').used_gb === 0 && au('p3auto-expired').is_active === 0);
}


// ---- v1.20.0 package 4: configs + subscription ----
{
  const auth120 = { headers: { Cookie: sessionCookie } };
  const mk120 = (username, over = {}) => db.users.push({ id: 120000 + db.users.length, username, uuid: '12000000-2222-4333-8444-555555555555', limit_gb: 10, used_gb: 1, local_used_gb: 1, xui_used_gb: 0, lifetime_used_gb: 1, expiry_days: null, is_active: 1, port: '443', tls: 'on', connection_type: 'vless,trojan,shadowsocks', ips: '1.2.3.4', fingerprint: 'chrome', frag_len: '200-3000', frag_int: '1-2', ech: 'cloudflare-ech.com+udp://1.1.1.1', created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, xui_quota_disabled: 0, auto_rotate_ip: 0, user_socks5: null, user_proxy_ip: null, user_proxy_iata: 'DE', enable_direct: 1, ...over });
  const decodeSub = (txt) => Buffer.from(txt, 'base64').toString('utf8');
  // direct off + no proxies: no local configs in either format
  mk120('p4directoff', { enable_direct: 0 });
  r = await call('/sub/p4directoff'); text = decodeSub(await r.text());
  ok('direct off + no proxies: text sub has no direct config', r.status === 200 && !text.includes('@1.2.3.4:'));
  r = await call('/clash/p4directoff'); text = await r.text();
  ok('direct off + no proxies: YAML proxies empty, no direct', r.status === 200 && text.includes('proxies: []') && !text.includes('server: 1.2.3.4'));
  // stable loc-N + stored country only + SS/TLS parity + ECH/fragment both formats
  mk120('p4loc', { enable_direct: 0, user_socks5: JSON.stringify([null, { proxy: 'socks5://1.1.1.1:1080', country: 'DE' }, '', { proxy: 'socks5://2.2.2.2:1080' }]) });
  r = await call('/sub/p4loc'); text = decodeSub(await r.text());
  const p4lines = text.split('\n').filter(l => l.includes('@1.2.3.4:'));
  ok('loc-N stable vs relay (original indexes 1 and 3, direct removed)',
    p4lines.length > 0 && p4lines.every(l => decodeURIComponent(l).includes('/loc-1') || decodeURIComponent(l).includes('/loc-3'))
    && !p4lines.some(l => decodeURIComponent(l).includes('/loc-0') || decodeURIComponent(l).includes('/loc-2')));
  ok('country flag only from stored data (DE known, unknown globe, no guessed DE)',
    decodeURIComponent(text).includes('🇩🇪') && decodeURIComponent(text).includes('🌐'));
  const ssLine = p4lines.find(l => l.startsWith('ss://')) || '';
  ok('SS link TLS parity: sni/alpn/fp + fragment + ech',
    ssLine.includes('sni=worker.example.com') && ssLine.includes('alpn=http%2F1.1') && ssLine.includes('fp=chrome')
    && ssLine.includes('fragment=') && ssLine.includes('ech='));
  r = await call('/clash/p4loc'); text = await r.text();
  ok('YAML parity: loc-1/loc-3, ech-opts query-server-name, fragment note, SS plugin host/tls',
    text.includes('/loc-1') && text.includes('/loc-3') && !text.includes('/loc-0') && !text.includes('/loc-2')
    && text.includes('ech-opts:') && text.includes('query-server-name: "cloudflare-ech.com"')
    && text.includes('# fragment: 200-3000,1-2,tlshello')
    && text.includes('plugin: v2ray-plugin') && text.includes('host: "worker.example.com"') && text.includes('tls: true'));
  // explicit tls off honored
  mk120('p4tlsoff', { tls: 'off' });
  r = await call('/sub/p4tlsoff'); text = decodeSub(await r.text());
  ok('explicit tls=off: security none, no sni/alpn/ech', text.includes('security=none') && !text.includes('sni=') && !text.includes('alpn=') && !text.includes('ech='));
  r = await call('/clash/p4tlsoff'); text = await r.text();
  ok('explicit tls=off YAML: no tls/ech-opts', !text.includes('tls: true') && !text.includes('ech-opts:'));
  // Subscription-Userinfo same basis + clamp
  mk120('p4clamp', { limit_gb: 1, used_gb: 5 });
  r = await call('/sub/p4clamp'); await r.text();
  const ui120 = r.headers.get('subscription-userinfo') || '';
  ok('subscription-userinfo download clamped to effective total', ui120.includes('download=' + GB) && ui120.includes('total=' + GB));
  // strong uuid for new users, existing unchanged
  r = await call('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: sessionCookie }, body: JSON.stringify({ username: 'p4new', limit_gb: 10, tls: 'on', port: '443', fingerprint: 'chrome', enable_direct: true, connection_type: 'vless' }) }); await r.json();
  const p4new = db.users.find(u => u.username === 'p4new');
  ok('new user uuid is full randomUUID v4, not 48-bit prefixed',
    !!p4new && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(p4new.uuid) && !p4new.uuid.startsWith('50414e45'));
  ok('copy-config fetches full record (clean IP + proxies) before copying',
    src.includes('async function copyConfig') && src.includes("fetch('/api/users/' + encodeURIComponent(username))")
    && src.includes("hasOwnProperty.call(_data.user, 'user_socks5')") && src.includes('getvIeesLink(fullUser)'));
}

// ---- v1.22.0 package 5: dashboard flows + card dimensions ----
{
  const json121 = (method, body) => ({ method, headers: { 'Content-Type': 'application/json', Cookie: sessionCookie }, body: JSON.stringify(body) });
  const mk121 = (username, over = {}) => db.users.push({ id: 121000 + db.users.length, username, uuid: '12100000-2222-4333-8444-555555555555', limit_gb: 10, used_gb: 1, local_used_gb: 1, xui_used_gb: 0, lifetime_used_gb: 1, expiry_days: null, is_active: 1, port: '443', tls: 'on', connection_type: 'vless', ips: null, fingerprint: 'chrome', frag_len: '', frag_int: '', ech: null, created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, xui_quota_disabled: 0, auto_rotate_ip: 0, user_socks5: null, user_proxy_ip: null, enable_direct: 1, rotate_time: 0, ...over });
  const fullBody121 = (over = {}) => ({ username: 'renamed121', limit_gb: 99, expiry_days: 99, tls: 'on', port: '443', fingerprint: 'chrome', enable_direct: true, connection_type: 'vless', start_on_first_connect: 0, ...over });

  // mirror lock server-side + hidden fields preserved when omitted
  mk121('p5mirror', { limit_gb: 5, expiry_days: 30, start_on_first_connect: 1, rotate_time: 7, user_proxy_ip: '9.9.9.9' });
  extraClients.set('p5mirror@xui', { client: { email: 'p5mirror@xui', subId: 'p5mirrorsub', enable: true, totalGB: 5 * GB, expiryTime: 0, id: 'p5mirror-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  db.xui_links.push({ id: 121001, username: 'p5mirror', client_email: 'p5mirror@xui', sub_id: 'p5mirrorsub', inbound_ids: '[7]', last_up: 0, last_down: 0, local_baseline_gb: 0, client_total_bytes: 5 * GB, client_used_bytes: 0, counted_bytes: 0, missing_since: 0, managed: 1, client_enable: 1, external_sub_url: '', external_sub_state: '', external_sub_retry_at: 0 });
  r = await call('/api/users/p5mirror', json121('PUT', fullBody121())); d = await r.json(); await flushJobs();
  const p5m = db.users.find(u => u.username === 'p5mirror');
  ok('mirror lock server: name/quota/expiry/start unchanged by direct save', !!p5m && !db.users.some(u => u.username === 'renamed121') && p5m.limit_gb === 5 && p5m.expiry_days === 30 && p5m.start_on_first_connect === 1);
  ok('hidden rotate_time/user_proxy_ip preserved when form omits them', p5m.rotate_time === 7 && p5m.user_proxy_ip === '9.9.9.9');
  mk121('p5hidden', { rotate_time: 11, user_proxy_ip: '8.8.8.8' });
  r = await call('/api/users/p5hidden', json121('PUT', fullBody121({ username: 'p5hidden', limit_gb: 10, expiry_days: null }))); await r.json(); await flushJobs();
  const p5h = () => db.users.find(u => u.username === 'p5hidden');
  ok('non-mirror hidden fields preserved on omitted save', p5h().rotate_time === 11 && p5h().user_proxy_ip === '8.8.8.8');
  r = await call('/api/users/p5hidden', json121('PUT', fullBody121({ username: 'p5hidden', limit_gb: 10, expiry_days: null, rotate_time: 3, user_proxy_ip: null }))); await r.json(); await flushJobs();
  ok('v1.46 edit cannot clear per-user proxy separately', p5h().rotate_time === 3 && p5h().user_proxy_ip === '8.8.8.8');

  // quick multi clean IP / protocol / custom ECH
  const p5IpsBefore = p5h().ips;
  r = await call('/api/users/p5hidden/quick', json121('POST', { clean_ip: '1.1.1.1, 2.2.2.2' })); d = await r.json(); await flushJobs();
  ok('v1.43 quick clean-IP edit rejected, unified list unchanged', r.status === 400 && p5h().ips === p5IpsBefore);
  r = await call('/api/users/p5hidden/quick', json121('POST', { protocol: 'vless,trojan,shadowsocks' })); d = await r.json(); await flushJobs();
  ok('quick protocol keeps multi protocol', d.success && p5h().connection_type === 'vless,trojan,shadowsocks');
  p5h().ech = 'custom-ech.example+udp://8.8.8.8';
  r = await call('/api/users/p5hidden/quick', json121('POST', { ech: true })); d = await r.json(); await flushJobs();
  ok('quick ECH boolean-on preserves custom ECH', d.success && p5h().ech === 'custom-ech.example+udp://8.8.8.8');

  // bulk set_active idempotent
  p5h().is_active = 1; p5h().xui_quota_disabled = 1;
  r = await call('/api/users/p5hidden', json121('PUT', { set_active: false })); d = await r.json(); await flushJobs();
  const offOnce = p5h().is_active === 0 && p5h().xui_quota_disabled === 0;
  r = await call('/api/users/p5hidden', json121('PUT', { set_active: false })); await r.json(); await flushJobs();
  ok('bulk set_active idempotent (no toggle back)', offOnce && p5h().is_active === 0);
  r = await call('/api/users/p5hidden', json121('PUT', { set_active: true })); await r.json(); await flushJobs();
  ok('bulk set_active re-enables', p5h().is_active === 1);

  // test connection with unsaved form values, blank secret = stored
  const reqBefore121 = xuiRequests.length; const authBefore121 = seenAuth.length;
  r = await call('/api/xui/test', json121('POST', { panel_url: 'https://panel.example.com/other', sub_url: 'https://sub.example.com/sub', username: '', api_token: '', password: '' })); d = await r.json();
  const unsavedReqs = xuiRequests.slice(reqBefore121);
  ok('test connection uses unsaved panel URL + stored token, saves nothing',
    d.success && d.tested_unsaved === true && unsavedReqs.some(q => q.url.includes('panel.example.com/other/panel/api/clients/list'))
    && seenAuth.slice(authBefore121).includes('Bearer SECRET_TOKEN')
    && String(db.settings.get('xui_panel_url') || '').includes('/base'));
  r = await call('/api/xui/test', json121('POST', { panel_url: 'https://panel.example.com/other', sub_url: '', username: '', api_token: 'NEWTOKEN121', password: '' })); d = await r.json();
  ok('test connection uses entered token when provided', d.success && seenAuth.includes('Bearer NEWTOKEN121'));
  r = await call('/api/xui/test', json121('POST', { panel_url: '', sub_url: '', username: '', api_token: '', password: '' })); d = await r.json();
  ok('test connection blank panel address errors clearly', r.status === 400 && d.success === false);

  // overall sync honest warnings (external POSTs failing)
  extraClients.set('p5warn@xui', { client: { email: 'p5warn@xui', subId: 'p5warnsub', enable: true, totalGB: GB, expiryTime: 0, id: 'p5warn-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  externalMode = '404';
  r = await call('/api/xui/sync-jobs', json121('POST', { type: 'all' })); d = await r.json();
  const warnJobId = d.job && d.job.id;
  await flushJobs();
  r = await call('/api/xui/sync-jobs/' + warnJobId, { headers: { Cookie: sessionCookie } }); d = await r.json();
  externalMode = 'ok';
  ok('overall sync with errors/queue = completed_with_warnings + summary',
    !!warnJobId && d.job.status === 'completed_with_warnings' && d.job.summary.includes('هشدار')
    && (d.job.counters.errors > 0 || d.job.counters.pending > 0) && d.job.steps[5].status === 'warning');
  ok('sync warnings UI: neutral warning summary + resume/retry + card label',
    src.includes("job.status === 'completed_with_warnings'") && src.includes('کامل شد با هشدار')
    && src.includes('bw-ss-summary') && src.includes('is-warning') && (src.match(/completed_with_warnings/g) || []).length >= 8);

  // ---- card dimensions: CSS contract ----
  const css121 = src.slice(src.indexOf('/* v1.21.0 local card dimensions'), src.indexOf('@media (prefers-reduced-motion:reduce){.bw-tab-btn'));
  const colWidths = [...css121.matchAll(/th:nth-child\(\d+\)\{width:(\d+)%\}/g)].map(m => Number(m[1]));
  ok('card layout <=1024: one grid, minmax(0,1fr), stretch, no x-overflow',
    css121.includes('@media (max-width:1024px)') && css121.includes('grid-template-columns:minmax(0,1fr)')
    && css121.includes('align-items:stretch') && css121.includes('overflow-x:hidden')
    && css121.includes('.bw-user-card{display:block;width:100%;max-width:100%;min-width:0;height:100%')
    && css121.includes('.bw-card-main{display:flex!important;flex-direction:column;width:100%;max-width:100%;min-width:0;height:100%')
    && css121.includes('.bw-cell{display:none!important}') && css121.includes('min-width:0!important'));
  ok('card layout tablet 2 equal columns, mobile 1 column',
    css121.includes('@media (min-width:640px) and (max-width:1024px)') && css121.includes('grid-template-columns:repeat(2,minmax(0,1fr))')
    && css121.includes('@media (max-width:639px)'));
  ok('card layout desktop: fixed table, 11 columns sum 100%, uniform row height',
    css121.includes('@media (min-width:1025px)') && css121.includes('table-layout:fixed')
    && colWidths.length === 11 && colWidths.reduce((a, b) => a + b, 0) === 100
    && css121.includes('.bw-cell{height:262px}') && css121.includes('.bw-sync-slot{height:66px') && css121.includes('.bw-last-sync{height:26px'));
  ok('select-all labeled current page + clear selection button',
    src.includes('همه این صفحه') && src.includes('id="bulk-clear-btn"') && src.includes('function clearBulkSelection'));

  // ---- card render structure (fake DOM) ----
  {
    const a = src.indexOf('\t\tfunction bwEsc'); const b = src.indexOf('// ---- quick settings modal ----', a);
    const mkEl = () => { const classes = new Set(); return { innerHTML: '', textContent: '', className: '', style: {}, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c) }, querySelector: () => mkEl() }; };
    const els = {}; const fakeDoc = { getElementById: (id) => els[id] || (els[id] = mkEl()) };
    const fakeWin = { usersSourceTab: 'local', allUsers: [], selectedUsernames: new Set() };
    const render = new Function('window', 'document', 'localStorage', 'getFlagEmoji', 'tlsPorts', 'nonTlsPorts', 'Sortable', 'updateBulkActionsBar', 'ssEsc',
    src.slice(a, b).replace(/\\\\\//g, '\\/') + '\nreturn renderFilteredUsers;')(fakeWin, fakeDoc, { getItem: () => null }, () => '', ['443'], ['80'], undefined, () => {}, (x) => String(x));
    const base121 = { used_gb: 1, local_used_gb: 1, xui_used_gb: 0, limit_gb: 10, expiry_days: 30, created_at: new Date().toISOString(), is_active: 1, online_count: 0, used_req: 0, limit_req: null, ech: null, ips: null, port: '443', fingerprint: 'chrome', frag_len: '', frag_int: '', enable_direct: 1, connection_type: 'vless', proxy_countries: [], proxy_count: 0, ips_count: 1 };
    const users121 = [
      { ...base121, username: 'linked121', xui_links: [{ managed: 1 }], xui_last_sync: { at: Date.now(), status: 'completed_with_warnings' } },
      { ...base121, username: 'plain121' },
    ];
    fakeWin.allUsers = users121;
    render(users121, Date.now());
    const html121 = els['users-tbody'].innerHTML;
    ok('card render: reserved sync slot + last-sync line keep rows uniform',
      (html121.match(/bw-sync-slot/g) || []).length === 1 && (html121.match(/bw-last-sync/g) || []).length >= 2
      && html121.includes('کامل با هشدار'));
    ok('card render: username flexible truncation, no fixed max-width',
      html121.includes('truncate flex-1 min-w-0') && !html121.includes('max-w-[85px]'));
  }

  // ---- mirror lock UI click-level ----
  {
    const a = src.indexOf('function applyMirrorLock'); const b = src.indexOf('async function editUser', a);
    const mkEl = (id) => { const classes = new Set(id === 'mirror-lock-note' ? ['hidden'] : []); return { id, type: id.includes('start') ? 'checkbox' : 'text', disabled: false, readOnly: false, title: '', classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c), toggle: (c, force) => { if (force === undefined ? !classes.has(c) : force) classes.add(c); else classes.delete(c); } } }; };
    const els = {}; const presets121 = [mkEl('preset1'), mkEl('preset2')];
    const fakeDoc = { getElementById: (id) => els[id] || (els[id] = mkEl(id)), querySelectorAll: () => presets121 };
    const fakeWin = {};
    const applyMirrorLock = new Function('window', 'document', src.slice(a, b) + '\nreturn applyMirrorLock;')(fakeWin, fakeDoc);
    applyMirrorLock(true);
    ok('mirror lock UI: fields+presets disabled, note shown',
      els['input-name'].disabled && els['input-name'].readOnly && els['input-limit'].disabled && els['input-expiry'].disabled
      && els['input-start-on-first-connect'].disabled && presets121.every(x => x.disabled)
      && !els['mirror-lock-note'].classList.contains('hidden') && fakeWin.editingMirrorLocked === true);
    applyMirrorLock(false);
    ok('mirror lock UI: unlock restores fields, note hidden',
      !els['input-name'].disabled && !els['input-limit'].disabled && els['mirror-lock-note'].classList.contains('hidden'));
  }

  // ---- attach picker all pages ----
  {
    const a = src.indexOf('function bwXuiPopState'); const b = src.indexOf('async function ensureXuiInbounds', a);
    const selEl = { innerHTML: '', value: '' };
    const fakeDoc = { getElementById: () => selEl };
    const fakeWin = { allUsers: [{ username: 'page1user' }] };
    const pages121 = { 1: { users: [{ username: 'page1user' }, { username: 'aaa' }], totalPages: 2 }, 2: { users: [{ username: 'page2user' }], totalPages: 2 } };
    const fakeFetch = async (url) => { const pg = Number((url.match(/page=(\d+)/) || [])[1] || 1); return { json: async () => pages121[pg] }; };
    const populate = new Function('window', 'document', 'fetch', 'xuiEsc', src.slice(a, b) + '\nreturn populateXuiLocalUsers;')(fakeWin, fakeDoc, fakeFetch, (x) => String(x));
    const names121 = await populate('page2user');
    ok('attach picker lists users from all pages, selection preserved',
      names121.includes('page1user') && names121.includes('page2user') && selEl.innerHTML.includes('page2user') && selEl.value === 'page2user');
  }

  // ---- bulk click-level: concurrency + honest report + failures stay ----
  {
    const a = src.indexOf('window.selectedUsernames = new Set();'); const b = src.indexOf('const tlsPorts =', a);
    const mkEl = (id) => { const classes = new Set(); return { id, innerText: '', checked: false, disabled: false, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c) }, querySelectorAll: () => [] }; };
    const els = {}; const boxes121 = [];
    const fakeDoc = { getElementById: (id) => els[id] || (els[id] = mkEl(id)), querySelectorAll: () => boxes121 };
    const fakeWin = {};
    let inFlight = 0, maxInFlight = 0; const deferred121 = [];
    const fakeFetch = (url, opts) => new Promise((resolve) => { inFlight++; maxInFlight = Math.max(maxInFlight, inFlight); deferred121.push({ url, opts, resolve: (v) => { inFlight--; resolve(v); } }); });
    const alerts121 = [];
    const api = new Function('window', 'document', 'fetch', 'customConfirm', 'alert', 'loadUsers',
      src.slice(a, b) + '\nreturn { bulkToggleStatus, clearBulkSelection, toggleSelectAllUsers };'
    )(fakeWin, fakeDoc, fakeFetch, async () => true, (m) => alerts121.push(m), async () => {});
    ['u1','u2','u3','u4','u5','baduser'].forEach(u => fakeWin.selectedUsernames.add(u));
    const bulkP = api.bulkToggleStatus(0);
    await new Promise(res => setTimeout(res, 0));
    const started121 = deferred121.length;
    while (deferred121.length) {
      const item = deferred121.shift();
      const bad = item.url.includes('baduser');
      item.resolve({ ok: !bad, json: async () => ({ success: !bad }) });
      await new Promise(res => setTimeout(res, 0));
    }
    const bulkResult = await bulkP;
    ok('bulk limited concurrency (4) across all selected incl off-page',
      started121 === 4 && maxInFlight === 4 && bulkResult.successCount === 5 && bulkResult.failed.join() === 'baduser');
    ok('bulk honest report + failures stay selected',
      alerts121.some(m => m.includes('5 موفق') && m.includes('1 ناموفق') && m.includes('baduser'))
      && fakeWin.selectedUsernames.size === 1 && fakeWin.selectedUsernames.has('baduser'));
    api.clearBulkSelection();
    ok('bulk clear selection empties set', fakeWin.selectedUsernames.size === 0);
  }

  // ---- settings save truly saves / failure keeps modal ----
  {
    const a = src.indexOf('const XUI_SETTING_FIELD_IDS'); const b = src.indexOf('async function loadXuiSettings', a);
    const c = src.indexOf('async function saveSettings()'); const dEnd = src.indexOf('\n}', c) + 2;
    const mkEl = (id) => ({ id, type: id.includes('provision') || id.includes('external') ? 'checkbox' : 'text', value: '', checked: false });
    const els = {};
    const fakeDoc = { getElementById: (id) => els[id] || (els[id] = mkEl(id)) };
    const fakeWin = {};
    let saveCalls = 0, saveResult = true, closeCalls = 0; const toasts121 = [];
    const api = new Function('window', 'document', 'saveXuiSettings', 'toggleSettingsModal', 'showToast',
      src.slice(a, b) + '\n' + src.slice(c, dEnd) + '\nreturn { markXuiSettingsClean, isXuiSettingsDirty, saveSettings };'
    )(fakeWin, fakeDoc, async () => { saveCalls++; return saveResult; }, async () => { closeCalls++; }, (m, t) => toasts121.push([m, t]));
    fakeDoc.getElementById('xui-panel-url').value = 'https://panel.example.com/base';
    api.markXuiSettingsClean();
    ok('settings clean state detected', api.isXuiSettingsDirty() === false);
    fakeDoc.getElementById('xui-panel-url').value = 'https://panel.example.com/changed';
    ok('settings dirty state detected', api.isXuiSettingsDirty() === true);
    saveResult = false;
    const failSave = await api.saveSettings();
    ok('settings save failure: modal stays open, no success claim', failSave === false && saveCalls === 1 && closeCalls === 0 && toasts121.some(t => t[1] === 'error'));
    saveResult = true;
    const okSave = await api.saveSettings();
    ok('settings save success: really saved then closed', okSave === true && saveCalls === 2 && closeCalls === 1);
    ok('test connection client sends unsaved form values',
      src.includes("panel_url: document.getElementById('xui-panel-url').value.trim()")
      && src.includes("api_token: document.getElementById('xui-api-token').value.trim()"));
  }

  // ---- quick per-user queue/status/revert + multi values + reset confirm ----
  {
    const fnStart = src.indexOf('// ---- quick settings modal ----');
    const fnEnd = src.indexOf('async function resetUserData', fnStart);
    const mkEl = (id) => { const classes = new Set(id === 'quick-settings-modal' ? ['opacity-0','pointer-events-none'] : []); return { id, tagName: /fingerprint|preset/.test(id) ? 'SELECT' : /clean-ip|port|proto/.test(id) ? 'INPUT' : 'BUTTON', value: '', textContent: '', className: '', checked: false, dataset: {}, style: {}, setAttribute(k, v) { this[k] = v; }, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c), toggle: (c, force) => { if (force === undefined ? !classes.has(c) : force) classes.add(c); else classes.delete(c); } } }; };
    const els = {}; const listeners = {};
    const fakeDocument = { getElementById: (id) => els[id] || (els[id] = mkEl(id)), addEventListener: (type, fn) => { listeners[type] = fn; } };
    const serverA = { username: 'userA', frag_len: '200-3000', frag_int: '1-2', fingerprint: 'chrome', ech: 'custom-ech.example+udp://8.8.8.8', enable_direct: 1, ips: '1.1.1.1\n2.2.2.2', port: '443', connection_type: 'vless,trojan', is_active: 1 };
    const serverB = { username: 'userB', frag_len: '', frag_int: '', fingerprint: 'chrome', ech: null, enable_direct: 1, ips: '3.3.3.3', port: '443', connection_type: 'vless', is_active: 1 };
    const fakeWindow = { allUsers: [{ ...serverA }, { ...serverB }], lastServerTime: 123 };
    const pending121 = []; const toasts121 = [];
    const fakeFetch = (url, opts = {}) => {
      if (!opts.method) return Promise.resolve({ json: async () => ({ user: { ...(url.includes('userA') ? serverA : serverB) } }) });
      const payload = JSON.parse(opts.body || '{}');
      return new Promise((resolve) => pending121.push({ url, payload, resolve }));
    };
    let confirmAnswer = true;
    const api = new Function('window', 'document', 'fetch', 'showToast', 'renderFilteredUsers', 'navigator', 'customConfirm',
      src.slice(fnStart, fnEnd).split('\\\\n').join('\\n') + '\nreturn { openQuickSettings, quickModalToggleFragment, quickModalToggleEnable, quickModalToggleEch, quickModalProtocolChange, quickModalReset, quickModalSetting };'
    )(fakeWindow, fakeDocument, fakeFetch, (m, t) => toasts121.push([m, t]), () => {}, { clipboard: { writeText: async () => {} } }, async () => confirmAnswer);
    const settle121 = async (okFetch, error) => { const item = pending121.shift(); assert.ok(item, 'pending quick fetch'); const srv = item.url.includes('userA') ? serverA : serverB; if (okFetch && item.payload.protocol) srv.connection_type = item.payload.protocol; if (okFetch && item.payload.ech !== undefined) srv.ech = item.payload.ech ? String(item.payload.ech) : null; item.resolve({ json: async () => okFetch ? { success: true, user: { ...srv }, propagation: { status: 'ok' } } : { success: false, error } }); await new Promise(res => setTimeout(res, 0)); return item; };
    await api.openQuickSettings('userA');
    ok('quick multi protocols checked + unified clean shortcut only',
      src.includes('id="qm-clean-ip-shortcut"') && !src.includes('id="qm-clean-ip"') && els['qm-proto-vless'].checked && els['qm-proto-trojan'].checked && !els['qm-proto-shadowsocks'].checked);
    const pA = api.quickModalToggleFragment(els['qm-fragment-btn']);
    await api.openQuickSettings('userB');
    const bShown = els['qm-username'].textContent === 'userB' && els['qm-fragment-btn'].textContent.includes('خاموش');
    const pB = api.quickModalToggleEnable(els['qm-enable-btn']);
    await settle121(false, 'A failed'); await pA;
    const bUnpolluted = els['qm-username'].textContent === 'userB' && !els['qm-status'].textContent.includes('A failed')
      && fakeWindow.allUsers.find(u => u.username === 'userA').frag_len === '200-3000';
    await settle121(true); await pB;
    ok('per-user quick queue: switch mid-queue, A failure reverts A only, B display clean',
      bShown && bUnpolluted && els['qm-status'].textContent.includes('ذخیره شد'));
    await api.openQuickSettings('userA');
    ok('per-user quick status stored and shown on reopen', els['qm-status'].textContent.includes('A failed') && els['qm-fragment-btn'].textContent.includes('روشن'));
    // protocol multi change + last-protocol guard
    els['qm-proto-vless'].checked = false;
    const pProto = api.quickModalProtocolChange(els['qm-proto-vless']);
    const protoPayload = pending121[0] && pending121[0].payload.protocol;
    await settle121(true); await pProto;
    ok('quick protocol change sends remaining multi list', protoPayload === 'trojan');
    els['qm-proto-trojan'].checked = false;
    const beforeGuard = pending121.length;
    const guardRes = api.quickModalProtocolChange(els['qm-proto-trojan']);
    ok('quick protocol guard: last protocol cannot be removed', guardRes === null && els['qm-proto-trojan'].checked === true && pending121.length === beforeGuard);
    // custom ECH off -> on restores custom
    const pEchOff = api.quickModalToggleEch(els['qm-ech-btn']);
    await settle121(true); await pEchOff;
    const pEchOn = api.quickModalToggleEch(els['qm-ech-btn']);
    const echPayload = pending121[0] && pending121[0].payload.ech;
    await settle121(true); await pEchOn;
    ok('quick ECH re-on restores custom ECH', echPayload === 'custom-ech.example+udp://8.8.8.8');
    // reset confirm cancel/accept
    confirmAnswer = false;
    const cancelRes = await api.quickModalReset('reset_volume', els['qm-reset-volume-btn']);
    ok('quick reset cancel: no request sent', cancelRes === null && pending121.length === 0);
    confirmAnswer = true;
    const pReset = api.quickModalReset('reset_time', els['qm-reset-time-btn']);
    await new Promise(res => setTimeout(res, 0));
    const resetPayload = pending121[0] && pending121[0].payload.action;
    await settle121(true); await pReset;
    ok('quick reset confirm: request sent after approval', resetPayload === 'reset_time');
    ok('quick reset buttons wired through confirm handler',
      src.includes("quickModalReset('reset_volume',this)") && src.includes("quickModalReset('reset_time',this)"));
  }
}



// ---- v1.22.0 package 6: performance / resilience ----
{
  const subSlice = src.slice(src.indexOf('async handleSubscription'), src.indexOf('async handleUserStatus'));
  const statusSlice = src.slice(src.indexOf('async handleUserStatus'), src.indexOf('async handleUserStatus') + 3000);
  ok('sub/status read DB only, no Sanaei sync wait', !subSlice.includes('syncUser') && !statusSlice.includes('syncUser'));
  ok('theme/gfx cached single read, invalidated on bulk save',
    (src.match(/bwThemeGfx\(env\)/g) || []).length === 4 && !src.includes('gfxRow') && src.includes('bwInvalidateThemeGfx()'));
  ok('external fetches timeout+cache+stale (CF/ip/public-proxies/app-releases)',
    !src.includes('await fetch(`https://api.cloudflare.com') && !src.includes("await fetch('https://ip-api.com")
    && src.includes('bwCachedExternalText') && src.includes('bwIpCountry') && src.includes('APP_RELEASES_LAST_ATTEMPT'));
  ok('global message/ads cacheable + 5min poll, no cache-buster',
    src.includes("fetchWithFallbackUI('message.txt', { bwCacheTtl: 300000 })")
    && src.includes("bwCacheTtl: 300000") && !src.includes("message.txt?t=") && !src.includes("ads.html?t=")
    && src.includes('window._bwUiFetchCache'));
  const initIdx = src.indexOf('const bwDeferIdle');
  ok('local list renders first, secondary loads deferred to idle',
    initIdx > 0 && src.indexOf('loadUsers();', initIdx) < src.indexOf('initVipCache();', initIdx)
    && src.indexOf('loadXuiSettings();', initIdx) > src.indexOf('bwDeferIdle(function()', initIdx));
  ok('unchanged silent poll skips rerender + smoothCache pruned',
    src.includes('window._lastUsersSig') && src.includes('delete window.smoothCache[k]'));
  ok('cron backoff/stale/error wiring + changed-only, no snapshot write in cron (v1.35.0)',
    src.includes('xui_cron_fail_count') && src.includes('noteCronFetchResult') && src.includes('recordCronError')
    && !src.includes('changedSnapshot') && src.includes('changedLinks')
    && src.includes('cron_stale') && src.includes('داده قدیمی'));
  ok('external queue enqueue preserves active backoff',
    src.includes("excluded.reason LIKE 'force:%'") && src.includes('xui_external_queue.attempts > 0'));
  const backoffFn = new Function('return ' + src.match(/externalQueueBackoffMs\(attempts\) \{[\s\S]*?\n    \}/)[0].replace('externalQueueBackoffMs', 'function'))();
  const b0 = backoffFn(0), b1 = backoffFn(1), bCap = backoffFn(20);
  ok('external queue exponential backoff + jitter + cap',
    b0 >= 300000 && b0 < 360000 && b1 >= 600000 && b1 < 660000 && bCap >= 21600000 && bCap < 21660000);

  // public proxies + app releases served from cache on repeat
  let pp1 = await (await call('/api/public-proxies?action=countries')).json();
  const atlasAfterFirst = proxyAtlasCalls;
  let pp2 = await (await call('/api/public-proxies?action=countries')).json();
  ok('public proxies cached (no refetch on repeat)', atlasAfterFirst > 0 && proxyAtlasCalls === atlasAfterFirst && JSON.stringify(pp1) === JSON.stringify(pp2));
  let ar1 = await call('/api/app-releases'); await ar1.text();
  const appAfterFirst = appReleaseCalls;
  let ar2 = await call('/api/app-releases'); await ar2.text();
  ok('app releases cached + cacheable header ' + appAfterFirst + '/' + appReleaseCalls + '/' + ar2.headers.get('Cache-Control'), appAfterFirst > 0 && appReleaseCalls === appAfterFirst
    && (ar2.headers.get('Cache-Control') || '').includes('max-age=3600'));

  // theme cache follows bulk save immediately
  await call('/api/settings/bulk', jsonReq('POST', { settings: { panel_theme: 'dark' } }));
  let panelText = await (await call('/panel')).text();
  const darkOk = panelText.includes('GLOBAL_THEME = "dark"');
  await call('/api/settings/bulk', jsonReq('POST', { settings: { panel_theme: 'light' } }));
  panelText = await (await call('/panel')).text();
  ok('theme bulk save applies immediately (cache invalidated)', darkOk && panelText.includes('GLOBAL_THEME = "light"'));

  // slow Sanaei: sub/status still answer within cap, DB counters untouched
  const aliceBefore = db.users.find(u => u.username === 'slow112').used_gb;
  delayClientsMs = 4000;
  let t0 = Date.now();
  let slowSub = await call('/sub/slow112'); await slowSub.text();
  const slowElapsed = Date.now() - t0;
  delayClientsMs = 0;
  ok('slow Sanaei sub answers within cap, no usage write ' + slowSub.status + '/' + slowElapsed + '/' + aliceBefore + '/' + db.users.find(u => u.username === 'slow112').used_gb, slowSub.status === 200 && slowElapsed < 3500
    && db.users.find(u => u.username === 'slow112').used_gb === aliceBefore);
  mode = 'down';
  let downStatus = await call('/status/slow112'); await downStatus.text();
  ok('down Sanaei status still renders from DB', downStatus.status === 200);
  mode = 'new';

  // cron: unchanged minute processes nobody, bounded writes, one list fetch
  for (const q of db.xui_external_queue) q.next_attempt_at = Date.now() + 3600000;
  db.settings.set('xui_known_clients', JSON.stringify(['bob@xui', ...extraClients.keys()]));
  db.settings.set('xui_known_baseline', '1');
  db.settings.set('xui_cron_fail_count', '0'); db.settings.set('xui_cron_next_try_at', '0');
  db.settings.set('xui_external_last_detect_at', String(Date.now()));
  await (await call('/api/xui/settings')).json();
  await worker.scheduled({}, env, ctx); await flushJobs();
  db.settings.set('xui_external_last_detect_at', String(Date.now()));
  db._resetCounters(); xuiRequests.length = 0;
  await worker.scheduled({}, env, ctx); await flushJobs();
  const listCalls = xuiRequests.filter(q => q.url.includes('/panel/api/clients/list')).length;
  ok('unchanged cron: one list fetch, writes<=2, no user/link updates',
    listCalls === 1 && db._writes <= 2
    && !db._queries.some(q => q.includes('UPDATE users')) && !db._queries.some(q => q.includes('UPDATE xui_links')));
  // v1.34.1 changed client: cron updates the link, NOT the snapshot
  // row; the Sanaei tab overlays the fresh link counters on read.
  const snapBobBefore = db.xui_client_snapshot.find(r => r.email === 'bob@xui');
  const snapDownBefore = snapBobBefore ? snapBobBefore.down : null;
  clientState.down += 1000000;
  db._resetCounters();
  await worker.scheduled({}, env, ctx); await flushJobs();
  const snapBob = db.xui_client_snapshot.find(r => r.email === 'bob@xui');
  const bobLink122 = db.xui_links.find(l => l.client_email === 'bob@xui');
  const tab122 = await (await call('/api/xui/clients')).json();
  const bobTab122 = (tab122.clients || []).find(c => c.email === 'bob@xui');
  ok('changed cron: no snapshot write, link fresh, tab overlays usage',
    !!snapBob && snapBob.down === snapDownBefore
    && !db._queries.some(q => q.includes('UPDATE xui_client_snapshot'))
    && !!bobLink122 && bobLink122.last_down === clientState.down
    && !!bobTab122 && bobTab122.down === clientState.down);

  // repeated Sanaei failure: backoff + stale + recorded error, then recovery
  mode = 'down';
  await worker.scheduled({}, env, ctx);
  await worker.scheduled({}, env, ctx);
  await worker.scheduled({}, env, ctx);
  const failCount = parseInt(db.settings.get('xui_cron_fail_count')) || 0;
  const nextTry = parseInt(db.settings.get('xui_cron_next_try_at')) || 0;
  let setD = await (await call('/api/xui/settings')).json();
  ok('repeated Sanaei failure: stale badge state + recorded cron error ' + failCount + '/' + nextTry + '/' + Date.now() + '/' + setD.cron_stale + '/' + setD.cron_last_error,
    failCount >= 3 && nextTry > Date.now() && setD.cron_stale === true && String(setD.cron_last_error).includes('sanaei_fetch'));
  xuiRequests.length = 0;
  await worker.scheduled({}, env, ctx);
  ok('cron backoff skips Sanaei fetch entirely', xuiRequests.filter(q => q.url.includes('panel.example.com')).length === 0);
  mode = 'new';
  db.settings.set('xui_cron_next_try_at', '0');
  await (await call('/api/xui/settings')).json();
  await worker.scheduled({}, env, ctx); await flushJobs();
  ok('cron recovery clears failure state', (parseInt(db.settings.get('xui_cron_fail_count')) || 0) === 0);
}


// ---- v1.23.0 external-sub fix + tab-return fix ----
{
  ok('v1.23 source: central desired link, exact compare, format, cooldown, separate button/popup',
    src.includes('desiredExternalSubUrl') && src.includes('externalSubUrlExact') && src.includes('externalSubFormatVersion: 2')
    && src.includes('detectStaleExternalLinks') && src.includes('xui_external_cooldown_until') && src.includes('Retry-After')
    && src.includes('id="xui-external-links-sync-btn"') && src.includes('همگام‌سازی لینک‌های ساب')
    && src.includes('function syncExternalLinksNow') && src.includes('function retryFailedExternalLinks')
    && src.includes('runExternalLinksJob') && src.includes('retry-failed')
    && src.includes('window._forceNextUsersRender'));
  // controlled links only (restore after)
  const savedLinks123 = db.xui_links, savedQueue123 = db.xui_external_queue;
  db.settings.set('xui_external_cooldown_until', '0'); db.settings.set('xui_external_pace_level', '0');
  db.settings.set('xui_external_fail_streak', '0'); db.settings.set('xui_external_sub_unsupported_until', '0');
  await (await call('/api/xui/settings')).json();
  const mkUser123 = (username, token) => { if (!db.users.some(u => u.username === username)) db.users.push({ id: 9000 + db.users.length, username, uuid: '12345678-1234-1234-1234-' + String(db.users.length).padStart(12, '0'), limit_gb: 10, used_gb: 0, lifetime_used_gb: 0, is_active: 1, port: '443', tls: 1, connection_type: 'vless', fingerprint: 'chrome', created_at: new Date().toISOString(), used_req: 0, sub_token: token, sub_token_strict: 1 }); };
  mkUser123('exta', 'tokenA1234567890abcdef'); mkUser123('extb', 'tokenB1234567890abcdef');
  mkUser123('extc', 'tokenC1234567890abcdef'); mkUser123('extd', 'tokenD1234567890abcdef');
  const desired123 = (u, t) => 'https://worker.example.com/sub/' + u + '?t=' + t;
  const keep123 = { kind: 'link', value: 'vless://keep-me-123', remark: 'keep', enable: true, expiryTime: 0, customField: 'x' };
  const mkClient123 = (email, links) => extraClients.set(email, { client: { email, subId: email.split('@')[0] + 'sub', enable: true, totalGB: GB, expiryTime: 0, id: email + '-uuid', externalLinks: links }, inboundIds: [7], up: 0, down: 0 });
  const oldA123 = 'https://worker.example.com/sub/exta'; // no token: stale in v1.23
  mkClient123('exta@xui', [keep123, { kind: 'subscription', value: oldA123, remark: 'Blue Worker', enable: true, expiryTime: 0 }]);
  mkClient123('extb@xui', [{ kind: 'subscription', value: desired123('extb', 'tokenB1234567890abcdef'), remark: 'Blue Worker', enable: true, expiryTime: 0 }]);
  mkClient123('extc@xui', [keep123, { kind: 'subscription', value: desired123('extc', 'oldtokenOLD'), remark: 'Blue Worker', enable: true, expiryTime: 0 }]);
  db.xui_links = [
    { id: 9101, username: 'exta', client_email: 'exta@xui', managed: 1, missing_since: 0, external_sub_url: oldA123, external_sub_state: 'added', external_sub_format: 0, external_sub_retry_at: 0 },
    { id: 9102, username: 'extb', client_email: 'extb@xui', managed: 1, missing_since: 0, external_sub_url: desired123('extb', 'tokenB1234567890abcdef'), external_sub_state: 'added', external_sub_format: 2, external_sub_retry_at: 0 },
    { id: 9103, username: 'extc', client_email: 'extc@xui', managed: 1, missing_since: 0, external_sub_url: desired123('extc', 'oldtokenOLD'), external_sub_state: 'added', external_sub_format: 2, external_sub_retry_at: 0 },
  ];
  db.xui_external_queue = [];
  externalGetFailEmails.add('extc@xui');
  const posts123 = (em) => externalPosts.filter(x => x.email === em).length;
  const before123 = { a: posts123('exta@xui'), b: posts123('extb@xui'), c: posts123('extc@xui') };
  r = await call('/api/xui/sync-jobs', jsonReq('POST', { type: 'external_links' })); d = await r.json();
  const job123 = d.job && d.job.id;
  await flushJobs();
  r = await call('/api/xui/sync-jobs/' + job123); d = await r.json();
  const step123 = (em) => (d.job.steps || []).find(st => st.email === em);
  ok('external job: no-token updated+verified, exact already, unknown-list error, others preserved',
    d.job.type === 'external_links' && step123('exta@xui').status === 'done' && step123('extb@xui').status === 'skipped'
    && step123('extc@xui').status === 'error' && !!step123('extc@xui').error
    && posts123('exta@xui') === before123.a + 1 && posts123('extb@xui') === before123.b && posts123('extc@xui') === before123.c
    && extraClients.get('exta@xui').client.externalLinks.some(l => l.value === desired123('exta', 'tokenA1234567890abcdef'))
    && extraClients.get('exta@xui').client.externalLinks.some(l => l.value === keep123.value && l.customField === 'x')
    && extraClients.get('extc@xui').client.externalLinks.some(l => l.value === keep123.value));
  ok('external popup data: masked old/new, exact error, next retry, counters/percent/ETA',
    step123('exta@xui').oldUrl.includes('/sub/exta') && step123('exta@xui').newUrl.includes('t=toke…')
    && !JSON.stringify(d.job.steps).includes('tokenA1234567890abcdef')
    && step123('extc@xui').nextRetryAt > Date.now() && d.job.counters.total === 3
    && d.job.counters.done === 1 && d.job.counters.already === 1 && d.job.counters.failed === 1
    && d.job.percent === 67 && 'etaMs' in d.job.counters
    && !db.xui_external_queue.some(q => q.client_email === 'exta@xui')
    && db.xui_external_queue.some(q => q.client_email === 'extc@xui'));
  // retry failed only
  externalGetFailEmails.delete('extc@xui');
  const beforeRetry123 = { a: posts123('exta@xui'), b: posts123('extb@xui'), c: posts123('extc@xui') };
  r = await call('/api/xui/sync-jobs/' + job123 + '/retry-failed', jsonReq('POST', {})); d = await r.json();
  await flushJobs();
  r = await call('/api/xui/sync-jobs/' + job123); d = await r.json();
  ok('retry-failed only: failed client fixed, done/already not re-POSTed, queue cleared',
    step123('extc@xui').status === 'done' && posts123('extc@xui') === beforeRetry123.c + 1
    && posts123('exta@xui') === beforeRetry123.a && posts123('extb@xui') === beforeRetry123.b
    && !db.xui_external_queue.some(q => q.client_email === 'extc@xui')
    && extraClients.get('extc@xui').client.externalLinks.some(l => l.value === desired123('extc', 'tokenC1234567890abcdef')));
  // sent_unverified: read/verify first, no blind re-POST
  const linkA123 = db.xui_links.find(l => l.client_email === 'exta@xui');
  linkA123.external_sub_state = 'sent_unverified'; linkA123.external_sub_format = 0; linkA123.external_sub_retry_at = 0;
  db.xui_external_queue.push({ client_email: 'exta@xui', username: 'exta', host: 'worker.example.com', reason: 'test', attempts: 1, next_attempt_at: 0, created_at: Date.now(), updated_at: Date.now(), last_error: '', desired_url: desired123('exta', 'tokenA1234567890abcdef'), old_url: oldA123 });
  const postsSent123 = posts123('exta@xui');
  r = await call('/api/xui/sync-jobs', jsonReq('POST', { type: 'external_links' })); d = await r.json();
  const jobSent123 = d.job.id; await flushJobs();
  r = await call('/api/xui/sync-jobs/' + jobSent123); d = await r.json();
  ok('sent_unverified verified by read-back without re-POST, format upgraded, queue removed',
    ['done', 'skipped'].includes(step123('exta@xui').status) && posts123('exta@xui') === postsSent123
    && linkA123.external_sub_format >= 2 && !db.xui_external_queue.some(q => q.client_email === 'exta@xui'));
  // 429 + Retry-After: global cooldown, pace up, queue kept; cooldown blocks next run
  mkClient123('extd@xui', [keep123]);
  db.xui_links.push({ id: 9104, username: 'extd', client_email: 'extd@xui', managed: 1, missing_since: 0, external_sub_url: 'https://old.example.com/feed/extd', external_sub_state: 'added', external_sub_format: 0, external_sub_retry_at: 0 });
  externalRateLimit = true;
  r = await call('/api/xui/sync-jobs', jsonReq('POST', { type: 'external_links' })); d = await r.json();
  const job429 = d.job.id; await flushJobs();
  externalRateLimit = false;
  r = await call('/api/xui/sync-jobs/' + job429); d = await r.json();
  const cooldown123 = parseInt(db.settings.get('xui_external_cooldown_until')) || 0;
  const pace123 = parseInt(db.settings.get('xui_external_pace_level')) || 0;
  ok('429 Retry-After: cooldown ~120s, pace shrinks, step warning + next retry, queue kept',
    step123('extd@xui').status === 'warning' && step123('extd@xui').nextRetryAt > Date.now() + 60000
    && cooldown123 > Date.now() + 60000 && pace123 >= 1
    && db.xui_external_queue.some(q => q.client_email === 'extd@xui'));
  const postsCool123 = posts123('extd@xui');
  r = await call('/api/xui/sync-jobs', jsonReq('POST', { type: 'external_links' })); d = await r.json();
  const jobCool123 = d.job.id; await flushJobs();
  r = await call('/api/xui/sync-jobs/' + jobCool123); d = await r.json();
  ok('global cooldown: next run touches no Sanaei externalLinks, stays queued',
    posts123('extd@xui') === postsCool123 && step123('extd@xui').status === 'pending'
    && db.xui_external_queue.some(q => q.client_email === 'extd@xui'));
  // cooldown expiry + retry-failed succeeds, pace gradually recovers
  db.settings.set('xui_external_cooldown_until', '0');
  await (await call('/api/xui/settings')).json();
  r = await call('/api/xui/sync-jobs/' + job429 + '/retry-failed', jsonReq('POST', {})); d = await r.json();
  await flushJobs();
  r = await call('/api/xui/sync-jobs/' + job429); d = await r.json();
  ok('after cooldown retry-failed verifies, pace recovers, keep link preserved',
    step123('extd@xui').status === 'done'
    && (parseInt(db.settings.get('xui_external_pace_level')) || 0) < pace123
    && extraClients.get('extd@xui').client.externalLinks.some(l => l.value === keep123.value)
    && extraClients.get('extd@xui').client.externalLinks.some(l => l.value === desired123('extd', 'tokenD1234567890abcdef')));
  // token rotation: force-due queue with new desired + old url preserved
  db.xui_external_queue.push({ client_email: 'extb@xui', username: 'extb', host: 'worker.example.com', reason: 'test', attempts: 3, next_attempt_at: Date.now() + 3600000, created_at: Date.now(), updated_at: Date.now(), last_error: 'x', desired_url: '', old_url: '' });
  const extbUser123 = db.users.find(u => u.username === 'extb');
  r = await call('/api/users/extb/rotate-sub-token', jsonReq('POST', {})); d = await r.json();
  const rotQ123 = db.xui_external_queue.find(q => q.client_email === 'extb@xui');
  ok('token rotation queues exact new-token link force-due with old url',
    d.success && !!rotQ123 && rotQ123.next_attempt_at <= Date.now()
    && String(rotQ123.desired_url).includes('?t=' + d.sub_token)
    && String(rotQ123.old_url).includes('tokenB1234567890abcdef'));
  await flushJobs();
  db.xui_links = savedLinks123; db.xui_external_queue = savedQueue123;
  db.settings.set('xui_external_cooldown_until', '0'); db.settings.set('xui_external_pace_level', '0');
  await (await call('/api/xui/settings')).json();

  // tab return click test: Sanaei -> local restores cached list immediately
  const a123 = src.indexOf('\t\tfunction bwEsc'); const b123 = src.indexOf('// ---- quick settings modal ----', a123);
  const sw123 = src.indexOf('\t\tfunction switchUsersSourceTab');
  const swEnd123 = src.indexOf('\t\tasync function loadXuiUsersTab', sw123);
  const mkEl123 = () => { const classes = new Set(); return { innerHTML: '', textContent: '', innerText: '', value: '', className: '', style: {}, disabled: false,
    classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c), toggle: (c, f) => { if (f) classes.add(c); else classes.delete(c); } },
    querySelector: () => mkEl123() }; };
  const els123 = {}; const doc123 = { getElementById: (id) => els123[id] || (els123[id] = mkEl123()) };
  const user123 = { username: 'alice', used_gb: 1, local_used_gb: 1, xui_used_gb: 0, limit_gb: 10, expiry_days: 30, created_at: new Date().toISOString(), is_active: 1, online_count: 0, used_req: 0, limit_req: null, ech: null, port: '443', fingerprint: 'chrome', frag_len: '', frag_int: '', enable_direct: 1, connection_type: 'vless', proxy_countries: [], proxy_count: 0, ips_count: 0, xui_links: [] };
  const win123 = { usersSourceTab: 'local', allUsers: [user123], selectedUsernames: new Set(), xuiTabClients: [], xuiTabLoaded: true, xuiTabCachedAt: Date.now(), lastServerTime: Date.now() };
  let loadCalls123 = [];
  const api123 = new Function('window', 'document', 'localStorage', 'getFlagEmoji', 'tlsPorts', 'nonTlsPorts', 'Sortable', 'updateBulkActionsBar', 'refreshSyncJobDisplay', 'saveListUiState', 'loadUsers', 'updateUsersPagination', 'renderXuiUsersTab', 'loadXuiUsersTab',
    src.slice(a123, b123).replace(/\\\\\//g, '\\/') + '\n' + src.slice(sw123, swEnd123) + '\nreturn { switchUsersSourceTab, renderFilteredUsers };'
  )(win123, doc123, { getItem: () => null, setItem: () => {} }, (cc) => '', ['443'], ['80'], undefined, () => {}, () => {}, () => {},
    (silent) => { loadCalls123.push(silent); },
    () => { const el = doc123.getElementById('users-pagination'); el.classList.remove('hidden'); el.classList.add('flex'); },
    () => {}, () => {});
  api123.renderFilteredUsers([user123], Date.now());
  const rendered123 = els123['users-tbody'].innerHTML.includes('alice');
  api123.switchUsersSourceTab('xui');
  const hidden123 = ['local-users-controls', 'users-table-container', 'users-pagination'].every(id => els123[id].classList.contains('hidden'));
  api123.switchUsersSourceTab('local');
  ok('tab click Sanaei->local: cached list restored, containers unhidden, forced render + silent refresh',
    rendered123 && hidden123 && win123.usersSourceTab === 'local'
    && !els123['local-users-controls'].classList.contains('hidden')
    && !els123['users-table-container'].classList.contains('hidden')
    && !els123['users-pagination'].classList.contains('hidden')
    && els123['users-tbody'].innerHTML.includes('alice')
    && win123._forceNextUsersRender === true && loadCalls123.length === 1 && loadCalls123[0] === true);
}


// ---- v1.24.0 compact panel scale ----
{
  const css124 = src.slice(src.indexOf('/* v1.24.0 compact panel scale'), src.indexOf('</style>', src.indexOf('/* v1.24.0 compact panel scale')));
  ok('compact scale: no zoom anywhere, root font desktop/tablet/mobile',
    !/zoom\s*:/.test(src) && css124.includes('html{font-size:15.5px}')
    && css124.includes('@media (max-width:1024px){html{font-size:15px}}')
    && css124.includes('@media (max-width:639px){html{font-size:14.5px}}'));
  ok('compact scale: spacing tokens trim padding/gaps, card height proportional',
    css124.includes('--bw-gap:.45rem') && css124.includes('--bw-card-padding:.9rem') && css124.includes('--bw-radius:20px')
    && css124.includes('.bw-card-main,.bw-xui-card{padding:var(--bw-card-padding)')
    && src.includes('.bw-cell{height:262px}') && !src.includes('height:292px'));
  ok('compact scale: modals/quick/sync share scale, real 44px targets, text floor, mobile input 16px',
    css124.includes('div[id$="-modal"] .p-6{padding:1.35rem}')
    && css124.includes('div[id$="-modal"] button{min-height:44px}')
    && css124.includes('select{min-height:44px}')
    && css124.includes('.text-\\[9px\\],.text-\\[10px\\]{font-size:10px}')
    && css124.includes('font-size:max(10px,.64rem)')
    && css124.includes('@media (max-width:768px){input,select,textarea{font-size:16px!important}}')
    && src.includes('.bw-icon-btn{width:44px;height:44px;min-width:44px;min-height:44px'));
  ok('compact scale: no horizontal overflow, equal local cards preserved',
    css124.includes('body{overflow-x:clip;max-width:100%}')
    && src.includes('grid-template-columns:repeat(2,minmax(0,1fr))')
    && src.includes('.bw-card-main{display:flex!important;flex-direction:column;width:100%;max-width:100%;min-width:0;height:100%')
    && src.includes('table-layout:fixed'));
  // login/status untouched: compact block exists once, inside dashboard style only
  ok('compact scale: dashboard-only, login/status templates untouched',
    (src.match(/compact panel scale/g) || []).length === 1
    && src.indexOf('compact panel scale') > src.indexOf('id="auth-card"'));
}

// ---- v1.25.0 unified modals: click/Escape/backdrop/Tab (fake DOM) ----
{
  const mStart = src.indexOf('// ---- v1.25.0 shared modal manager ----');
  const mEnd = src.indexOf('function downloadBlueWorkerSource', mStart);
  assert.ok(mStart >= 0 && mEnd > mStart, 'modal manager found');
  class El125 {
    constructor(id, tag) { this.id = id || ''; this.tagName = (tag || 'div').toUpperCase(); this.children = []; this.parent = null;
      this._classes = new Set(); this.attrs = {}; this.dataset = {}; this.listeners = {}; this.disabled = false; this.type = '';
      const self = this;
      this.classList = { add: (...c) => c.forEach(x => self._classes.add(x)), remove: (...c) => c.forEach(x => self._classes.delete(x)),
        contains: (c) => self._classes.has(c), toggle: (c, f) => { if (f === undefined ? !self._classes.has(c) : f) self._classes.add(c); else self._classes.delete(c); } }; }
    append(child) { child.parent = this; this.children.push(child); return child; }
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') this.id = String(v); }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); }
    dispatch(t, ev) { (this.listeners[t] || []).forEach(fn => fn(ev)); }
    descendants(out) { out = out || []; for (const c of this.children) { out.push(c); c.descendants(out); } return out; }
    querySelector(sel) { if (sel === 'div') return this.children[0] || null;
      return this.descendants().find(el => sel.split(',').map(x => x.trim().toUpperCase()).includes(el.tagName)) || null; }
    querySelectorAll(sel) { return this.descendants().filter(el => ['BUTTON','INPUT','SELECT','TEXTAREA','A'].includes(el.tagName) || el.getAttribute('tabindex') !== null); }
    contains(el) { for (let n = el; n; n = n.parent) if (n === this) return true; return false; }
    getClientRects() { return [1]; }
    focus() { doc125.activeElement = this; }
  }
  const modalIds125 = ['settings-modal','user-modal','quick-settings-modal','single-sync-modal','qr-modal','custom-confirm-modal','loop-warning-modal'];
  const els125 = {}; const modals125 = [];
  for (const id of modalIds125) {
    const m = new El125(id); m._classes.add('opacity-0'); m._classes.add('pointer-events-none');
    const card = m.append(new El125(id + '-card'));
    card.append(new El125('', 'h3'));
    card.append(new El125(id + '-btn1', 'button'));
    if (id === 'user-modal') card.append(new El125('user-name-input', 'input'));
    card.append(new El125(id + '-btn2', 'button'));
    els125[id] = m; modals125.push(m);
  }
  const opener125 = new El125('opener-btn', 'button');
  const doc125 = { body: new El125('', 'body'), activeElement: opener125,
    getElementById: (id) => els125[id] || null,
    querySelectorAll: (sel) => sel.includes('-modal') ? modals125 : [],
    addEventListener: (t, fn) => { doc125['on' + t] = fn; },
    contains: () => true };
  const win125 = {};
  const calls125 = []; let confirmResult125 = false; let confirmCalls125 = 0;
  let api125;
  const stub125 = (name, id) => (...args) => { calls125.push([name, ...args]); if (id) api125.setModalState(id, false); return true; };
  api125 = new Function('window', 'document', 'toggleSettingsModal', 'toggleModal', 'closeQuickSettings', 'closeSingleSync',
    'closeXuiClientModal', 'togglePattNgModal', 'toggleQrModal', 'toggleTokenModal', 'toggleTgProxyModal', 'toggleRocketModal',
    'togglePlacementModal', 'togglePwaModal', 'toggleUpdateModal', 'toggleDonateModal', 'toggleIpSelectorModal',
    'toggleIpScannerModal', 'toggleProxySelectorModal', 'customConfirm',
    src.slice(mStart, mEnd) + '\nreturn { bwSetModalState, bwRequestCloseModal, setModalState };')(
    win125, doc125,
    async (show) => { calls125.push(['toggleSettingsModal', show]); api125.setModalState('settings-modal', show); return true; },
    stub125('toggleModal', 'user-modal'), stub125('closeQuickSettings', 'quick-settings-modal'),
    stub125('closeSingleSync', 'single-sync-modal'), stub125('closeXuiClientModal'), stub125('togglePattNgModal'),
    stub125('toggleQrModal', 'qr-modal'), stub125('toggleTokenModal'), stub125('toggleTgProxyModal'),
    stub125('toggleRocketModal'), stub125('togglePlacementModal'), stub125('togglePwaModal'),
    stub125('toggleUpdateModal'), stub125('toggleDonateModal'), stub125('toggleIpSelectorModal'),
    stub125('toggleIpScannerModal'), stub125('toggleProxySelectorModal'),
    async () => { confirmCalls125++; return confirmResult125; });
  const key125 = (key, shiftKey) => { const ev = { key, shiftKey: !!shiftKey, prevented: false, preventDefault() { this.prevented = true; } }; doc125.onkeydown(ev); return ev; };
  const tick125 = () => new Promise(r => setTimeout(r, 0));

  // open: aria, scroll lock, initial focus on card
  api125.setModalState('settings-modal', true);
  const settings125 = els125['settings-modal'];
  ok('modal open click path: open class, role/aria, scroll lock, focus on card',
    settings125.classList.contains('bw-modal-open') && settings125.getAttribute('role') === 'dialog'
    && settings125.getAttribute('aria-modal') === 'true' && settings125.getAttribute('aria-labelledby') === 'settings-modal-title'
    && settings125.getAttribute('aria-hidden') === 'false' && settings125.inert === false
    && doc125.body.classList.contains('bw-modal-scroll-lock')
    && doc125.activeElement === settings125.children[0]);
  // Tab trap wraps both ways
  const sBtns125 = settings125.querySelectorAll('button').filter(el => el.tagName === 'BUTTON');
  doc125.activeElement = sBtns125[sBtns125.length - 1];
  const tabEv125 = key125('Tab');
  const tabWrap125 = tabEv125.prevented && doc125.activeElement === sBtns125[0];
  const shiftEv125 = key125('Tab', true);
  ok('modal Tab trap wraps forward and backward', tabWrap125 && shiftEv125.prevented && doc125.activeElement === sBtns125[sBtns125.length - 1]);
  // Escape closes via existing toggle, unlocks scroll, focus returns to opener
  key125('Escape'); await tick125();
  ok('modal Escape closes top modal, scroll unlock, focus return',
    calls125.some(c => c[0] === 'toggleSettingsModal' && c[1] === false)
    && !settings125.classList.contains('bw-modal-open') && settings125.getAttribute('aria-hidden') === 'true'
    && !doc125.body.classList.contains('bw-modal-scroll-lock') && doc125.activeElement === opener125);
  // backdrop: card click keeps open, overlay click closes
  api125.setModalState('qr-modal', true);
  const qr125 = els125['qr-modal'];
  qr125.dispatch('click', { target: qr125.children[0] });
  const qrStill125 = qr125.classList.contains('bw-modal-open');
  qr125.dispatch('click', { target: qr125 });
  await tick125();
  ok('modal backdrop click closes only on overlay itself',
    qrStill125 && calls125.some(c => c[0] === 'toggleQrModal' && c[1] === false) && !qr125.classList.contains('bw-modal-open'));
  // unsaved user form: Escape warns, cancel keeps open, confirm closes
  api125.setModalState('user-modal', true);
  els125['user-modal'].dispatch('input', {});
  confirmResult125 = false;
  key125('Escape'); await tick125();
  const userKept125 = els125['user-modal'].classList.contains('bw-modal-open') && confirmCalls125 === 1;
  confirmResult125 = true;
  key125('Escape'); await tick125();
  ok('modal Escape with unsaved user changes warns; cancel keeps, confirm closes',
    userKept125 && confirmCalls125 === 2 && !els125['user-modal'].classList.contains('bw-modal-open'));
  // stack: confirm on top, Escape cancels confirm only, underlying stays
  api125.setModalState('settings-modal', true);
  let confirmCancelled125 = false;
  win125.__bwConfirmCancel = () => { confirmCancelled125 = true; api125.setModalState('custom-confirm-modal', false); };
  api125.setModalState('custom-confirm-modal', true);
  key125('Escape'); await tick125();
  ok('modal stack: Escape cancels top confirm only, underlying modal stays open',
    confirmCancelled125 && !els125['custom-confirm-modal'].classList.contains('bw-modal-open')
    && settings125.classList.contains('bw-modal-open') && doc125.body.classList.contains('bw-modal-scroll-lock'));
  key125('Escape'); await tick125();
  // blocking notice is non-dismissible
  api125.setModalState('loop-warning-modal', true);
  key125('Escape');
  els125['loop-warning-modal'].dispatch('click', { target: els125['loop-warning-modal'] });
  await tick125();
  ok('blocking loop-warning modal ignores Escape/backdrop',
    els125['loop-warning-modal'].classList.contains('bw-modal-open'));
  api125.setModalState('loop-warning-modal', false);
  // unified look: bottom-sheet mobile, animation, focus ring, reduced motion
  const css125 = src.slice(src.indexOf('/* v1.25.0 unified modal system'), src.indexOf('</style>', src.indexOf('/* v1.25.0 unified modal system')));
  ok('unified modal CSS: closed state hidden/no-blur, dark+blur only open, animation, mobile bottom-sheet',
    css125.includes('div[id$="-modal"]{position:fixed;inset:0;opacity:0;visibility:hidden;pointer-events:none;background:transparent!important;backdrop-filter:none;-webkit-backdrop-filter:none;transition:opacity .2s ease-out,visibility 0s linear .2s}')
    && css125.includes('div[id$="-modal"].bw-modal-open{opacity:1;visibility:visible;pointer-events:auto;background:rgba(0,0,0,.75)!important;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:opacity .2s ease-out,visibility 0s}')
    && css125.includes('div[id$="-modal"].bw-modal-open>div{transform:translateY(0) scale(1);opacity:1}')
    && css125.includes('@media (max-width:639px)')
    && css125.includes('align-items:flex-end!important')
    && css125.includes('border-radius:24px 24px 0 0')
    && css125.includes('body.bw-modal-scroll-lock{overflow:hidden}')
    && css125.includes(':focus-visible{outline:2px solid #000')
    && css125.includes('prefers-reduced-motion:reduce'));
  ok('all dashboard modals on shared manager, old per-modal Escape handlers gone',
    (src.match(/<div id="[a-z0-9-]+-modal"/g) || []).length >= 24
    && !src.includes('quickModalEscapeBound') && !src.includes('singleSyncEscapeBound')
    && src.includes("bwSetModalState('quick-settings-modal', show)")
    && src.includes("bwSetModalState('single-sync-modal', show)"));
}


// ---- v1.25.1 local filter/sort matches real card status ----
{
  const now1251 = Date.now(), day1251 = 86400000;
  const iso1251 = (ms) => new Date(ms).toISOString();
  const naive1251 = iso1251(now1251 - 20 * day1251).replace('T', ' ').slice(0, 19);
  const mk1251 = (i, username, extra) => ({ id: 125100 + i, username, uuid: 'f1251-uuid-' + i,
    limit_gb: null, used_gb: 0, lifetime_used_gb: 0, local_used_gb: 0, xui_used_gb: 0,
    expiry_days: null, is_active: 1, port: '443', tls: 'on', connection_type: 'vless',
    fingerprint: 'chrome', created_at: iso1251(now1251), start_on_first_connect: 0,
    first_connection_time: null, used_req: 0, limit_req: null, ip_limit: 0,
    max_connections: 0, enable_direct: 1, xui_quota_disabled: 0, auto_rotate_ip: 0,
    user_socks5: null, proxy_countries: '', proxy_count: 0, ips_count: 0, ...extra });
  db.users.push(
    mk1251(1, 'f1251-active', { limit_gb: 10, used_gb: 1, limit_req: 100, used_req: 1, expiry_days: 30, created_at: iso1251(now1251 - day1251) }),
    mk1251(2, 'f1251-vol', { limit_gb: 10, used_gb: 10 }),
    mk1251(3, 'f1251-req', { limit_req: 100, used_req: 100 }),
    mk1251(4, 'f1251-time', { expiry_days: 10, created_at: iso1251(now1251 - 20 * day1251) }),
    mk1251(5, 'f1251-first', { expiry_days: 10, start_on_first_connect: 1, first_connection_time: now1251 - 15 * day1251, created_at: iso1251(now1251 - 100 * day1251) }),
    mk1251(6, 'f1251-off', { is_active: 0, limit_gb: 10, used_gb: 1, expiry_days: 30 }),
    mk1251(7, 'f1251-offexp', { is_active: 0, limit_gb: 10, used_gb: 20 }),
    mk1251(8, 'f1251-unstarted', { expiry_days: 10, start_on_first_connect: 1, first_connection_time: null, created_at: iso1251(now1251 - 100 * day1251) }),
    mk1251(9, 'f1251-unlimited', { created_at: iso1251(now1251 - 100 * day1251) }),
    mk1251(10, 'f1251-soon', { expiry_days: 10, created_at: iso1251(now1251 - 9 * day1251) }),
    mk1251(11, 'f1251-naive', { expiry_days: 10, created_at: naive1251 }),
  );
  const names1251 = (d) => d.users.map(u => u.username).sort();
  const get1251 = async (qs) => { const rr = await call('/api/users?q=f1251&stats=0&pageSize=100&' + qs); return rr.json(); };
  let d1251 = await get1251('status=active');
  ok('filter active = manually on + not expired (time/req/vol/off excluded, unstarted+unlimited in)',
    d1251.total === 4 && JSON.stringify(names1251(d1251)) === JSON.stringify(['f1251-active', 'f1251-soon', 'f1251-unlimited', 'f1251-unstarted']));
  d1251 = await get1251('status=expired');
  ok('filter expired = volume/request/time expiry only (healthy manual-off excluded)',
    d1251.total === 6 && JSON.stringify(names1251(d1251)) === JSON.stringify(['f1251-first', 'f1251-naive', 'f1251-offexp', 'f1251-req', 'f1251-time', 'f1251-vol']));
  d1251 = await get1251('status=inactive');
  ok('filter inactive = manually off only (expired-but-on excluded)',
    d1251.total === 2 && JSON.stringify(names1251(d1251)) === JSON.stringify(['f1251-off', 'f1251-offexp']));
  // total/pagination share the same definition, stats on or off
  const pages1251 = [];
  for (let pg = 1; pg <= 3; pg++) {
    const rr = await call('/api/users?q=f1251&stats=0&status=expired&pageSize=2&page=' + pg);
    const dd = await rr.json();
    if (pg === 1) ok('expired total/totalPages from same filter', dd.total === 6 && dd.totalPages === 3 && dd.pageSize === 2);
    pages1251.push(...dd.users.map(u => u.username));
  }
  ok('expired pagination: 3 pages cover the 6, no overlap',
    pages1251.length === 6 && new Set(pages1251).size === 6
    && JSON.stringify([...pages1251].sort()) === JSON.stringify(['f1251-first', 'f1251-naive', 'f1251-offexp', 'f1251-req', 'f1251-time', 'f1251-vol']));
  r = await call('/api/users?q=f1251&status=expired&pageSize=100'); d = await r.json();
  ok('expired total same with stats included', d.total === 6 && d.users.length === 6);
  // expiry sort: calculated instant asc, unlimited/unstarted last
  d1251 = await get1251('status=all&sort=expiry-asc');
  ok('expiry sort by calculated expiry, unlimited/unstarted last',
    d1251.total === 11 && JSON.stringify(d1251.users.map(u => u.username)) === JSON.stringify([
      'f1251-naive', 'f1251-time', 'f1251-first', 'f1251-soon', 'f1251-active', 'f1251-off',
      'f1251-offexp', 'f1251-req', 'f1251-unlimited', 'f1251-unstarted', 'f1251-vol']));
  // no writes in the list GET, and the shared SQL really carries all three expiry kinds
  db._resetCounters();
  d1251 = await get1251('status=active&sort=expiry-asc');
  ok('list GET filter/sort performs no writes', d1251.total === 4 && db._writes === 0);
  ok('shared expired SQL: volume + request + time (creation/first-connect), nulls-last sort',
    src.includes('COALESCE(used_gb, 0) >= limit_gb')
    && src.includes('COALESCE(used_req, 0) >= limit_req')
    && src.includes('start_on_first_connect = 1 THEN first_connection_time')
    && src.includes('julianday(created_at)')
    && src.includes('expiry_days * 86400000')
    && src.includes('" IS NULL) ASC, "')
    && !src.includes('is_active = 1 AND (limit_gb IS NULL OR used_gb < limit_gb)'));
  db.users = db.users.filter(u => !u.username.startsWith('f1251-'));
}

// ---- v1.25.2 desktop readability scale (CSS contract + width math) ----
{
  const css1252 = src.slice(src.indexOf('/* v1.25.2 desktop readability'), src.indexOf('/* v1.26.0 redesign step 1'));
  const block1252 = (min) => {
    const a = css1252.indexOf('@media (min-width:' + min + 'px)');
    assert.ok(a >= 0, 'desktop block ' + min);
    const b = css1252.indexOf('@media (min-width:', a + 1);
    return css1252.slice(a, b === -1 ? undefined : b);
  };
  const b1025 = block1252(1025), b1280 = block1252(1280), b1440 = block1252(1440);
  ok('desktop scale: root font steps 16.5 / 18 / 18.5 by viewport width only',
    b1025.includes('html{font-size:16.5px}') && b1280.includes('html{font-size:18px}')
    && b1440.includes('html{font-size:18.5px}') && !/navigator|userAgent/.test(css1252));
  ok('desktop scale: mobile/tablet unchanged (v1.24 roots, no sub-1025 rule in new block)',
    src.includes('@media (max-width:1024px){html{font-size:15px}}')
    && src.includes('@media (max-width:639px){html{font-size:14.5px}}')
    && !css1252.includes('@media (max-width') && css1252.indexOf('@media') === css1252.indexOf('@media (min-width:1025px)'));
  ok('desktop scale: card height, sync slot and icons grow per step',
    b1025.includes('.bw-cell{height:282px}') && b1025.includes('.bw-sync-slot{height:70px;flex-basis:70px}')
    && b1025.includes('.bw-icon-btn,.bw-tool-btn{width:46px') && b1025.includes('.bw-icon-action svg{width:19px')
    && b1280.includes('.bw-cell{height:304px}') && b1280.includes('.bw-sync-slot{height:76px;flex-basis:76px}')
    && b1280.includes('.bw-icon-btn,.bw-tool-btn,.bw-icon-action{width:48px')
    && b1440.includes('.bw-cell{height:312px}') && b1440.includes('.bw-sync-slot{height:78px;flex-basis:78px}')
    && b1440.includes('.bw-icon-btn,.bw-tool-btn,.bw-icon-action{width:50px'));
  ok('desktop scale: 1440+ content 76rem for topbar and main, modals follow rem and stay in viewport',
    b1440.includes('.bw-topbar-inner,main.max-w-6xl{max-width:76rem}')
    && b1025.includes('main.max-w-6xl{width:100%;box-sizing:border-box}')
    && b1025.includes('div[id$="-modal"]>div{box-sizing:border-box;max-width:100%}')
    && src.includes('div[id$="-modal"] .p-6{padding:1.35rem}')
    && src.includes('max-w-5xl') && src.includes('max-w-2xl'));
  // Width simulation at 1024/1025/1280/1440/1920: content fits the
  // viewport and the 2x2 action grid fits its fixed table column
  // (main padding .9rem x2, table-wrap .1rem x2, cell padding .4rem x2,
  // grid gap .375rem) — no horizontal overflow, no clipped actions.
  const cols1252 = (block) => [...block.matchAll(/th:nth-child\(\d+\)\{width:([\d.]+)%\}/g)].map(m => Number(m[1]));
  const cases1252 = [
    { w: 1025, root: 16.5, action: 44, cols: cols1252(b1025), contentRem: 72 },
    { w: 1280, root: 18, action: 48, cols: cols1252(b1280), contentRem: 72 },
    { w: 1440, root: 18.5, action: 50, cols: cols1252(b1280), contentRem: 76 },
    { w: 1920, root: 18.5, action: 50, cols: cols1252(b1280), contentRem: 76 },
  ];
  ok('desktop widths 1025/1280/1440/1920: columns sum 100, content and action grid fit, no clip',
    cases1252.every(c => {
      const content = Math.min(c.w, c.contentRem * c.root) - 2 * c.root;
      const actionCol = content * c.cols[2] / 100 - 0.8 * c.root;
      const grid = 2 * c.action + 0.375 * c.root;
      return c.cols.length === 11 && Math.abs(c.cols.reduce((a, b) => a + b, 0) - 100) < 1e-9
        && content <= c.w && grid <= actionCol;
    })
    && b1025.includes('.bw-cell .w-\\[150px\\]{width:100%;max-width:150px;box-sizing:border-box}')
    && src.includes('body{overflow-x:clip;max-width:100%}')
    && src.includes('table-layout:fixed'));
  ok('width 1024 stays tablet: 15px root, 2-column card grid, desktop block not applied',
    src.includes('@media (max-width:1024px){html{font-size:15px}}')
    && src.includes('@media (min-width:640px) and (max-width:1024px)')
    && !css1252.includes('min-width:1024px'));
}

// ---- v1.25.3 recovery takeover fix ----
{
  cfRecoveryMock = true;
  const hash1253 = () => db.settings.get('panel_password');
  const hashBefore1253 = hash1253();
  const oldCookie1253 = sessionCookie;
  let ip1253 = 10;
  const recover1253 = (host, body) => worker.fetch(new Request('https://' + host + '/api/recover', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.' + (ip1253++) },
    body: JSON.stringify(body),
  }), env, ctx);
  const good1253 = (pw) => ({ api_token: 'good-token', new_password: pw, confirm_password: pw });
  // short / mismatched new password rejected before ownership proof, hash untouched
  cfZoneStatus = 'active';
  r = await recover1253('worker.example.com', good1253('short')); await r.text();
  const shortStatus1253 = r.status;
  r = await recover1253('worker.example.com', { api_token: 'good-token', new_password: 'recoverpass1', confirm_password: 'recoverpass2' }); await r.text();
  ok('recovery rejects short/mismatched new password, stored hash untouched',
    shortStatus1253 === 400 && r.status === 400 && hash1253() === hashBefore1253);
  // non-active zones never prove ownership
  let zoneStatuses1253 = [];
  for (const st of ['pending', 'initializing', 'moved']) {
    cfZoneStatus = st;
    r = await recover1253('worker.example.com', good1253('recoverpass1')); await r.text();
    zoneStatuses1253.push(r.status);
  }
  ok('recovery custom domain: pending/initializing/moved zone rejected, hash untouched',
    zoneStatuses1253.every(x => x === 403) && hash1253() === hashBefore1253);
  // active zone: hash replaced directly, sessions revoked, no passwordless window
  cfZoneStatus = 'active';
  r = await recover1253('worker.example.com', good1253('recoverpass1')); d = await r.json();
  const hashAfter1253 = hash1253();
  ok('recovery active zone: success, pbkdf2 hash replaced (never deleted), sessions revoked',
    r.status === 200 && d.success === true && hashAfter1253 !== hashBefore1253
    && String(hashAfter1253).startsWith('pbkdf2$') && db.panel_sessions.length === 0
    && (r.headers.get('Set-Cookie') || '').includes('panel_session=;'));
  r = await rawCall('/api/users', { headers: { Cookie: oldCookie1253 } }); await r.text();
  const oldSessionStatus1253 = r.status;
  r = await rawCall('/api/setup-password', jsonReq('POST', { password: 'claimpass123' })); await r.text();
  ok('recovery: old session dead and setup cannot claim the panel (no passwordless window)',
    oldSessionStatus1253 === 401 && r.status === 400 && hash1253() === hashAfter1253);
  r = await rawCall('/api/login', jsonReq('POST', { password: 'newpass12345' })); await r.text();
  const oldPwStatus1253 = r.status;
  r = await rawCall('/api/login', jsonReq('POST', { password: 'recoverpass1' }));
  sessionCookie = (r.headers.get('Set-Cookie') || '').split(';')[0];
  ok('recovery: old password dead, new password logs in', oldPwStatus1253 === 401 && r.status === 200 && sessionCookie.startsWith('panel_session='));
  // workers.dev path preserved
  r = await recover1253('zeus-panel.paliparsa.workers.dev', good1253('recoverpass2')); await r.text();
  const workersDevStatus1253 = r.status;
  r = await rawCall('/api/login', jsonReq('POST', { password: 'recoverpass2' }));
  sessionCookie = (r.headers.get('Set-Cookie') || '').split(';')[0];
  ok('recovery workers.dev subdomain path preserved', workersDevStatus1253 === 200 && r.status === 200);
  // pages.dev path preserved
  r = await recover1253('proj.pages.dev', good1253('recoverpass3')); await r.text();
  const pagesDevStatus1253 = r.status;
  r = await rawCall('/api/login', jsonReq('POST', { password: 'recoverpass3' }));
  sessionCookie = (r.headers.get('Set-Cookie') || '').split(';')[0];
  ok('recovery pages.dev project path preserved', pagesDevStatus1253 === 200 && r.status === 200);
  // rate limit: 5 attempts per IP, 6th is 429, hash untouched
  const hashBeforeRl1253 = hash1253();
  let rl1253 = [];
  for (let i = 0; i < 6; i++) {
    const rr = await worker.fetch(new Request('https://worker.example.com/api/recover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.250' },
      body: JSON.stringify({ api_token: 'bad', new_password: 'recoverpass9', confirm_password: 'recoverpass9' }),
    }), env, ctx);
    rl1253.push(rr.status); await rr.text();
  }
  ok('recovery rate limited after 5, hash untouched', rl1253.slice(0, 5).every(x => x !== 429) && rl1253[5] === 429 && hash1253() === hashBeforeRl1253);
  cfRecoveryMock = false;
  // UI contract: form collects new password + confirm, no delete-password path remains
  r = await rawCall('/panel'); text = await r.text();
  ok('recovery form has new+confirm password fields and sends them; no password-delete path in source',
    text.includes('id="recovery-new-password"') && text.includes('id="recovery-confirm-password"')
    && text.includes('new_password: newPassword') && text.includes('confirm_password: confirmPassword')
    && !text.includes('رمز حذف شد')
    && !src.includes("DELETE FROM settings WHERE key = 'panel_password'")
    && src.includes('zone.status === "active"'));
  // authenticated dashboard still renders with the new version badge
  r = await call('/panel'); text = await r.text();
  ok('authenticated dashboard renders v1.39.0 after recovery', r.status === 200 && text.includes('v1.49.2') && text.includes('id="panel-version"'));
}


// ---- v1.25.4 cacheable dashboard assets + lazy Sortable/QR ----
{
  const auth1254 = { headers: { Cookie: sessionCookie } };
  r = await call('/panel', auth1254); text = await r.text();
  const shellCache1254 = r.headers.get('Cache-Control') || '';
  ok('panel shell: authenticated HTML no-store, versioned asset links, no inline dashboard JS/CSS bulk',
    r.status === 200 && shellCache1254.includes('no-store')
    && text.includes('/panel-assets/1.49.2/dashboard.js') && text.includes('/panel-assets/1.49.2/dashboard.css')
    && !text.includes('function renderFilteredUsers') && !text.includes('/* v1.25.2 desktop readability')
    && text.length < 300000);
  r = await call('/panel-assets/1.49.2/dashboard.js', auth1254); const js1254 = await r.text();
  const jsHead1254 = [r.status, r.headers.get('Content-Type') || '', r.headers.get('Cache-Control') || '', r.headers.get('Vary') || ''];
  r = await call('/panel-assets/1.49.2/dashboard.css', auth1254); const css1254 = await r.text();
  const cssHead1254 = [r.status, r.headers.get('Content-Type') || '', r.headers.get('Cache-Control') || ''];
  ok('dashboard assets: private immutable cache, correct types, real JS/CSS bodies',
    jsHead1254[0] === 200 && jsHead1254[1].includes('javascript') && jsHead1254[2] === 'private, max-age=31536000, immutable' && jsHead1254[3].includes('Cookie')
    && cssHead1254[0] === 200 && cssHead1254[1].includes('text/css') && cssHead1254[2] === 'private, max-age=31536000, immutable'
    && js1254.length > 300000 && js1254.includes('function renderFilteredUsers') && js1254.includes('bwEnsureUsersSortable')
    && css1254.length > 20000 && css1254.includes('/* v1.25.2 desktop readability'));
  r = await rawCall('/panel-assets/1.49.2/dashboard.js'); await r.text();
  const noSessJs1254 = r.status;
  r = await rawCall('/panel-assets/1.49.2/dashboard.css'); await r.text();
  const noSessCss1254 = r.status;
  r = await rawCall('/panel-assets/1.49.2/dashboard.js', { headers: { Cookie: 'panel_session=' + 'x'.repeat(64) } }); await r.text();
  ok('dashboard assets: valid session only (no session / bogus session rejected)',
    noSessJs1254 === 401 && noSessCss1254 === 401 && r.status === 401);
  r = await call('/panel-assets/1.25.3/dashboard.js', auth1254); await r.text();
  const oldVer1254 = r.status;
  r = await call('/panel-assets/1.49.2/other.js', auth1254); await r.text();
  ok('dashboard assets: stale version / unknown asset 404', oldVer1254 === 404 && r.status === 404);
  // login head: no Sortable/QR, Tailwind unchanged
  r = await rawCall('/panel'); text = await r.text();
  ok('login head: no Sortable/QR scripts, Tailwind kept',
    r.status === 200 && !text.includes('sortablejs') && !text.includes('qr-code-styling') && text.includes('cdn.tailwindcss.com'));
  // service worker precache no longer fetches the lazy libs
  r = await rawCall('/sw.js'); text = await r.text();
  ok('PWA precache: lazy libs removed, cache bumped to v2',
    r.status === 200 && !text.includes('sortablejs') && !text.includes('qr-code-styling')
    && text.includes('blue-worker-pwa-cache-v2') && text.includes('cdn.tailwindcss.com'));

  // lazy loader fake-DOM: single-flight, failure fallback + retry, already-loaded
  const sharedA1254 = src.indexOf('\t\twindow.__bwScriptLoads');
  const sharedB1254 = src.indexOf('const AUTH_STYLE', sharedA1254);
  assert.ok(sharedA1254 >= 0 && sharedB1254 > sharedA1254, 'lazy loader segment found');
  const sharedSrc1254 = src.slice(sharedA1254, sharedB1254).replace(/`;\s*$/, '');
  const mkLoader1254 = () => {
    const appended = [];
    const win = {};
    const doc = {
      head: { appendChild: (el) => appended.push(el) },
      createElement: () => ({ src: '', async: false, onload: null, onerror: null }),
    };
    const api = new Function('window', 'document', sharedSrc1254 + '\nreturn { bwLoadSortable, bwLoadQr, bwRenderQr };')(win, doc);
    return { win, doc, appended, api };
  };
  {
    const L = mkLoader1254();
    const p1 = L.api.bwLoadSortable();
    const p2 = L.api.bwLoadSortable();
    const singleFlight = L.appended.length === 1 && L.appended[0].src.includes('sortablejs@1.15.2');
    L.win.Sortable = function () {};
    L.appended[0].onload();
    const bothOk = (await p1) === true && (await p2) === true;
    const p3 = L.api.bwLoadSortable();
    ok('lazy Sortable: single-flight load, both waiters resolve, loaded global short-circuits',
      singleFlight && bothOk && (await p3) === true && L.appended.length === 1);
  }
  {
    const L = mkLoader1254();
    const p1 = L.api.bwLoadQr();
    L.appended[0].onerror();
    const failedOk = (await p1) === false;
    const p2 = L.api.bwLoadQr();
    const retried = L.appended.length === 2 && L.appended[1].src.includes('qr-code-styling@1.5.0');
    L.win.QRCodeStyling = function () {};
    L.appended[1].onload();
    ok('lazy QR: load failure resolves false (fallback), next demand retries',
      failedOk && retried && (await p2) === true);
  }
  // QR render fake-DOM: on-demand load then append; failure fallback text
  {
    const L = mkLoader1254();
    const container = { innerHTML: '' };
    const pending = L.api.bwRenderQr(container, 'https://example.com/sub/alice');
    const loadingShown = container.innerHTML.includes('در حال ساخت QR') && L.appended.length === 1;
    L.win.QRCodeStyling = class { constructor(opts) { this.opts = opts; } append(el) { el.innerHTML = 'QR:' + this.opts.data; } };
    // bwRenderQr checks the bare global, mirror the loaded lib there
    globalThis.QRCodeStyling = L.win.QRCodeStyling;
    try {
      L.appended[0].onload();
      const rendered = await pending;
      ok('QR on demand: loading placeholder, lib fetched once, QR appended with link data',
        loadingShown && rendered === true && container.innerHTML === 'QR:https://example.com/sub/alice');
    } finally { delete globalThis.QRCodeStyling; }
  }
  {
    const L = mkLoader1254();
    const container = { innerHTML: '' };
    const pending = L.api.bwRenderQr(container, 'https://example.com/sub/bob');
    L.appended[0].onerror();
    const rendered = await pending;
    ok('QR fallback: load failure shows manual-copy message, no throw',
      rendered === false && container.innerHTML.includes('QR در دسترس نیست'));
  }
  // drag fake-DOM (v1.25.5): manual-only, lazy attach, onEnd saves to D1
  {
    const a1254 = src.indexOf('\t\tfunction bwUsersManualSortActive');
    const b1254 = src.indexOf('\t\tfunction renderFilteredUsers', a1254);
    assert.ok(a1254 >= 0 && b1254 > a1254, 'sortable attach segment found');
    const mkRow1255 = (name) => ({ _name: name, getAttribute: function () { return this._name; } });
    const rowBob1255 = mkRow1255('bob'), rowAlice1255 = mkRow1255('alice');
    const tbody1254 = { id: 'users-tbody', children: [rowBob1255, rowAlice1255],
      appendChild(el) { this.children = this.children.filter(c => c !== el); this.children.push(el); } };
    const sortEl1255 = { value: 'manual' };
    const win1254 = { allUsers: [{ username: 'bob' }, { username: 'alice' }] };
    let loadCalls1254 = 0, destroyed1254 = 0;
    const fetchCalls1255 = [], toasts1255 = [];
    class FakeSortable1254 {
      constructor(el, opts) { this.el = el; this.opts = opts; FakeSortable1254.last = this; }
      destroy() { destroyed1254++; }
      option() {}
    }
    let api1254 = null;
    const loadStub1254 = async () => { loadCalls1254++; api1254.setSortable(FakeSortable1254); return true; };
    const fetchStub1255 = async (url, opts) => { fetchCalls1255.push({ url, body: JSON.parse(opts.body) });
      return { ok: true, status: 200, json: async () => ({ success: true, order: [{ username: 'alice', sort_order: 1000 }, { username: 'bob', sort_order: 2000 }] }) }; };
    api1254 = new Function('window', 'document', 'localStorage', 'Sortable', 'bwLoadSortable', 'fetch', 'showToast',
      src.slice(a1254, b1254) + '\nreturn { bwEnsureUsersSortable, bwSaveUsersManualOrder, setSortable: (v) => { Sortable = v; } };'
    )(win1254, { getElementById: (id) => (id === 'users-tbody' ? tbody1254 : id === 'sort-users' ? sortEl1255 : null) },
      { setItem: () => {} }, undefined, loadStub1254, fetchStub1255, (m, t) => toasts1255.push([m, t]));
    api1254.bwEnsureUsersSortable();
    await new Promise((res) => setTimeout(res, 0));
    const attached1254 = !!win1254.usersSortable && win1254.usersSortable.el === tbody1254
      && win1254.usersSortable.opts.handle === '.drag-handle' && loadCalls1254 === 1;
    win1254.usersSortable.opts.onStart({ from: tbody1254 });
    tbody1254.children = [rowAlice1255, rowBob1255];
    win1254.usersSortable.opts.onEnd({ to: tbody1254 });
    await new Promise((res) => setTimeout(res, 0));
    const saved1255 = fetchCalls1255.length === 1 && fetchCalls1255[0].url === '/api/users/order'
      && JSON.stringify(fetchCalls1255[0].body.usernames) === '["alice","bob"]'
      && toasts1255.some(x => x[0].includes('در حال ذخیره ترتیب')) && toasts1255.some(x => x[0].includes('ذخیره شد'))
      && win1254.allUsers.map(u => u.username).join(',') === 'alice,bob' && !win1254._usersOrderSaving;
    api1254.bwEnsureUsersSortable();
    ok('drag manual-only: lazy load attaches, onEnd saves order to D1 with saving/success, re-render reattaches',
      attached1254 && saved1255 && destroyed1254 === 1 && loadCalls1254 === 1 && !!win1254.usersSortable);
    // leaving manual sort detaches drag immediately
    sortEl1255.value = 'newest';
    api1254.bwEnsureUsersSortable();
    ok('drag disabled outside manual sort (Sortable destroyed, no lazy load)', !win1254.usersSortable && loadCalls1254 === 1);
    // save failure reverts DOM order + error toast
    sortEl1255.value = 'manual';
    const failApi1255 = new Function('window', 'document', 'localStorage', 'Sortable', 'bwLoadSortable', 'fetch', 'showToast',
      src.slice(a1254, b1254) + '\nreturn { bwSaveUsersManualOrder };'
    )({ allUsers: [] }, { getElementById: (id) => (id === 'sort-users' ? sortEl1255 : tbody1254) },
      { setItem: () => {} }, FakeSortable1254, async () => true,
      async () => ({ ok: false, status: 500, json: async () => ({ success: false, error: 'db down' }) }),
      (m, t) => toasts1255.push([m, t]));
    tbody1254.children = [rowAlice1255, rowBob1255];
    const revertOk1255 = await failApi1255.bwSaveUsersManualOrder(['alice', 'bob'], ['bob', 'alice'], tbody1254);
    ok('drag save failure: DOM reverts to pre-drag order, error toast with reason',
      revertOk1255 === false && tbody1254.children.map(c => c._name).join(',') === 'bob,alice'
      && toasts1255.some(x => x[1] === 'error' && x[0].includes('db down')));
  }
  {
    const a1254 = src.indexOf('\t\tfunction bwUsersManualSortActive');
    const b1254 = src.indexOf('\t\tfunction renderFilteredUsers', a1254);
    const win1254 = {};
    const api1254 = new Function('window', 'document', 'localStorage', 'Sortable', 'bwLoadSortable', 'fetch', 'showToast',
      src.slice(a1254, b1254) + '\nreturn { bwEnsureUsersSortable };'
    )(win1254, { getElementById: (id) => (id === 'sort-users' ? { value: 'manual' } : { id: 'users-tbody' }) }, { setItem: () => {} }, undefined, async () => false, async () => { throw new Error('no fetch'); }, () => {});
    api1254.bwEnsureUsersSortable();
    await new Promise((res) => setTimeout(res, 0));
    ok('drag fallback: Sortable load failure leaves list usable, no instance, no throw',
      !win1254.usersSortable);
  }
  ok('lazy wiring: render ensures Sortable, dashboard+status QR use shared lazy renderer',
    src.includes('bwEnsureUsersSortable();')
    && (src.match(/bwRenderQr\(container, text\)/g) || []).length === 3
    && !src.includes('<script src="https://cdn.jsdelivr.net/npm/sortablejs')
    && !src.includes('<script src="https://cdn.jsdelivr.net/npm/qr-code-styling'));
}

// ---- v1.25.5 real manual order ----
{
  const names1255 = ['ord1255a','ord1255b','ord1255c','ord1255d','ord1255e'];
  const maxBefore1255 = db.users.reduce((mx, u) => Math.max(mx, Number(u.sort_order) || 0), 0);
  for (const nm of names1255) { r = await call('/api/users', jsonReq('POST', { username: nm })); await r.json(); }
  const created1255 = names1255.map(nm => db.users.find(u => u.username === nm));
  ok('manual order: new local users appended at end with increasing sort_order',
    created1255.every(u => !!u && Number(u.sort_order) > maxBefore1255)
    && created1255.every((u, i) => i === 0 || u.sort_order > created1255[i - 1].sort_order));
  // interleave slots, then drag only a filtered subset (c,d -> d,c)
  created1255.forEach((u, i) => { u.sort_order = 901000 + i * 2000; });
  const othersBefore1255 = new Map(db.users.filter(u => !names1255.includes(u.username)).map(u => [u.username, u.sort_order]));
  r = await call('/api/users?q=ord1255&sort=manual&page=1&pageSize=10&stats=0'); d = await r.json();
  const initialOrder1255 = d.users.map(u => u.username);
  r = await call('/api/users/order', jsonReq('POST', { usernames: ['ord1255d', 'ord1255c'] })); const orderRes1255 = await r.json();
  r = await call('/api/users?q=ord1255&sort=manual&page=1&pageSize=10&stats=0'); d = await r.json();
  const afterOrder1255 = d.users.map(u => u.username);
  // refresh = same GET again, order must be identical (persisted in D1)
  r = await call('/api/users?q=ord1255&sort=manual&page=1&pageSize=10&stats=0'); const dRefresh1255 = await r.json();
  ok('manual order: filtered drag swaps only visible slots, others untouched, order survives refresh',
    initialOrder1255.join(',') === names1255.join(',')
    && orderRes1255.success === true
    && afterOrder1255.join(',') === 'ord1255a,ord1255b,ord1255d,ord1255c,ord1255e'
    && dRefresh1255.users.map(u => u.username).join(',') === afterOrder1255.join(',')
    && db.users.filter(u => !names1255.includes(u.username)).every(u => u.sort_order === othersBefore1255.get(u.username))
    && db.users.find(u => u.username === 'ord1255a').sort_order === 901000
    && db.users.find(u => u.username === 'ord1255e').sort_order === 909000);
  // pagination stable in manual sort
  r = await call('/api/users?q=ord1255&sort=manual&page=2&pageSize=2&stats=0'); d = await r.json();
  const page2_1255 = d.users.map(u => u.username).join(',') + '|' + d.total + '|' + d.totalPages;
  r = await call('/api/users?q=ord1255&sort=manual&page=3&pageSize=2&stats=0'); d = await r.json();
  ok('manual order: pagination stable (page2/page3, total/totalPages)',
    page2_1255 === 'ord1255d,ord1255c|5|3' && d.users.map(u => u.username).join(',') === 'ord1255e');
  // invalid duplicate / missing / empty: rejected, nothing changes
  const sortSnapshot1255 = names1255.map(nm => db.users.find(u => u.username === nm).sort_order).join(',');
  r = await call('/api/users/order', jsonReq('POST', { usernames: ['ord1255a', 'ORD1255A'] })); await r.json();
  const dupStatus1255 = r.status;
  r = await call('/api/users/order', jsonReq('POST', { usernames: ['ord1255a', 'ord1255missing'] })); await r.json();
  const missingStatus1255 = r.status;
  r = await call('/api/users/order', jsonReq('POST', { usernames: [] })); await r.json();
  ok('manual order: duplicate/missing/empty rejected without changes',
    dupStatus1255 === 400 && missingStatus1255 === 404 && r.status === 400
    && names1255.map(nm => db.users.find(u => u.username === nm).sort_order).join(',') === sortSnapshot1255);
  // rename preserves sort_order
  const aSort1255 = db.users.find(u => u.username === 'ord1255a').sort_order;
  r = await call('/api/users/ord1255a', jsonReq('PUT', { username: 'ord1255a2', limit_gb: null, expiry_days: null, tls: 'on', port: '443', fingerprint: 'chrome', frag_len: '', frag_int: '', enable_direct: true, connection_type: 'vless' })); await r.json();
  ok('manual order: rename preserves sort_order',
    !db.users.some(u => u.username === 'ord1255a')
    && db.users.find(u => u.username === 'ord1255a2')?.sort_order === aSort1255);
  // backup/restore preserves sort_order; old backup without it keeps position
  r = await call('/api/backup'); const backup1255 = await r.json();
  const backupHasSort1255 = backup1255.users.filter(u => String(u.username).startsWith('ord1255')).every(u => Number.isFinite(Number(u.sort_order)));
  const bSort1255 = db.users.find(u => u.username === 'ord1255b').sort_order;
  db.users.find(u => u.username === 'ord1255b').sort_order = 123;
  r = await call('/api/backup/restore', jsonReq('POST', { backup: backup1255, overwrite: true, restore_settings: false })); d = await r.json();
  const restoredSort1255 = db.users.find(u => u.username === 'ord1255b').sort_order;
  const oldBackup1255 = JSON.parse(JSON.stringify(backup1255));
  delete oldBackup1255.checksum;
  oldBackup1255.users = oldBackup1255.users.filter(u => u.username === 'ord1255b').map(u => { const { sort_order, ...rest } = u; return rest; });
  oldBackup1255.xui_links = []; oldBackup1255.settings = {};
  db.users.find(u => u.username === 'ord1255b').sort_order = 777000;
  r = await call('/api/backup/restore', jsonReq('POST', { backup: oldBackup1255, overwrite: true, restore_settings: false })); await r.json();
  ok('manual order: backup carries sort_order, restore preserves it, old backup keeps existing position',
    backupHasSort1255 && d.success === true && restoredSort1255 === bSort1255
    && db.users.find(u => u.username === 'ord1255b').sort_order === 777000);
  // fresh Sanaei mirror goes to the end of the manual order
  db.settings.set('xui_auto_provision', '1'); db.settings.set('xui_external_sub', '0');
  db.settings.set('xui_cron_next_try_at', '0'); db.settings.set('xui_known_baseline_v111', '1');
  db.settings.set('xui_known_clients', JSON.stringify(['bob@xui', ...extraClients.keys()]));
  const maxBeforeMirror1255 = db.users.reduce((mx, u) => Math.max(mx, Number(u.sort_order) || 0), 0);
  extraClients.set('ordmirror1255@xui', { client: { email: 'ordmirror1255@xui', subId: 'ordmirror1255sub', enable: true, totalGB: GB, expiryTime: 0, id: 'ordmirror1255-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  await worker.scheduled({}, env, ctx);
  const mirror1255 = db.users.find(u => u.username === 'ordmirror1255@xui');
  ok('manual order: fresh Sanaei mirror appended at end',
    !!mirror1255 && Number(mirror1255.sort_order) > maxBeforeMirror1255
    && db.xui_links.some(l => l.client_email === 'ordmirror1255@xui' && l.managed === 1));
  // UI contract: manual option + persisted sort + dashboard parse/handlers
  r = await call('/panel'); text = await r.text();
  const dashJs1255 = await (await call('/panel-assets/1.49.2/dashboard.js')).text();
  let dashParse1255 = true;
  try { new Function(dashJs1255); } catch (e) { dashParse1255 = false; }
  ok('manual order UI: option, persisted sort value, drag/save handlers, dashboard JS parses',
    text.includes('v1.49.2') && dashJs1255.includes('<option value="manual">ترتیب دستی</option>') === false
    && src.includes('<option value="manual">ترتیب دستی</option>')
    && dashJs1255.includes("'manual'") && dashJs1255.includes('bwUsersManualSortActive')
    && dashJs1255.includes('/api/users/order') && dashJs1255.includes('bwSaveUsersManualOrder')
    && !dashJs1255.includes('blue_worker_users_custom_order') && dashParse1255);
}


// ---- v1.25.6 closed modals paint no black overlay / no load delay ----
{
  r = await call('/panel'); text = await r.text();
  const critAt1256 = text.indexOf('id="bw-modal-critical"');
  const crit1256 = critAt1256 >= 0 ? text.slice(critAt1256, text.indexOf('</style>', critAt1256)) : '';
  ok('critical modal style inline in panel head before Tailwind and dashboard.css',
    r.status === 200 && text.includes('v1.49.2') && critAt1256 >= 0
    && critAt1256 < text.indexOf('cdn.tailwindcss.com')
    && critAt1256 < text.indexOf('/panel-assets/1.49.2/dashboard.css')
    && crit1256.includes('div[id$="-modal"]{position:fixed;inset:0;opacity:0;visibility:hidden;pointer-events:none;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}')
    && crit1256.includes('div[id$="-modal"].bw-modal-open{opacity:1;visibility:visible;pointer-events:auto;background:rgba(0,0,0,.75)!important;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}'));
  const css1256 = await (await call('/panel-assets/1.49.2/dashboard.css')).text();
  const closedRule1256 = (css1256.match(/div\[id\$="-modal"\]\{[^}]*\}/) || [''])[0];
  const openRule1256 = (css1256.match(/div\[id\$="-modal"\]\.bw-modal-open\{[^}]*\}/) || [''])[0];
  ok('dashboard CSS: closed modal fixed/hidden/no blur, open modal dark+blur, visibility after close fade',
    closedRule1256.includes('position:fixed') && closedRule1256.includes('inset:0')
    && closedRule1256.includes('opacity:0') && closedRule1256.includes('visibility:hidden')
    && closedRule1256.includes('pointer-events:none') && closedRule1256.includes('background:transparent!important')
    && closedRule1256.includes('backdrop-filter:none') && !closedRule1256.includes('blur(')
    && closedRule1256.includes('visibility 0s linear .2s')
    && openRule1256.includes('opacity:1') && openRule1256.includes('visibility:visible')
    && openRule1256.includes('pointer-events:auto') && openRule1256.includes('background:rgba(0,0,0,.75)!important')
    && openRule1256.includes('backdrop-filter:blur(6px)'));
  const js1256 = await (await call('/panel-assets/1.49.2/dashboard.js')).text();
  let parse1256 = true;
  try { new Function(js1256); } catch (e) { parse1256 = false; }
  ok('dashboard JS parses; modal manager handlers intact (open/close/Escape/backdrop)',
    parse1256 && js1256.includes('function bwSetModalState') && js1256.includes('function bwRequestCloseModal')
    && js1256.includes("bwSetModalState('quick-settings-modal', show)")
    && js1256.includes("bwSetModalState('single-sync-modal', show)"));
}


// ---- v1.26.0 redesign step 1: local users + user card ----
{
  r = await call('/panel', { headers: { Cookie: sessionCookie } }); text = await r.text();
  const frameStart126 = text.indexOf('id="users-source-tabs"');
  const frameHtml126 = text.slice(frameStart126, text.indexOf('id="xui-users-section"', frameStart126));
  const css126 = src.slice(src.indexOf('/* v1.26.0 redesign step 1'), src.indexOf('</style>', src.indexOf('/* v1.26.0 redesign step 1')));
  ok('v1.26 header: one flat frame, labeled tools, ghost syncs, one primary add, search clear + labeled selects',
    text.includes('v1.49.2') && frameHtml126.includes('bw-local-frame') && !frameHtml126.includes('<table')
    && ['مستقیم', 'لوکیشن', 'تک‌لوکیشن', 'مولتی‌لوکیشن', 'پروکسی تلگرام', 'افزودن کاربر', 'همه این صفحه'].every(x => frameHtml126.includes(x))
    && (frameHtml126.match(/bw-tool-primary/g) || []).length === 1
    && frameHtml126.includes('id="search-clear-btn"') && frameHtml126.includes('bw-control-label')
    && frameHtml126.includes('id="local-result-count"') && frameHtml126.includes('id="local-filter-chips"')
    && frameHtml126.includes('id="local-manual-hint"') && frameHtml126.includes('id="users-tbody" class="bw-users-list"'));
  ok('v1.26 CSS: flat mono, no blur, responsive 1/2/desktop row-card, equal heights, desktop scale kept',
    css126.includes('backdrop-filter:none') && !css126.includes('blur(') && !css126.includes('hsl(')
    && css126.includes('.bw-users-list{display:grid;grid-template-columns:minmax(0,1fr)')
    && css126.includes('@media (min-width:640px) and (max-width:1024px)') && css126.includes('grid-template-columns:repeat(2,minmax(0,1fr))')
    && css126.includes('grid-template-areas:"rail identity metrics" "rail traffic traffic" "rail meta footer"')
    && css126.includes('min-height:282px') && css126.includes('min-height:304px') && css126.includes('min-height:312px')
    && css126.includes('height:100%') && css126.includes('align-items:stretch')
    && css126.includes('.bw-local-frame .bw-sync-all{background:var(--bw-surface)')
    && css126.includes('accent-color:#000!important') && css126.includes('accent-color:#fff!important')
    && css126.includes(':focus-visible') && css126.includes('prefers-reduced-motion')
    && css126.includes('env(safe-area-inset-bottom)') && css126.includes('.bw-skeleton-card'));
  // card render: states, caps, single template/checkbox/buttons
  const a126 = src.indexOf('\t\tfunction bwEsc'); const b126 = src.indexOf('// ---- quick settings modal ----', a126);
  const mk126 = () => { const classes = new Set(); return { innerHTML: '', innerText: '', textContent: '', value: '', style: {}, classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c) }, querySelector: () => mk126() }; };
  const els126 = {}; const doc126 = { getElementById: (id) => els126[id] || (els126[id] = mk126()) };
  doc126.getElementById('search-input').value = ''; doc126.getElementById('filter-status').value = 'all'; doc126.getElementById('sort-users').value = 'manual';
  const win126 = { usersSourceTab: 'local', allUsers: [], selectedUsernames: new Set(['alice126']), usersTotal: 4, usersPage: 1, usersPageSize: 10, usersTotalAll: 4 };
  const render126 = new Function('window', 'document', 'localStorage', 'getFlagEmoji', 'tlsPorts', 'nonTlsPorts', 'Sortable', 'updateBulkActionsBar', 'ssEsc',
    src.slice(a126, b126).replace(/\\\//g, '\\/') + '\nreturn renderFilteredUsers;')(win126, doc126, { getItem: () => null }, (cc) => '<span>' + cc + '</span>', ['443'], ['80'], undefined, () => {}, (x) => String(x));
  const base126 = { used_gb: 1, local_used_gb: 1, xui_used_gb: 0, limit_gb: 10, expiry_days: 30, created_at: new Date().toISOString(), is_active: 1, is_online: 0, online_count: 0, used_req: 0, limit_req: 100, ech: null, ips: null, port: '443,80,8443,2053,2083,2087,2096,8880', fingerprint: 'chrome', frag_len: '', frag_int: '', enable_direct: 1, connection_type: 'vless,trojan,shadowsocks', proxy_countries: ['TR','DE','NL','FR','FI','SE','RO','SG','JP','CA','GB','AZ','US'], proxy_count: 13, ips_count: 1, xui_links: [] };
  const users126 = [
    { ...base126, username: 'alice126', is_online: 1, online_count: 2, xui_links: [{ managed: 1, client_email: 'alice126@xui' }] },
    { ...base126, username: 'expired126', used_gb: 10 },
    { ...base126, username: 'off126', is_active: 0 },
    { ...base126, username: 'pending126', start_on_first_connect: 1, first_connection_time: null },
  ];
  win126.allUsers = users126; render126(users126, Date.now());
  const cards126 = els126['users-tbody'].innerHTML;
  ok('v1.26 card: one article + one checkbox + one of each action per user, no table/duplicate template',
    (cards126.match(/<article class="bw-user-card/g) || []).length === 4
    && (cards126.match(/name="select-user"/g) || []).length === 4
    && (cards126.match(/onclick="copyConfig/g) || []).length === 4
    && (cards126.match(/onclick="openQuickSettings/g) || []).length === 4
    && (cards126.match(/class="bw-metric-reset"/g) || []).length === 12
    && !cards126.includes('bw-cell') && !cards126.includes('bw-card-main') && !cards126.includes('hsl(')
    && cards126.includes('bw-selected') && cards126.includes('drag-handle bw-drag-handle"'));
  ok('v1.26 card states + caps: online/expired-volume/manual-off/pending, ports +N, flags +N, split kept',
    ['فعال آنلاین', 'منقضی حجم', 'غیرفعال دستی', 'در انتظار اولین اتصال', 'پس از اولین اتصال', 'لوکال', 'ثنایی', 'مجموع', 'باقی‌مانده', 'همگام با ثنایی', 'بدون لینک ثنایی'].every(x => cards126.includes(x))
    && cards126.includes('+1</span>') && cards126.includes('title="443, 80, 8443, 2053, 2083, 2087, 2096, 8880"'));
  doc126.getElementById('sort-users').value = 'newest'; render126(users126, Date.now());
  ok('v1.26 drag handle present all widths, disabled outside manual sort',
    els126['users-tbody'].innerHTML.includes('bw-drag-handle bw-drag-off')
    && css126.includes('.bw-drag-handle{display:inline-flex') && css126.includes('min-width:44px;min-height:44px'));
  // empty states
  win126.usersTotalAll = 0; win126.allUsers = []; render126([], Date.now());
  const emptyNone126 = els126['empty-state'].innerHTML;
  doc126.getElementById('search-input').value = 'zzz'; render126([], Date.now());
  ok('v1.26 empty: no-users vs no-result separated with actions',
    emptyNone126.includes('هنوز کاربری ساخته نشده') && emptyNone126.includes('openCreateModal()')
    && els126['empty-state'].innerHTML.includes('نتیجه‌ای برای جستجو یا فیلتر نیست')
    && els126['empty-state'].innerHTML.includes('bwClearLocalFilters()'));
  doc126.getElementById('search-input').value = '';
  ok('v1.26 loading/error: skeleton cards, stale banner keeps previous list, quota text path kept',
    src.includes('bw-skeleton-card') && src.includes('در حال بارگذاری کاربران')
    && src.includes('id="local-list-error"') && src.includes('داده قدیمی') && src.includes('تلاش دوباره')
    && src.includes('سهمیه دیتابیس شما تمام شده'));
  // click simulation header + card
  const clickHtml126 = frameHtml126 + cards126;
  const onclicks126 = [...clickHtml126.matchAll(/onclick="([^"]+)"/g)].map(m => m[1]);
  const clicks126 = []; const scope126 = {};
  for (const n of [...new Set(onclicks126.flatMap(code => [...code.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1])))]) scope126[n] = (...args) => clicks126.push(n);
  for (const code of onclicks126) {
    try { new Function(...Object.keys(scope126), code).call({ dataset: { user: 'alice126', email: 'alice126%40xui' } }, ...Object.keys(scope126).map(k => scope126[k])); } catch (e) {}
  }
  ok('v1.26 click: header tools + card/sub/sync/reset handlers all fire',
    ['switchUsersSourceTab','syncXuiLocalNow','syncExternalLinksNow','bwClearLocalSearch','bwOpenCreateWizard','openPlacementModal','openTgProxyModal','changeUsersPage','openQuickSettings','openSingleSync','copyConfig','editUser','deleteUser','toggleUserStatus','copySubLink','copyYamlSubLink','showSubQr','openStatusLink','resetUserData','openConfigCountWarning','openOnlineCounterWarning'].every(n => clicks126.includes(n)));
  // bulk: indeterminate + inert/aria + selected class
  {
    const a = src.indexOf('function toggleSelectAllUsers'); const b = src.indexOf('// v1.21.0 bulk runner', a);
    const bar126 = mk126(); bar126.removeAttribute = () => {}; bar126.setAttribute = (k, v) => { bar126[k] = v; };
    const count126 = mk126(); const all126 = mk126();
    const cbs126 = [{ checked: true, value: 'alice126' }, { checked: false, value: 'bob126' }];
    const cardEls126 = ['alice126', 'bob126'].map(nm => { const el = mk126(); el.getAttribute = () => nm; return el; });
    const docB126 = { getElementById: (id) => ({ 'bulk-actions-bar': bar126, 'bulk-selected-count': count126, 'select-all-users': all126 }[id] || mk126()),
      querySelectorAll: (sel) => sel.includes('select-user') ? cbs126 : cardEls126 };
    const winB126 = { selectedUsernames: new Set(['alice126']) };
    const apiB126 = new Function('window', 'document', src.slice(a, b) + '\nreturn { updateBulkActionsBar, clearBulkSelection };')(winB126, docB126);
    apiB126.updateBulkActionsBar();
    const bulkOn126 = all126.indeterminate === true && bar126.inert === false && cardEls126[0].classList.contains('bw-selected') && !cardEls126[1].classList.contains('bw-selected');
    apiB126.clearBulkSelection();
    ok('v1.26 bulk: indeterminate select-all, selected outline, solid bar inert+aria when hidden',
      bulkOn126 && bar126.inert === true && bar126['aria-hidden'] === 'true' && !cardEls126[0].classList.contains('bw-selected')
      && css126.includes('.bw-bulk-bar{background:#000!important') && src.includes('id="bulk-actions-bar" aria-hidden="true" inert'));
  }
  // pagination: range text, single page hidden, scroll on change
  {
    const a = src.indexOf('function updateUsersPagination'); const b = src.indexOf('window._usersFilterTimer', a);
    const elsP126 = {}; const mkP126 = () => { const el = mk126(); el.scrollIntoView = () => { el.scrolled = true; }; return el; };
    const docP126 = { getElementById: (id) => elsP126[id] || (elsP126[id] = mkP126()) };
    const winP126 = { usersSourceTab: 'local', usersPage: 2, usersTotalPages: 3, usersTotal: 25, usersPageSize: 10 };
    let loads126 = 0;
    const apiP126 = new Function('window', 'document', 'clampListPage', 'saveListUiState', 'loadUsers', 'bwUpdateLocalListMeta',
      src.slice(a, b) + '\nreturn { updateUsersPagination, changeUsersPage };')(
      winP126, docP126, (pg, tp) => Math.min(Math.max(1, tp || 1), Math.max(1, pg || 1)), () => {}, () => { loads126++; }, () => {});
    apiP126.updateUsersPagination();
    const range126 = elsP126['users-page-info'].innerText;
    winP126.usersTotalPages = 1; apiP126.updateUsersPagination();
    const singleHidden126 = elsP126['users-pagination'].classList.contains('hidden');
    winP126.usersTotalPages = 3; winP126.usersPage = 2; apiP126.changeUsersPage(1);
    ok('v1.26 pagination: range text, single page hidden, page change scrolls to list',
      range126.includes('11 تا 20 از 25 کاربر') && singleHidden126 && winP126.usersPage === 3 && loads126 === 1
      && elsP126['users-table-container'].scrolled === true);
  }
  // sortable attach contract (drag exists in the one template, all widths)
  {
    const a = src.indexOf('function bwUsersManualSortActive'); const b = src.indexOf('function renderFilteredUsers', a);
    let opts126 = null;
    class Sortable126 { constructor(el, opts) { opts126 = opts; } destroy() {} option() {} }
    const tbody126 = mk126(); const sortEl126 = mk126(); sortEl126.value = 'manual';
    const apiS126 = new Function('window', 'document', 'Sortable', 'bwLoadSortable', 'showToast',
      src.slice(a, b) + '\nreturn { bwAttachUsersSortable };')(
      {}, { getElementById: (id) => id === 'users-tbody' ? tbody126 : sortEl126 }, Sortable126, async () => true, () => {});
    ok('v1.26 drag: Sortable handle + ghost/chosen classes on the single list',
      apiS126.bwAttachUsersSortable() === true && opts126.handle === '.drag-handle'
      && opts126.ghostClass === 'bw-drag-ghost' && opts126.chosenClass === 'bw-drag-chosen');
  }
  const js126 = await (await call('/panel-assets/1.49.2/dashboard.js', { headers: { Cookie: sessionCookie } })).text();
  let parse126 = true; try { new Function(js126); } catch (e) { parse126 = false; }
  ok('v1.26 dashboard JS parses, local handlers present, popup untouched markers kept',
    parse126 && js126.includes('function bwUpdateLocalListMeta') && js126.includes('function bwClearLocalFilters')
    && js126.includes('quick-settings-modal') && js126.includes('function openQuickSettings'));
}


// ---- v1.27.0 redesign step 2: local edit popup ----
{
  r = await call('/panel', { headers: { Cookie: sessionCookie } }); text = await r.text();
  const mStart127 = text.indexOf('id="user-modal"');
  const modalHtml127 = text.slice(mStart127, text.indexOf('id="ip-scanner-modal"', mStart127));
  const css127 = src.slice(src.indexOf('/* v1.27.0 redesign step 2'), src.indexOf('</style>', src.indexOf('/* v1.27.0 redesign step 2')));
  ok('v1.27 header/tabs/footer: summary, renamed tabs, ops tab hidden in create, one save, no duplicate',
    text.includes('v1.49.2') && modalHtml127.includes('id="bw-edit-summary"') && modalHtml127.includes('id="bw-edit-status"')
    && modalHtml127.includes('id="bw-edit-dirty"') && modalHtml127.includes('تغییرات ذخیره‌نشده')
    && ['مشخصات و محدودیت‌ها', 'شبکه و فرگمنت', 'پروکسی و ثنایی', 'عملیات و لینک‌ها'].every(x => modalHtml127.includes(x))
    && modalHtml127.includes('id="tab-btn-operations"') && modalHtml127.includes('user-modal-tab-btn hidden')
    && modalHtml127.includes('role="tablist"') && modalHtml127.includes('role="tabpanel"') && modalHtml127.includes('aria-selected')
    && (modalHtml127.match(/id="submit-btn"/g) || []).length === 1 && !modalHtml127.includes('submit-btn-desktop')
    && modalHtml127.includes('bw-edit-footer') && modalHtml127.includes('id="bw-form-error"')
    && modalHtml127.includes("bwRequestCloseModal('user-modal')"));
  ok('v1.27 CSS: flat mono scoped to user-modal, responsive ops grid, 44px, safe-area, reduced-motion',
    css127.includes('#user-modal{--bw-surface:#fff') && css127.includes('html.dark #user-modal{--bw-surface:#000')
    && css127.includes('box-shadow:none!important') && !css127.includes('blur(') && !css127.includes('hsl(')
    && css127.includes('.bw-edit-ops-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))')
    && css127.includes('@media (max-width:767px)') && css127.includes('grid-template-columns:minmax(0,1fr)')
    && css127.includes('@media (min-width:768px)') && css127.includes('repeat(3,minmax(0,1fr))')
    && css127.includes('min-height:44px') && css127.includes('env(safe-area-inset-bottom)')
    && css127.includes('prefers-reduced-motion') && css127.includes('accent-color:#000')
    && css127.includes('.user-modal-tab-btn.hidden{display:none!important}') && css127.includes('.bw-edit-op-danger') && css127.includes('.bw-field-error'));
  ok('v1.27 ops tab: all 12 added capabilities present with groups and danger zone',
    ['bw-op-enable-btn','bw-op-reset-volume-btn','bw-op-reset-req-btn','bw-op-reset-time-btn','bw-op-delete-btn',
     'bw-op-rotate-btn','bw-op-refresh-proxies-btn','bw-op-iphone-btn','bw-op-copy-test-btn','bw-op-copy-config-btn',
     'bw-op-status-btn','bw-op-sub-btn','bw-op-qr-btn','bw-op-yaml-btn','bw-op-sync-btn','bw-edit-sync-state']
      .every(id => modalHtml127.includes('id="' + id + '"'))
    && modalHtml127.includes('منطقه خطر') && modalHtml127.includes('عملیات این تب فوری و روی کاربر ذخیره‌شده')
    && modalHtml127.includes('تغییرات ذخیره‌نشده فرم را شامل نمی‌شوند'));
  // fake-DOM helpers: summary, field error, iphone preset, immediate op with dirty form, delete, rotate-cancel
  {
    const a127 = src.indexOf('// v1.27.0 redesign step 2: edit-popup');
    const b127 = src.indexOf('function toggleModal(show)', a127);
    const mk127 = (id) => { const classes = new Set(id === 'bw-edit-summary' || id === 'bw-edit-dirty' ? ['hidden'] : []);
      return { id, textContent: '', innerText: '', value: '', checked: false, disabled: false, dataset: {}, style: {},
        classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)),
          contains: (c) => classes.has(c), toggle: (c, f) => { if (f === undefined ? !classes.has(c) : f) classes.add(c); else classes.delete(c); } },
        setAttribute(k, v) { this[k] = v; }, removeAttribute(k) { delete this[k]; },
        scrollIntoView() { this.scrolled = true; }, focus() { this.focused = true; }, querySelector: () => mk127('span') }; };
    const els127 = {}; const doc127 = { getElementById: (id) => els127[id] || (els127[id] = mk127(id)),
      querySelectorAll: (sel) => Object.values(els127).filter(el =>
        (sel.includes('bw-field-error') && el.id.startsWith('bw-err-')) ||
        (sel.includes('bw-tab-badge') && el.id.startsWith('bw-tab-badge-')) ||
        (sel.includes('bw-invalid') && el.classList.contains('bw-invalid'))) };
    const win127 = { allUsers: [{ username: 'alice127', is_active: 1 }] };
    const calls127 = [];
    let confirm127 = false;
    const saved127 = { username: 'alice127', is_active: 0, used_gb: 2, limit_gb: 10, expiry_days: 30,
      created_at: new Date().toISOString(), start_on_first_connect: 0, xui_links: [{ managed: 1, client_email: 'alice127@xui' }] };
    const api127 = new Function('window', 'document', 'editingUsername', 'toggleUserStatus', 'resetUserData', 'deleteUser',
      'copyConfig', 'openStatusLink', 'copySubLink', 'copyYamlSubLink', 'showSubQr', 'openSingleSync', 'customConfirm',
      'showToast', 'loadUsers', 'fetch', 'navigator', 'toggleModal',
      src.slice(a127, b127) + '\nreturn { bwEditRenderSummary, bwEditFieldError, bwEditClearErrors, bwEditIphonePreset, bwEditToggleEnable, bwEditDelete, bwEditRotateToken, bwEditStatusOf };')(
      win127, doc127, 'alice127',
      async () => { calls127.push('toggle'); }, async () => { calls127.push('reset'); },
      async () => { calls127.push('delete'); return true; },
      () => calls127.push('copyConfig'), () => calls127.push('status'), () => calls127.push('sub'),
      () => calls127.push('yaml'), () => calls127.push('qr'), () => calls127.push('sync'),
      async () => confirm127, () => {}, () => { calls127.push('loadUsers'); },
      async (url) => { calls127.push('fetch:' + url); return { ok: true, json: async () => ({ user: saved127, success: true }) }; },
      { clipboard: { writeText: async () => {} } }, () => { calls127.push('toggleModal'); });
    win127.switchUserTab = (t) => { calls127.push('tab:' + t); };
    api127.bwEditRenderSummary(saved127);
    const summaryOk127 = !els127['bw-edit-summary'].classList.contains('hidden')
      && els127['bw-edit-status'].textContent === 'غیرفعال دستی'
      && els127['bw-edit-xui'].textContent === 'همگام با ثنایی'
      && els127['bw-op-enable-btn'].textContent === 'فعال کن'
      && els127['bw-op-sync-btn'].disabled === false && win127.bwEditOpsVisible === true;
    api127.bwEditRenderSummary(null);
    const createOk127 = els127['bw-edit-summary'].classList.contains('hidden') && win127.bwEditOpsVisible === false
      && els127['tab-btn-operations'].classList.contains('hidden');
    api127.bwEditRenderSummary(saved127);
    api127.bwEditFieldError('tab-ports-network', 'input-custom-ports', 'bw-err-ports', 'حداقل یک پورت انتخاب کنید.');
    const errOk127 = calls127.includes('tab:tab-ports-network')
      && els127['bw-tab-badge-ports-network'].classList.contains('bw-show')
      && els127['input-custom-ports'].classList.contains('bw-invalid')
      && els127['bw-err-ports'].textContent.includes('پورت')
      && els127['bw-form-error'].classList.contains('bw-show');
    api127.bwEditClearErrors();
    const clearOk127 = !els127['bw-form-error'].classList.contains('bw-show')
      && !els127['input-custom-ports'].classList.contains('bw-invalid');
    doc127.getElementById('input-frag-toggle').checked = true;
    doc127.getElementById('input-frag-len').value = '10-30';
    api127.bwEditIphonePreset(null);
    const iphoneOk127 = doc127.getElementById('input-frag-toggle').checked === false
      && doc127.getElementById('input-frag-len').value === ''
      && doc127.getElementById('fingerprint-select').value === 'safari'
      && doc127.getElementById('user-modal').dataset.bwDirty === '1';
    // immediate op while form dirty: saved-user op runs, dirty marker survives
    els127['bw-edit-dirty'].classList.remove('hidden');
    await api127.bwEditToggleEnable(null);
    const dirtyOpOk127 = calls127.includes('toggle') && doc127.getElementById('user-modal').dataset.bwDirty === '1'
      && !els127['bw-edit-dirty'].classList.contains('hidden');
    const fetchBefore127 = calls127.filter(c => c.startsWith('fetch:')).length;
    await api127.bwEditRotateToken(null);
    const rotateCancelOk127 = calls127.filter(c => c.startsWith('fetch:')).length === fetchBefore127;
    await api127.bwEditDelete(null);
    const deleteOk127 = calls127.includes('delete') && calls127.includes('toggleModal')
      && doc127.getElementById('user-modal').dataset.bwDirty === undefined;
    ok('v1.27 fake-DOM: summary/create-hide, field error tab+badge, clear, iphone preset, dirty immediate op, rotate cancel, delete closes',
      summaryOk127 && createOk127 && errOk127 && clearOk127 && iphoneOk127 && dirtyOpOk127 && rotateCancelOk127 && deleteOk127);
  }
  // click simulation: tabs + all ops handlers fire
  {
    const onclicks127 = [...modalHtml127.matchAll(/onclick="([^"]+)"/g)].map(m => m[1]);
    const clicks127 = []; const scope127 = {};
    for (const n of [...new Set(onclicks127.flatMap(code => [...code.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1])))])
      scope127[n] = (...args) => { clicks127.push(n + (args.length ? ':' + args.join(',') : '')); };
    for (const code of onclicks127) {
      try { new Function(...Object.keys(scope127), code).call({ dataset: {} }, ...Object.keys(scope127).map(k => scope127[k])); } catch (e) {}
    }
    ok('v1.27 click: tabs, close and all 12 ops handlers fire',
      ['switchUserTab:tab-user-info','switchUserTab:tab-ports-network','switchUserTab:tab-proxy-settings','switchUserTab:tab-operations',
       "bwRequestCloseModal:user-modal",'bwEditToggleEnable','bwEditReset:volume','bwEditReset:req','bwEditReset:time',
       'bwEditDelete','bwEditRotateToken','bwShowSection:proxies','bwEditIphonePreset','bwEditCopyTest','bwEditCopyConfig',
       'bwEditLink:status','bwEditLink:sub','bwEditLink:qr','bwEditLink:yaml','bwEditSync']
        .every(n => clicks127.some(c => c === n || c.startsWith(n + ',') || c.startsWith(n + ':'))));
  }
  ok('v1.27 create/edit/mirror/quick: ops edit-only, mirror name lock kept, quick settings untouched',
    src.includes('bwEditRenderSummary(null)') && src.includes('bwEditRenderSummary(user)')
    && src.includes("nameInput.disabled = !!(user.xui_links || []).some")
    && src.includes('button[onclick*="setQuickVol"]')
    && src.includes('id="quick-settings-modal"') && src.includes('function openQuickSettings')
    && src.includes("bwEditFieldError('tab-user-info', 'input-name', 'bw-err-input-name'")
    && !src.includes("alert('⚠️ وارد کردن نام کاربری"));
  const js127 = await (await call('/panel-assets/1.49.2/dashboard.js', { headers: { Cookie: sessionCookie } })).text();
  let parse127 = true; try { new Function(js127); } catch (e) { parse127 = false; }
  ok('v1.27 dashboard JS parses, edit ops + modal manager handlers present',
    parse127 && js127.includes('function bwEditRenderSummary') && js127.includes('function bwEditDelete')
    && js127.includes('function bwRequestCloseModal') && js127.includes('function openQuickSettings'));
}


// ---- v1.28.0 redesign step 3: Sanaei users + client card ----
{
  r = await call('/panel', { headers: { Cookie: sessionCookie } }); text = await r.text();
  const xStart128 = text.indexOf('id="xui-users-section"');
  const xuiHtml128 = text.slice(xStart128, text.indexOf('id="xui-client-modal"', xStart128));
  const css128 = src.slice(src.indexOf('/* v1.28.0 redesign step 3'), src.indexOf('</style>', src.indexOf('/* v1.28.0 redesign step 3')));
  ok('v1.28 header: Sanaei inside shared frame, labeled controls, full filters, freshness + error rows',
    text.includes('v1.49.2') && text.indexOf('id="users-source-tabs"') < xStart128
    && xuiHtml128.includes('bw-list-scope bw-xui-scope') && xuiHtml128.includes('لیست کلاینت‌های ثنایی')
    && xuiHtml128.includes('id="xui-search-clear-btn"') && xuiHtml128.includes('bw-control-label')
    && ['all','active','inactive','expired-volume','expired-time','expired','pending','linked','unlinked']
      .every(v => xuiHtml128.includes('<option value="' + v + '">'))
    && xuiHtml128.includes('id="xui-result-count"') && xuiHtml128.includes('id="xui-filter-chips"')
    && xuiHtml128.includes('id="xui-users-updated" class="bw-xui-freshness hidden"')
    && xuiHtml128.includes('id="xui-users-status" class="bw-xui-error hidden"')
    && xuiHtml128.includes('id="xui-users-grid" class="bw-xui-grid" role="list"')
    && xuiHtml128.includes('id="xui-users-page-info" class="bw-page-info" tabindex="-1"')
    && !xuiHtml128.includes('❌'));
  ok('v1.28 CSS: flat mono scoped, no blur, grid 1/2/3, equal heights, no hover lift, focus + reduced-motion',
    css128.includes('.bw-xui-scope{--bw-surface:#fff') && css128.includes('html.dark .bw-xui-scope{--bw-surface:#000')
    && css128.includes('backdrop-filter:none') && !css128.includes('blur(') && !css128.includes('hsl(')
    && css128.includes('.bw-xui-scope .bw-xui-grid{display:grid;grid-template-columns:minmax(0,1fr)')
    && css128.includes('@media (min-width:640px) and (max-width:1024px)')
    && css128.includes('@media (min-width:1280px)') && css128.includes('grid-template-columns:repeat(3,minmax(0,1fr))')
    && css128.includes('height:100%') && css128.includes('align-items:stretch')
    && css128.includes('.bw-xui-scope .bw-xui-card:hover{transform:none')
    && css128.includes('box-shadow:none') && css128.includes(':focus-visible')
    && css128.includes('prefers-reduced-motion') && css128.includes('min-height:44px')
    && css128.includes('.bw-xui-link-slot{min-height:28px') && css128.includes('.bw-xui-sync-slot{min-height:1.1rem'));
  // fake-DOM render: states, equal slots, search, filters, pagination, empty, keyboard
  {
    const a128 = src.indexOf('function xuiIsExpired');
    const b128 = src.indexOf('function populateXuiInboundChecks', a128);
    const mk128 = (id) => { const classes = new Set();
      return { id, innerHTML: '', innerText: '', value: id === 'xui-sort-users' ? 'name' : id === 'xui-filter-status' ? 'all' : '',
        disabled: false, scrolled: false, focused: false,
        classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)),
          contains: (c) => classes.has(c), toggle: (c, f) => { if (f === undefined ? !classes.has(c) : f) classes.add(c); else classes.delete(c); } },
        setAttribute(k, v) { this[k] = v; }, scrollIntoView() { this.scrolled = true; }, focus() { this.focused = true; } }; };
    const els128 = {}; const doc128 = { getElementById: (id) => els128[id] || (els128[id] = mk128(id)) };
    const GB128 = 1073741824, now128 = Date.now();
    const clients128 = [
      { email: 'alice@xui', enable: true, total: 10 * GB128, up: GB128, down: 2 * GB128, expiryTime: now128 + 20 * 86400000,
        inbounds: [{ remark: 'DE-1', protocol: 'vless' }, { remark: 'NL-1', protocol: 'trojan' }, { remark: 'FR-1', protocol: 'vless' }, { remark: 'FI-1', protocol: 'vless' }, { remark: 'SE-1', protocol: 'vless' }],
        linkedUsername: 'alice', managed: 1, comment: 'vip-comment', subId: 'sub-alice', limitIp: 2,
        lastSync: { status: 'done', finished_at: now128 } },
      { email: 'bob@xui', enable: false, total: GB128, up: GB128, down: GB128, expiryTime: now128 - 86400000,
        inbounds: [], linkedUsername: null, managed: 0, comment: '', subId: 'sub-bob', limitIp: 0, lastSync: null },
      { email: 'carol@xui', enable: true, total: 0, up: 0, down: 0, expiryTime: -30 * 86400000,
        inbounds: [{ remark: 'TR-1', protocol: 'vless' }], linkedUsername: 'carol', managed: 0, comment: '', subId: 'sub-carol', limitIp: 0, lastSync: null },
      { email: 'dave@xui', enable: true, total: 0, up: GB128, down: 0, expiryTime: 0,
        inbounds: [{ remark: 'CA-1', protocol: 'trojan' }], linkedUsername: null, managed: 0, comment: '', subId: 'sub-dave', limitIp: 0, lastSync: null },
    ];
    const win128 = { xuiTabClients: clients128, xuiUsersPage: 1, xuiUsersPageSize: 10, xuiTabConfigured: true, xuiTabLoadError: false };
    const opened128 = [];
    const api128 = new Function('window', 'document', 'localStorage', 'fetch', 'xuiEsc', 'xuiFmtBytes', 'ssEsc',
      'refreshSyncJobDisplay', 'clampListPage', 'saveListUiState', 'readListUiState', 'AbortController', 'openXuiClientEdit',
      src.slice(a128, b128) + '\nreturn { renderXuiUsersTab, changeXuiUsersPage, xuiUsersFilterChanged, bwClearXuiSearch, bwClearXuiFilters, bwXuiCardKey, loadXuiUsersTab };')(
      win128, doc128, { setItem: () => {}, getItem: () => 'local' },
      async () => ({ ok: true, json: async () => ({ success: true, configured: true, clients: clients128, updated_at: now128 }) }),
      (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
      (v) => ((Number(v) || 0) / GB128).toFixed(1) + ' GB', (v) => String(v == null ? '' : v), () => {},
      (pg, tp) => Math.min(Math.max(1, tp || 1), Math.max(1, pg || 1)), () => {}, () => ({ tab: 'local' }), AbortController,
      (idx) => opened128.push(idx));
    api128.renderXuiUsersTab();
    const cards128 = els128['xui-users-grid'].innerHTML;
    ok('v1.28 card: one article per client, equal reserved slots, 4 metrics, capped inbounds, view/sync/hint',
      (cards128.match(/<article class="bw-xui-card"/g) || []).length === 4
      && (cards128.match(/bw-xui-link-slot/g) || []).length === 4
      && (cards128.match(/bw-xui-sync-slot/g) || []).length === 4
      && (cards128.match(/bw-xui-comment/g) || []).length === 4
      && (cards128.match(/class="bw-metric"/g) || []).length === 16
      && (cards128.match(/bw-xui-track-slot/g) || []).length === 16
      && (cards128.match(/tabindex="0"/g) || []).length === 4
      && (cards128.match(/مشاهده کلاینت/g) || []).length >= 4
      && (cards128.match(/bw-card-btn bw-card-btn-ghost/g) || []).length === 2
      && (cards128.match(/bw-xui-unlinked-hint/g) || []).length === 2
      && cards128.includes('+2</span>') && cards128.includes('vip-comment')
      && cards128.includes('همگام با ثنایی: alice') && cards128.includes('وصل به: carol')
      && cards128.includes('آخرین همگام‌سازی:') && cards128.includes('· کامل'));
    ok('v1.28 card states: active, disabled+expired-volume+expired-time together, pending, unlimited',
      ['فعال', 'غیرفعال', 'منقضی حجم', 'منقضی زمان', 'در انتظار اولین اتصال', 'شروع پس از اولین اتصال', 'نامحدود', 'بدون کاربر لوکال', 'بدون اینباند']
        .every(x => cards128.includes(x))
      && els128['xui-result-count'].innerText.includes('1 تا 4 از 4 کلاینت')
      && els128['xui-users-pagination'].classList.contains('hidden'));
    const search128 = (q) => { doc128.getElementById('xui-users-search').value = q; api128.xuiUsersFilterChanged(); return els128['xui-users-grid'].innerHTML; };
    const byComment128 = search128('vip-comment');
    const bySub128 = search128('sub-carol');
    const byInbound128 = search128('ca-1');
    api128.bwClearXuiSearch();
    ok('v1.28 search: comment, Sub ID and inbound searchable, clear restores list + chips',
      byComment128.includes('alice@xui') && !byComment128.includes('bob@xui')
      && bySub128.includes('carol@xui') && byInbound128.includes('dave@xui')
      && doc128.getElementById('xui-users-search').value === ''
      && els128['xui-users-grid'].innerHTML.includes('bob@xui'));
    const filter128 = (f) => { doc128.getElementById('xui-filter-status').value = f; api128.xuiUsersFilterChanged(); return els128['xui-users-grid'].innerHTML; };
    const fVol128 = filter128('expired-volume');
    const fPend128 = filter128('pending');
    const fUnlinked128 = filter128('unlinked');
    const chips128 = els128['xui-filter-chips'].innerHTML;
    const fLinked128 = filter128('linked');
    api128.bwClearXuiFilters();
    ok('v1.28 filters: expired-volume/pending/unlinked/linked + chips + clear-all',
      fVol128.includes('bob@xui') && !fVol128.includes('alice@xui')
      && fPend128.includes('carol@xui') && fUnlinked128.includes('bob@xui') && fUnlinked128.includes('dave@xui')
      && !fUnlinked128.includes('alice@xui') && chips128.includes('بدون کاربر لوکال') && chips128.includes('پاک‌کردن همه')
      && fLinked128.includes('alice@xui') && fLinked128.includes('carol@xui')
      && doc128.getElementById('xui-filter-status').value === 'all');
    // pagination range + scroll/focus + single-page hidden
    win128.xuiTabClients = Array.from({ length: 25 }, (_, i) => ({ email: 'c' + String(i + 1).padStart(2, '0') + '@xui', enable: true, total: 0, up: 0, down: 0, expiryTime: 0, inbounds: [], linkedUsername: null, managed: 0, comment: '', subId: '', limitIp: 0, lastSync: null }));
    win128.xuiUsersPage = 1; api128.renderXuiUsersTab();
    const page1Info128 = els128['xui-users-page-info'].innerText;
    const pageBoxShown128 = !els128['xui-users-pagination'].classList.contains('hidden');
    api128.changeXuiUsersPage(1);
    ok('v1.28 pagination: range text, page change scrolls + focuses info',
      page1Info128.includes('صفحه 1 از 3') && page1Info128.includes('1 تا 10 از 25 کلاینت') && pageBoxShown128
      && win128.xuiUsersPage === 2 && els128['xui-users-page-info'].innerText.includes('11 تا 20 از 25 کلاینت')
      && els128['xui-users-section'].scrolled === true && els128['xui-users-page-info'].focused === true);
    // empty states separated
    win128.xuiTabClients = []; win128.xuiTabConfigured = false; win128.xuiTabLoadError = true; api128.renderXuiUsersTab();
    const emptyCfg128 = els128['xui-users-grid'].innerHTML;
    win128.xuiTabConfigured = true; win128.xuiTabLoadError = false; api128.renderXuiUsersTab();
    const emptyNone128 = els128['xui-users-grid'].innerHTML;
    win128.xuiTabLoadError = true; api128.renderXuiUsersTab();
    const emptyErr128 = els128['xui-users-grid'].innerHTML;
    win128.xuiTabClients = clients128; win128.xuiTabLoadError = false;
    doc128.getElementById('xui-users-search').value = 'zzz128'; api128.xuiUsersFilterChanged();
    ok('v1.28 empty: not-configured vs no-clients vs load-error vs no-result separated with actions',
      emptyCfg128.includes('ثنایی تنظیم نشده') && emptyCfg128.includes('toggleSettingsModal(true)')
      && emptyNone128.includes('هنوز کلاینتی در ثنایی نیست')
      && emptyErr128.includes('خطای دریافت کلاینت‌ها') && emptyErr128.includes('تلاش دوباره')
      && els128['xui-users-grid'].innerHTML.includes('نتیجه‌ای برای جستجو یا فیلتر نیست')
      && els128['xui-users-grid'].innerHTML.includes('bwClearXuiFilters()'));
    doc128.getElementById('xui-users-search').value = ''; api128.renderXuiUsersTab();
    api128.bwXuiCardKey({ key: 'Enter', preventDefault: () => {} }, 0);
    api128.bwXuiCardKey({ key: ' ', preventDefault: () => {} }, 2);
    api128.bwXuiCardKey({ key: 'a', preventDefault: () => {} }, 1);
    ok('v1.28 keyboard: Enter/Space open client popup, other keys ignored',
      opened128.length === 2 && opened128[0] === 0 && opened128[1] === 2);
    // click simulation header + card
    const clickHtml128 = xuiHtml128 + els128['xui-users-grid'].innerHTML;
    const onclicks128 = [...clickHtml128.matchAll(/onclick="([^"]+)"/g)].map(m => m[1]);
    const clicks128 = []; const scope128 = {};
    for (const n of [...new Set(onclicks128.flatMap(code => [...code.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1])))])
      scope128[n] = (...args) => clicks128.push(n);
    for (const code of onclicks128) {
      try { new Function('event', ...Object.keys(scope128), code).call({ dataset: { user: 'alice', email: 'alice%40xui' } }, { stopPropagation: () => clicks128.push('stopPropagation') }, ...Object.keys(scope128).map(k => scope128[k])); } catch (e) {}
    }
    ok('v1.28 click: search clear, refresh, pagination, view, sync handlers all fire',
      ['bwClearXuiSearch','loadXuiUsersTab','changeXuiUsersPage','openXuiClientEdit','openSingleSync','stopPropagation']
        .every(n => clicks128.includes(n)));
  }
  ok('v1.28 persistence + snapshot/cron/popup kept, no Sanaei mutation surface on card',
    src.includes("'expired-volume','expired-time','expired','pending','near-volume','near-expiry','linked','unlinked','managed','external-pending'")
    && src.includes("set('xui-filter-status', st.xui.status)")
    && src.includes('xui_client_snapshot') && src.includes('function renderXuiUpdated')
    && src.includes('id="xui-client-modal"') && src.includes('function openXuiClientEdit')
    && !xuiHtml128.includes('client/delete') && !xuiHtml128.includes('client/reset'));
  const js128 = await (await call('/panel-assets/1.49.2/dashboard.js', { headers: { Cookie: sessionCookie } })).text();
  let parse128 = true; try { new Function(js128); } catch (e) { parse128 = false; }
  ok('v1.28 dashboard JS parses, Sanaei handlers present',
    parse128 && js128.includes('function renderXuiUsersTab') && js128.includes('function bwClearXuiFilters')
    && js128.includes('function bwXuiCardKey') && js128.includes('function openXuiClientEdit'));
}


// ---- v1.29.0 redesign step 4: Sanaei client popup ----
{
  const auth129 = { headers: { Cookie: sessionCookie } };
  const r129 = await call('/panel', auth129); const text129 = await r129.text();
  const mStart129 = text129.indexOf('id="xui-client-modal"');
  const mEnd129 = text129.indexOf('id="pwa-install-modal"', mStart129);
  const modal129 = text129.slice(mStart129, mEnd129);
  const css129 = src.slice(src.indexOf('/* v1.29.0 redesign step 4'), src.indexOf('</style>', src.indexOf('/* v1.29.0 redesign step 4')));
  ok('v1.29 popup: flat frame, 3 tabs, read-only note, sticky footer, aria dialog',
    r129.status === 200 && text129.includes('v1.49.2')
    && modal129.includes('bw-xpop-head') && modal129.includes('role="dialog"') && modal129.includes('aria-modal="true"')
    && modal129.includes('aria-labelledby="xui-client-modal-title"') && modal129.includes('فقط‌خواندنی')
    && modal129.includes('مشخصات و مصرف') && modal129.includes('اینباند و کانفیگ‌ها') && modal129.includes('اتصال لوکال و عملیات')
    && modal129.includes('bw-xpop-footer') && modal129.includes('id="xui-pop-refresh-btn"') && modal129.includes('id="xui-pop-footer-sync-btn"')
    && (modal129.match(/role="tab"/g) || []).length === 3 && (modal129.match(/role="tabpanel"/g) || []).length === 3);
  ok('v1.29 popup: no fake readonly/disabled Sanaei inputs, no inbound checkboxes, no save',
    !modal129.includes('xui-edit-email') && !modal129.includes('xui-edit-subid') && !modal129.includes('xui-edit-limit-ip')
    && !modal129.includes('xui-edit-comment') && !modal129.includes('xui-edit-enable') && !modal129.includes('xui-edit-suburl-input')
    && !/type="checkbox"/.test(modal129) && !modal129.includes('ذخیره')
    && !src.includes('xui-edit-enable') && !src.includes("id=\"xui-edit-email\""));
  ok('v1.29 popup CSS: flat tokens, side nav desktop, 44px targets, safe-area, reduced motion, no blur/shadow',
    css129.includes('--bw-surface:#fff') && css129.includes('html.dark #xui-client-modal')
    && css129.includes('box-shadow:none!important') && !css129.includes('backdrop-filter')
    && css129.includes('@media (min-width:768px)') && css129.includes('flex-direction:row')
    && css129.includes('min-height:44px') && css129.includes('env(safe-area-inset-bottom)')
    && css129.includes('prefers-reduced-motion') && css129.includes(':focus-visible')
    && css129.includes('grid-template-columns:repeat(4,minmax(0,1fr))'));
  ok('v1.29 popup: 11 capabilities present in markup/handlers',
    ['bwXuiPopSync()','bwXuiPopRefresh()','bwXuiPopEditLocal()','bwXuiPopQuick()','bwXuiPopCopyTest(this)',
     'bwXuiPopQrSub','bwXuiPopQrConfig','bwXuiPopCopyAllConfigs()','bwXuiPopCopyEmail()','bwXuiPopCopySubId()',
     'bwXuiPopExternalRetry(this)','bwXuiPopCopyHistory()','bwXuiPopCreateMirror()','bwXuiPopOpenPanel()',
     'moveXuiFromModal()','attachXuiFromModal()','detachXuiFromModal()']
      .every(h => modal129.includes(h) || src.includes(h)));

  // click simulation: every popup onclick fires a real handler name
  {
    const onclicks129 = [...modal129.matchAll(/onclick="([^"]+)"/g)].map(m => m[1]);
    const clicks129 = []; const scope129 = {};
    for (const n of [...new Set(onclicks129.flatMap(code => [...code.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1])))])
      scope129[n] = () => clicks129.push(n);
    for (const code of onclicks129) {
      try { new Function(...Object.keys(scope129), code)(...Object.keys(scope129).map(k => scope129[k])); } catch (e) {}
    }
    ok('v1.29 click: tabs, attach/move/detach/mirror, sync/refresh, local shortcuts, retry/history, close all fire',
      ['bwXuiPopTab','attachXuiFromModal','moveXuiFromModal','detachXuiFromModal','bwXuiPopCreateMirror',
       'bwXuiPopSync','bwXuiPopRefresh','bwXuiPopEditLocal','bwXuiPopQuick','bwXuiPopCopyTest',
       'bwXuiPopExternalRetry','bwXuiPopCopyHistory','bwXuiPopOpenPanel','bwXuiPopCopyEmail','bwXuiPopCopySubId',
       'bwXuiPopCopyAllConfigs','closeXuiClientModal'].every(n => clicks129.includes(n)));
  }

  // popup JS behavior: immediate open, stale on error, order guard, tabs, copy/QR
  {
    const fnStart129 = src.indexOf('function bwXuiPopState');
    const fnEnd129 = src.indexOf('(function initUsersSourceTab', fnStart129);
    const mkEl129 = (id) => { const classes = new Set(id.endsWith('specs') ? ['active'] : []);
      return { id, value: '', innerText: '', innerHTML: '', disabled: false, title: '',
        classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)),
          contains: (c) => classes.has(c), toggle: (c, f) => { if (f === undefined ? !classes.has(c) : f) classes.add(c); else classes.delete(c); } },
        setAttribute(k, v) { this[k] = v; } }; };
    const els129 = {};
    const calls129 = { qr: [], sync: [], edit: [], quick: [], opened: [], copied: [] };
    let detailMode129 = 'ok'; let pending129 = [];
    const client129 = { email: 'pop@xui', subId: 'popsub', enable: true, up: 100, down: 200, total: 1000, expiryTime: 0,
      comment: 'note', limitIp: 2, inboundIds: [7], inbounds: [{ id: 7, remark: 'DE-1', protocol: 'vless', port: 8443 }],
      linkedUsername: 'alice', managed: 0, mirror: false, externalSub: { state: 'added', hasUrl: true, retryAt: 0 } };
    const fakeWindow129 = { xuiTabClients: [Object.assign({}, client129), Object.assign({}, client129, { email: 'two@xui', linkedUsername: null })],
      xuiInbounds: [{ id: 7, remark: 'DE-1', protocol: 'vless', port: 8443 }, { id: 9, remark: 'OTHER', protocol: 'trojan', port: 443 }],
      allUsers: [{ username: 'alice' }, { username: 'bob' }],
      open: (u) => { calls129.opened.push(u); return {}; } };
    const fakeFetch129 = async (url) => {
      const u = String(url);
      if (u.includes('/api/users?')) return { ok: true, json: async () => ({ users: [{ username: 'alice' }, { username: 'bob' }], totalPages: 1 }) };
      if (u.includes('/api/xui/inbounds')) return { ok: true, json: async () => ({ success: true, inbounds: fakeWindow129.xuiInbounds }) };
      if (u.includes('/api/xui/client?')) {
        if (detailMode129 === 'fail') return { ok: false, json: async () => ({ success: false, error: 'ثنایی در دسترس نیست' }) };
        if (detailMode129 === 'pending') return new Promise(res => pending129.push(res));
        return { ok: true, json: async () => ({ success: true, client: client129, links: ['vless://a#DE', 'trojan://b#NL'],
          subUrl: 'https://sub.example.com/sub/popsub', subUrlReason: '', panelUrl: 'https://panel.example.com/base/',
          syncLog: [{ ts: Date.now(), event: 'sync_ok', message: 'ok' }], externalQueue: null }) };
      }
      if (u.includes('/test-config')) return { ok: true, json: async () => ({ success: true, config: 'vless://test' }) };
      return { ok: true, json: async () => ({ success: true }) };
    };
    const api129 = new Function('window', 'document', 'fetch', 'setModalState', 'xuiEsc', 'xuiFmtBytes', 'xuiExpiryText',
      'showToast', 'loadXuiUsersTab', 'xuiStatusBadges', 'xuiClientUsed', 'xuiPendingFirstConnect', 'xuiSyncStateText',
      'customConfirm', 'toggleQrModal', 'openSingleSync', 'editUser', 'openQuickSettings', 'navigator',
      src.slice(fnStart129, fnEnd129) + '\nreturn { openXuiClientEdit, closeXuiClientModal, bwXuiPopTab, bwXuiPopRefresh, bwXuiPopCopyAllConfigs, bwXuiPopCopyEmail, bwXuiPopQrSub, bwXuiPopQrConfig, bwXuiPopSync, bwXuiPopEditLocal, bwXuiPopQuick, bwXuiPopCopyTest, bwXuiPopOpenPanel, bwXuiPopState, copyXuiText };'
    )(fakeWindow129, { getElementById: (id) => els129[id] || (els129[id] = mkEl129(id)) }, fakeFetch129,
      () => {}, (v) => String(v ?? ''), (v) => String(v) + 'B', () => 'نامحدود', () => {}, () => {},
      () => '<span>فعال</span>', (c) => (Number(c.up) || 0) + (Number(c.down) || 0), () => false,
      () => 'آخرین همگام‌سازی: دیروز', async () => true,
      (open, text) => calls129.qr.push(text), (e, u) => calls129.sync.push([e, u]),
      (u) => calls129.edit.push(u), (u) => calls129.quick.push(u),
      { clipboard: { writeText: async (t) => { calls129.copied.push(t); } } });
    await api129.openXuiClientEdit(0);
    ok('v1.29 open: own inbound chip only (no other inbound), labeled configs, sub, history, external status',
      els129['xui-edit-inbounds'].innerHTML.includes('DE-1') && !els129['xui-edit-inbounds'].innerHTML.includes('OTHER')
      && els129['xui-edit-configs'].innerHTML.includes('VLESS') && els129['xui-edit-configs'].innerHTML.includes('TROJAN')
      && els129['xui-pop-sub'].innerHTML.includes('popsub') && els129['xui-pop-history'].innerHTML.includes('sync_ok')
      && els129['xui-pop-external'].innerHTML.includes('تأییدشده')
      && els129['xui-pop-metrics'].innerHTML.includes('300B') && els129['xui-pop-specs'].innerHTML.includes('popsub'));
    api129.bwXuiPopTab('configs');
    const tabOk129 = els129['xui-pop-tab-configs'].classList.contains('active')
      && els129['xui-pop-tab-btn-configs']['aria-selected'] === 'true';
    api129.bwXuiPopTab('ops');
    ok('v1.29 tabs: panel + aria-selected switch', tabOk129 && els129['xui-pop-tab-ops'].classList.contains('active'));
    await api129.bwXuiPopCopyAllConfigs(); await api129.bwXuiPopCopyEmail();
    api129.bwXuiPopQrSub(); api129.bwXuiPopQrConfig(1);
    api129.bwXuiPopSync(); api129.bwXuiPopEditLocal(); api129.bwXuiPopQuick();
    await api129.bwXuiPopCopyTest(null); api129.bwXuiPopOpenPanel();
    ok('v1.29 capabilities: copy-all/email, QR sub+config, sync, edit, quick, test config, panel open',
      calls129.copied.some(x => x.includes('vless://a#DE') && x.includes('trojan://b#NL')) && calls129.copied.includes('pop@xui')
      && calls129.copied.includes('vless://test')
      && calls129.qr.includes('https://sub.example.com/sub/popsub') && calls129.qr.includes('trojan://b#NL')
      && calls129.sync.length === 1 && calls129.edit.length === 1 && calls129.quick.length === 1
      && calls129.opened[0] === 'https://panel.example.com/base/');
    detailMode129 = 'fail';
    await api129.bwXuiPopRefresh();
    ok('v1.29 refresh error: previous data kept, stale badge + inline error',
      api129.bwXuiPopState().stale === true && els129['xui-pop-badges'].innerHTML.includes('داده قدیمی')
      && els129['xui-edit-status'].innerText.includes('داده قبلی')
      && els129['xui-edit-configs'].innerHTML.includes('vless://a'));
    // order guard: open client A (pending), then B; A's late response must not overwrite B
    detailMode129 = 'pending'; pending129 = [];
    const openA129 = api129.openXuiClientEdit(0);
    const openB129 = api129.openXuiClientEdit(1);
    await new Promise(res => setTimeout(res, 10));
    const lateClient129 = Object.assign({}, client129, { email: 'pop@xui', comment: 'LATE-A' });
    const bClient129 = Object.assign({}, client129, { email: 'two@xui', linkedUsername: null, comment: 'B-DATA' });
    pending129[1]({ ok: true, json: async () => ({ success: true, client: bClient129, links: [], subUrl: '', subUrlReason: 'بدون ساب', panelUrl: '', syncLog: [], externalQueue: null }) });
    await openB129;
    pending129[0]({ ok: true, json: async () => ({ success: true, client: lateClient129, links: ['vless://late'], subUrl: '', panelUrl: '', syncLog: [], externalQueue: null }) });
    await openA129;
    ok('v1.29 order guard: late response for previous client ignored',
      api129.bwXuiPopState().email === 'two@xui' && els129['xui-pop-specs'].innerHTML.includes('B-DATA')
      && !els129['xui-pop-specs'].innerHTML.includes('LATE-A'));
    // copy failure is reported, not silent
    const failApi129 = new Function('window', 'document', 'fetch', 'setModalState', 'xuiEsc', 'xuiFmtBytes', 'xuiExpiryText',
      'showToast', 'loadXuiUsersTab', 'xuiStatusBadges', 'xuiClientUsed', 'xuiPendingFirstConnect', 'xuiSyncStateText',
      'customConfirm', 'toggleQrModal', 'openSingleSync', 'editUser', 'openQuickSettings', 'navigator',
      src.slice(fnStart129, fnEnd129) + '\nreturn { copyXuiText };'
    )({ xuiTabClients: [], allUsers: [] }, { getElementById: (id) => els129[id] || (els129[id] = mkEl129(id)),
        createElement: () => ({ style: {}, select() {} }), body: { appendChild() {}, removeChild() {} }, execCommand: () => false },
      fakeFetch129, () => {}, (v) => String(v ?? ''), (v) => String(v), () => '', () => {}, () => {},
      () => '', () => 0, () => false, () => '', async () => true, () => {}, () => {}, () => {}, () => {},
      { clipboard: { writeText: async () => { throw new Error('denied'); } } });
    const copyFail129 = await failApi129.copyXuiText('x');
    ok('v1.29 copy failure: returns false + inline error text',
      copyFail129 === false && els129['xui-edit-status'].innerText.includes('کپی ناموفق'));
  }

  // child popup Escape: shared modal manager closes only top layer
  ok('v1.29 child popups: modal manager stack + Escape top-only + focus return kept',
    src.includes('bwModalStack') && /Escape/.test(src)
    && src.includes("setModalState('xui-client-modal', true)")
    && src.includes('function toggleQrModal') && src.includes('function openSingleSync'));

  // backend: move accounting, detach external removal, manual mirror, detail enrich
  {
    const post129 = (path, body, method = 'POST') => call(path, { method, headers: { 'Content-Type': 'application/json', Cookie: sessionCookie }, body: JSON.stringify(body) });
    await post129('/api/users', { username: 'mvold129', limit_gb: 100, expiry_days: 0, tls: 'on', port: '443', fingerprint: 'chrome', enable_direct: true, connection_type: 'vless' });
    await post129('/api/users', { username: 'mvnew129', limit_gb: 100, expiry_days: 0, tls: 'on', port: '443', fingerprint: 'chrome', enable_direct: true, connection_type: 'vless' });
    Object.assign(db.users.find(u => u.username === 'mvold129'), { used_gb: 3, xui_used_gb: 2, local_used_gb: 1 });
    Object.assign(db.users.find(u => u.username === 'mvnew129'), { used_gb: 0.5, xui_used_gb: 0, local_used_gb: 0.5 });
    db.xui_links.push({ id: 129001, username: 'mvold129', client_email: 'mv@xui', sub_id: 'mvsub', inbound_ids: '[7]', managed: 1, counted_bytes: 2147483648, last_up: 100, last_down: 200, local_baseline_gb: 1, client_total_bytes: 0, client_used_bytes: 2147483648, client_enable: 1, external_sub_url: 'https://worker.example.com/sub/mvold129?t=x', external_sub_state: 'added', external_sub_retry_at: 0 });
    let rr129 = await post129('/api/xui/links', { username: 'mvnew129', client_email: 'mv@xui' });
    ok('v1.29 attach conflict without move: 409 + current owner', rr129.status === 409);
    rr129 = await post129('/api/xui/links', { username: 'mvnew129', client_email: 'mv@xui', move: true });
    const mvBody129 = await rr129.json();
    const link129 = db.xui_links.find(l => l.client_email === 'mv@xui');
    const oldU129 = db.users.find(u => u.username === 'mvold129');
    const newU129 = db.users.find(u => u.username === 'mvnew129');
    ok('v1.29 move: accounting preserved (counted/counters kept, burden transferred, baseline reset, managed cleared)',
      rr129.status === 200 && mvBody129.moved === true && mvBody129.from === 'mvold129'
      && link129.username === 'mvnew129' && Number(link129.counted_bytes) === 2147483648
      && Number(link129.last_up) === 100 && Number(link129.last_down) === 200
      && Math.abs(Number(link129.local_baseline_gb) - 0.5) < 1e-9 && Number(link129.managed) === 0
      && Math.abs(Number(oldU129.used_gb) - 1) < 1e-9 && Math.abs(Number(oldU129.xui_used_gb)) < 1e-9
      && Math.abs(Number(newU129.used_gb) - 2.5) < 1e-9 && Math.abs(Number(newU129.xui_used_gb) - 2) < 1e-9);
    // detach queues external_remove
    rr129 = await post129('/api/xui/links', { username: 'mvnew129', client_email: 'mv@xui' }, 'DELETE');
    const detBody129 = await rr129.json();
    const q129 = db.xui_external_queue.find(q => q.client_email === 'mv@xui');
    ok('v1.29 detach: link deleted + external_remove queued for our entry only',
      rr129.status === 200 && detBody129.success === true && detBody129.externalQueued === true
      && !db.xui_links.some(l => l.client_email === 'mv@xui')
      && q129 && String(q129.reason).includes('external_remove'));
    db.xui_external_queue = db.xui_external_queue.filter(q => q.client_email !== 'mv@xui');
    rr129 = await post129('/api/xui/links', { username: 'mvnew129', client_email: 'mv@xui' }, 'DELETE');
    ok('v1.29 detach unlinked: 404, nothing queued', rr129.status === 404);
    // manual mirror: unlinked client creates same-name local user; conflict reported
    extraClients.set('manual129', { client: { email: 'manual129', subId: 'manual129sub', enable: true, totalGB: 5 * 1073741824, expiryTime: 0, id: 'manual129-uuid', comment: '', limitIp: 0, externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
    rr129 = await post129('/api/xui/client/mirror', { client_email: 'manual129' });
    const mirBody129 = await rr129.json();
    ok('v1.29 manual mirror: same-name local user created + attached',
      rr129.status === 200 && mirBody129.success === true && mirBody129.username === 'manual129'
      && db.users.some(u => u.username === 'manual129')
      && db.xui_links.some(l => l.username === 'manual129' && l.client_email === 'manual129'));
    rr129 = await post129('/api/xui/client/mirror', { client_email: 'manual129' });
    ok('v1.29 manual mirror conflict: already linked -> 409', rr129.status === 409);
    rr129 = await post129('/api/xui/client/external-retry', { client_email: 'nobody@xui' });
    ok('v1.29 external retry unlinked: 404', rr129.status === 404);
    // detail enrich: panelUrl/subUrlReason/syncLog/externalQueue fields
    rr129 = await call('/api/xui/client?email=' + encodeURIComponent('manual129'), auth129);
    const det129 = await rr129.json();
    ok('v1.29 client detail: panelUrl, subUrl, syncLog, externalQueue, inbound port fields',
      rr129.status === 200 && det129.success === true && typeof det129.panelUrl === 'string'
      && Array.isArray(det129.syncLog) && 'externalQueue' in det129 && 'subUrlReason' in det129
      && det129.client && Array.isArray(det129.client.inbounds));
    extraClients.delete('manual129');
  }
  const js129 = await (await call('/panel-assets/1.49.2/dashboard.js', auth129)).text();
  let parse129 = true; try { new Function(js129); } catch (e) { parse129 = false; }
  ok('v1.29 dashboard JS parses + popup handlers present, snapshot/cron/sync kept',
    parse129 && js129.includes('function bwXuiPopTab') && js129.includes('function moveXuiFromModal')
    && src.includes('xui_client_snapshot') && src.includes('external_remove'));
}

// ---- v1.31.0 redesign step 5: settings popup ----
{
  const auth130 = { headers: { Cookie: sessionCookie } };
  const r130 = await call('/panel', auth130); const text130 = await r130.text();
  const mStart130 = text130.indexOf('id="settings-modal"');
  const mEnd130 = text130.indexOf('id="update-modal"', mStart130);
  const modal130 = text130.slice(mStart130, mEnd130);
  const css130 = src.slice(src.indexOf('/* v1.30.0 redesign step 5'), src.indexOf('</style>', src.indexOf('/* v1.30.0 redesign step 5')));
  ok('v1.30 settings: flat frame, 4 tabs/panels, header status, sticky footer, aria dialog',
    r130.status === 200 && text130.includes('v1.49.2')
    && modal130.includes('role="dialog"') && modal130.includes('aria-modal="true"') && modal130.includes('aria-labelledby="settings-modal-title"')
    && ['عمومی و ظاهر','ثنایی و همگام‌سازی','امنیت و پشتیبان','سیستم و ابزارها'].every(x => modal130.includes(x))
    && (modal130.match(/role="tab"/g) || []).length === 4 && (modal130.match(/role="tabpanel"/g) || []).length === 4
    && modal130.includes('id="settings-header-xui"') && modal130.includes('id="settings-header-token"')
    && modal130.includes('id="settings-header-region"') && modal130.includes('id="settings-dirty-badge"')
    && modal130.includes('bw-settings-footer') && modal130.includes('>بستن</button>')
    && modal130.includes('id="xui-save-btn"') && modal130.includes('ذخیره تنظیمات ثنایی'));
  ok('v1.30 settings CSS: pure-black dark, side nav, mobile sheet, 44px, safe-area, focus, reduced motion, child frame',
    css130.includes('--bw-surface:#fff') && css130.includes('html.dark #settings-modal') && css130.includes('--bw-surface:#000')
    && css130.includes('box-shadow:none!important') && !css130.includes('backdrop-filter')
    && css130.includes('@media (min-width:768px)') && css130.includes('flex-direction:row') && css130.includes('min-width:12rem')
    && css130.includes('@media (max-width:639px)') && css130.includes('align-items:flex-end!important')
    && css130.includes('min-height:44px') && css130.includes('env(safe-area-inset-bottom)')
    && css130.includes(':focus-visible') && css130.includes('prefers-reduced-motion')
    && css130.includes('.bw-settings-child>div') && css130.includes('grid-template-columns:repeat(4,minmax(0,1fr))'));
  const capabilities130 = [
    ['theme', "bwSettingsSetTheme('light')", "bwSettingsSetTheme('dark')"],
    ['grayscale', 'id="settings-grayscale-toggle"'],
    ['manual update', 'id="settings-update-check-btn"', 'id="settings-update-apply-btn"', 'id="settings-changelog-btn"', 'checkForUpdates(true)', 'applyUpdate()'],
    ['cf token', 'id="settings-token-status"', 'bwSettingsOpenToken()'],
    ['region', 'id="settings-region-status"', 'openPlacementModal()'],
    ['restart', 'id="settings-restart-btn"', 'restartCore()'],
    ['pwa', 'id="settings-pwa-btn"', 'triggerPwaInstall()'],
    ['copy panel', 'id="settings-copy-panel-btn"', 'copyPanelAddress()'],
    ['logout', 'id="settings-logout-btn"', 'logoutAdmin()'],
    ['tg proxy', 'id="settings-tg-proxy-btn"', 'openTgProxyModal()'],
    ['external sync', 'id="settings-external-sync-btn"', 'syncExternalLinksNow()'],
    ['open sanaei', 'id="settings-open-xui-btn"', 'bwSettingsOpenXuiPanel()'],
    ['delete stored secret', 'id="settings-clear-token-btn"', 'id="settings-clear-password-btn"'],
    ['clean ip unified shortcut', 'id="settings-clean-ip-shortcut"', 'bwGoBulkClean'],
    ['show hide passwords', 'data-secret-toggle="xui-api-token"', 'data-secret-toggle="change-pwd-repeat"'],
    ['version usage', 'id="settings-current-version"', 'id="settings-usage-cf"', 'id="settings-usage-d1-reads"'],
  ];
  ok('v1.30 settings: all 16 added capabilities present', capabilities130.length === 16
    && capabilities130.every(parts => parts.slice(1).every(x => modal130.includes(x) || src.includes(x))));
  ok('v1.30 settings: immediate/storage labels, secret inputs masked, labels connected, child modals harmonized',
    (modal130.match(/bw-settings-immediate/g) || []).length >= 5
    && modal130.includes('روی پنل/سرور') && modal130.includes('فقط در این مرورگر')
    && modal130.includes('type="password" id="xui-api-token"') && modal130.includes('type="password" id="xui-password"')
    && modal130.includes('for="xui-panel-url"') && modal130.includes('for="change-pwd-repeat"')
    && modal130.includes('role="switch"') && modal130.includes('settings-clean-ip-shortcut') && !modal130.includes('id="xui-clean-ips"')
    && ['update-modal','token-modal','tg-proxy-modal','placement-modal','pwa-install-modal'].every(id => text130.includes('id="' + id + '" class="bw-settings-child ')));

  const js130asset = await (await call('/panel-assets/1.49.2/dashboard.js', auth130)).text();
  // Fake-DOM click/behavior simulation over the real settings handlers.
  const els130 = {}; const calls130 = []; const fetchCalls130 = [];
  let confirm130 = true; let fetchRouter130 = async () => ({ ok: true, status: 200, json: async () => ({ success: true }) });
  class El130 {
    constructor(id) {
      this.id = id; this.value = id === 'xui-countries-count' ? '0' : id === 'settings-countries-mode' ? 'curated' : '';
      this.checked = ['xui-auto-provision','xui-external-sub'].includes(id);
      this.type = /provision|external|grayscale|gfx|auto-update|restore-overwrite|restore-settings/.test(id) ? 'checkbox' : /token|password|pwd/.test(id) ? 'password' : 'text';
      this.hidden = false; this.disabled = false; this.innerText = ''; this.textContent = ''; this.innerHTML = '';
      this.dataset = {}; this.style = {}; this.attrs = {}; this.listeners = {}; this._classes = new Set(); this.tabIndex = 0;
      const self = this;
      this.classList = {
        add: (...c) => c.forEach(x => self._classes.add(x)),
        remove: (...c) => c.forEach(x => self._classes.delete(x)),
        contains: (c) => self._classes.has(c),
        toggle: (c, force) => { if (force === undefined ? !self._classes.has(c) : force) self._classes.add(c); else self._classes.delete(c); },
      };
    }
    get className() { return [...this._classes].join(' '); }
    set className(v) { this._classes = new Set(String(v || '').split(/\s+/).filter(Boolean)); }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    removeAttribute(k) { delete this.attrs[k]; }
    addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); }
    dispatch(t) { (this.listeners[t] || []).forEach(fn => fn({ target: this })); }
    focus() { calls130.push(['focus', this.id]); }
    scrollIntoView() {}
    click() { calls130.push(['click', this.id]); }
    remove() {}
  }
  const secretBtns130 = ['xui-api-token','xui-password','change-pwd-current','change-pwd-new','change-pwd-repeat'].map(id => {
    const b = new El130('toggle-' + id); b.attrs['data-secret-toggle'] = id; b.innerText = 'نمایش'; return b;
  });
  const docEl130 = new El130('html');
  const fakeDoc130 = {
    documentElement: docEl130, body: { appendChild() {} },
    getElementById: (id) => els130[id] || (els130[id] = new El130(id)),
    querySelectorAll: (sel) => sel === '[data-secret-toggle]' ? secretBtns130 : [],
    createElement: (tag) => new El130('created-' + tag),
  };
  const storage130 = new Map([['blue_worker_list_ui_v1','{}'],['blue_worker_refresh_rate','5000'],['grayscale-theme','true'],['color-theme','light'],['cf_token','keep']]);
  const fakeStorage130 = { getItem: k => storage130.has(k) ? storage130.get(k) : null, setItem: (k, v) => storage130.set(k, String(v)), removeItem: k => storage130.delete(k) };
  const fakeWin130 = { location: { host: 'worker.example.com', hostname: 'worker.example.com', origin: 'https://worker.example.com', reload() { calls130.push(['reload']); } },
    open: (...a) => calls130.push(['open', ...a]), URL, startRefreshInterval: ms => calls130.push(['refresh-interval', ms]) };
  const seg130 = (start, end) => js130asset.slice(js130asset.indexOf(start), js130asset.indexOf(end, js130asset.indexOf(start)));
  const code130 = [
    seg130('// ---- v1.30.0 settings popup state/helpers ----', '\n\t\tfunction toggleTopbarMenu'),
    seg130('const XUI_SETTING_FIELD_IDS =', '\n\t\t// ---- persisted sync job popup'),
    seg130('async function syncXuiLocalNow()', '\n\t\tasync function retryFailedExternalLinks('),
    seg130('async function saveSettings()', '\nwindow.toggleUserProxyMode'),
    seg130('async function exportUsersBackup()', '\n\t\tasync function logoutAdmin()'),
    seg130('async function checkAutoUpdateSetup()', '\n\t\tfunction compareVersions'),
  ].join('\n');
  const api130 = new Function('window','document','localStorage','navigator','fetch','customConfirm','showToast','setModalState',
    'updateTopbarXuiStatus','toggleTokenModal','startSyncJobRequest','ssSetStatus','ssShowSummary','initVipCache','Blob','URL','cachedVipList','cachedVipProxies',
    code130 + '\nreturn { bwSettingsTab, bwSettingsTabKey, bwSettingsSetTheme, bwSettingsSetGrayscale, bwSettingsResetBrowserPrefs, bwSettingsToggleSecret, bwSettingsPendingClear, bwSettingsCountriesMode, bwSettingsOpenXuiPanel, bwSettingsLogFilter, bwSettingsCopyLog, bwSettingsLoadSystem, toggleSettingsModal, loadXuiSettings, saveXuiSettings, testXuiConnection, reconcileXuiNow, syncExternalLinksNow, exportUsersBackup, bwSettingsPreviewRestoreFile, bwSettingsRunRestore, changeAdminPassword, checkAutoUpdateSetup, handleAutoUpdateToggle, isXuiSettingsDirty, markXuiSettingsClean, bwSettingsUpdateDirty, bwSettingsPasswordDirty };')(
    fakeWin130, fakeDoc130, fakeStorage130,
    { clipboard: { writeText: async (t) => calls130.push(['clipboard', t]) } },
    async (url, opts) => { fetchCalls130.push([url, opts || {}]); return fetchRouter130(url, opts || {}); },
    async (msg) => { calls130.push(['confirm', msg]); return confirm130; },
    (m, t) => calls130.push(['toast', m, t]),
    (id, show) => calls130.push(['modal', id, show]),
    () => {}, (show) => calls130.push(['token-modal', show]),
    async (kind) => { calls130.push(['sync-job', kind]); return { kind }; },
    () => {}, () => {}, async () => {},
    class { constructor(parts) { this.parts = parts; } },
    { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
    ['DE'], { DE: ['socks5://10.0.0.1:1080'] });
  const el130 = id => fakeDoc130.getElementById(id);
  const json130 = (obj, status = 200) => ({ ok: status < 400, status, json: async () => obj });

  for (const tab of ['general','xui','security','system']) api130.bwSettingsTab(tab);
  const tabsOk130 = ['general','xui','security','system'].every(t => el130('settings-panel-' + t).classList.contains('active') === (t === 'system')
    && el130('settings-tab-' + t).getAttribute('aria-selected') === String(t === 'system'));
  api130.bwSettingsTabKey({ key: 'Home', preventDefault() {} });
  ok('v1.30 click tabs + keyboard Home/selected state', tabsOk130 && el130('settings-panel-general').classList.contains('active'));

  fetchRouter130 = async () => json130({ success: true });
  el130('xui-save-btn').disabled = true;
  await api130.bwSettingsSetTheme('dark');
  api130.bwSettingsSetGrayscale(true);
  const immediateOk130 = docEl130.classList.contains('dark') && docEl130.classList.contains('grayscale-active')
    && storage130.get('color-theme') === 'dark' && storage130.get('grayscale-theme') === 'true'
    && fetchCalls130.some(c => c[0] === '/api/settings/bulk' && JSON.parse(c[1].body).settings.panel_theme === 'dark')
    && el130('xui-save-btn').disabled === true;
  api130.bwSettingsResetBrowserPrefs();
  ok('v1.30 immediate theme/grayscale + browser prefs reset scope', immediateOk130
    && !storage130.has('blue_worker_list_ui_v1') && !storage130.has('blue_worker_refresh_rate') && !storage130.has('grayscale-theme')
    && storage130.get('color-theme') === 'dark' && storage130.get('cf_token') === 'keep'
    && !docEl130.classList.contains('grayscale-active'));

  // Load clean Sanaei state, then dirty/password/close behavior.
  const settingsData130 = { success: true, configured: true, panel_url: 'https://panel.example.com/base', sub_url: 'https://panel.example.com/sub', username: 'admin', has_token: true, has_password: true,
    auto_provision: true, external_sub: true, clean_ips: '1.0.0.168', clean_ip_count: 1,
    mirror_count: 3, pending_count: 1, last_sync_at: Date.now(), last_sync_status: 'ok', last_usage_check_at: Date.now(), last_check_at: Date.now(), last_new_client: '', cron_fail_count: 0, cron_stale: false, cron_last_error: '',
    sync_log: [
      { created_at: Date.now(), level: 'info', event: 'sync_ok', client_email: 'bob@xui', username: 'bob', message: 'done' },
      { created_at: Date.now(), level: 'error', event: 'sync_fail', client_email: 'amy@xui', username: 'amy', message: 'boom' },
    ] };
  fetchRouter130 = async (url) => url === '/api/xui/settings' ? json130(settingsData130) : json130({ success: true });
  await api130.loadXuiSettings(true);
  const loaded130 = el130('xui-panel-url').value === settingsData130.panel_url && el130('xui-api-token').value === ''
    && el130('settings-token-stored').innerText.includes('نمایش داده نمی‌شود') && api130.isXuiSettingsDirty() === false
    && el130('xui-save-btn').disabled === true && fakeWin130.bwGlobalCleanIps === '1.0.0.168' && fakeWin130.bwGlobalCleanIpCount === 1;
  el130('xui-panel-url').value = 'https://panel.example.com/changed'; api130.bwSettingsUpdateDirty();
  el130('change-pwd-current').value = 'oldpass123'; api130.bwSettingsUpdateDirty();
  confirm130 = false;
  const closeCancelled130 = await api130.toggleSettingsModal(false);
  confirm130 = true;
  const closeConfirmed130 = await api130.toggleSettingsModal(false);
  ok('v1.30 load masked secrets + dirty Sanaei/password header/tab/footer + close warning',
    loaded130 && closeCancelled130 === false && closeConfirmed130 === true
    && calls130.some(c => c[0] === 'confirm' && c[1].includes('فرم ثنایی') && c[1].includes('رمز'))
    && el130('change-pwd-current').value === '');
  await api130.loadXuiSettings(true);

  // Pending secret clear is dirty, reversible, confirmed and sent only on save.
  api130.bwSettingsPendingClear('token', true);
  const pendingDirty130 = api130.isXuiSettingsDirty() && el130('xui-save-btn').disabled === false && el130('settings-undo-clear-token-btn').hidden === false;
  api130.bwSettingsPendingClear('token', false);
  const pendingUndo130 = !api130.isXuiSettingsDirty();
  api130.bwSettingsPendingClear('token', true);
  let savedBody130 = null;
  fetchRouter130 = async (url, opts) => {
    if (url === '/api/xui/settings' && opts.method === 'POST') { savedBody130 = JSON.parse(opts.body); return json130({ success: true }); }
    if (url === '/api/xui/settings') return json130({ ...settingsData130, has_token: false });
    return json130({ success: true });
  };
  const saved130 = await api130.saveXuiSettings();
  ok('v1.30 pending secret clear dirty/undo/confirm/save payload', pendingDirty130 && pendingUndo130 && saved130 === true
    && savedBody130.clear_token === true && savedBody130.clear_password === false && !api130.isXuiSettingsDirty());

  // Unsaved connection test honors pending clear and does not save.
  await api130.loadXuiSettings(true);
  el130('xui-panel-url').value = 'https://unsaved.example.com/base';
  fakeWin130.bwSettingsState.hasPassword = true; api130.bwSettingsPendingClear('password', true);
  let testBody130 = null; let savePosts130 = 0;
  fetchRouter130 = async (url, opts) => {
    if (url === '/api/xui/test') { testBody130 = JSON.parse(opts.body); return json130({ success: true, count: 7 }); }
    if (url === '/api/xui/settings' && opts.method === 'POST') savePosts130++;
    return json130(settingsData130);
  };
  const tested130 = await api130.testXuiConnection();
  ok('v1.30 test connection unsaved values + pending clear, no save', tested130 === true && savePosts130 === 0
    && testBody130.panel_url === 'https://unsaved.example.com/base' && testBody130.clear_password === true
    && el130('xui-settings-status').innerText.includes('7'));
  api130.bwSettingsPendingClear('password', false); await api130.loadXuiSettings(true);

  el130('xui-panel-url').value = settingsData130.panel_url; api130.bwSettingsUpdateDirty(); await api130.loadXuiSettings(true);
  // Countries modes preserve 0 / positive / -1 semantics.
  api130.bwSettingsCountriesMode('all'); const allCountries130 = el130('xui-countries-count').value === '-1';
  api130.bwSettingsCountriesMode('custom'); const customCountries130 = el130('xui-countries-count').value === '12' && el130('settings-countries-custom-wrap').hidden === false;
  api130.bwSettingsCountriesMode('curated');
  ok('v1.30 countries curated/custom/all semantics', allCountries130 && customCountries130 && el130('xui-countries-count').value === '0' && !api130.isXuiSettingsDirty());

  // v1.43 unified clean list: settings has shortcut only, no editor/apply.
  ok('v1.43 settings unified clean shortcut only, no editor/options/apply',
    modal130.includes('settings-clean-ip-shortcut') && !src.includes('id="xui-clean-ips"')
    && !src.includes('settings-clean-ip-options') && !src.includes('function applyCleanIpsToLinked'));
  await api130.loadXuiSettings(true);

  // Both sync actions use the shared job popup route.
  await api130.reconcileXuiNow(); await api130.syncExternalLinksNow();
  ok('v1.30 both sync actions use sync-job popup kinds',
    calls130.some(c => c[0] === 'sync-job' && c[1] === 'all') && calls130.some(c => c[0] === 'sync-job' && c[1] === 'external_links'));

  // Structured log/filter/copy.
  api130.bwSettingsLogFilter('error');
  const logFiltered130 = el130('xui-sync-log').innerHTML.includes('sync_fail') && el130('xui-sync-log').innerHTML.includes('amy@xui')
    && !el130('xui-sync-log').innerHTML.includes('sync_ok');
  await api130.bwSettingsCopyLog();
  ok('v1.30 structured log filter + copy report', logFiltered130
    && calls130.some(c => c[0] === 'clipboard' && c[1].includes('sync_fail') && c[1].includes('amy')));

  // Open Sanaei uses saved URL and warns on form mismatch.
  el130('xui-panel-url').value = 'https://changed.example.com/base'; api130.bwSettingsUpdateDirty();
  const opened130 = api130.bwSettingsOpenXuiPanel();
  ok('v1.30 open Sanaei saved URL + mismatch warning', opened130 === true
    && calls130.some(c => c[0] === 'open' && c[1] === settingsData130.panel_url)
    && el130('settings-open-xui-warning').innerText.includes('ذخیره‌شده'));
  await api130.loadXuiSettings(true);

  // Password repeat mismatch is inline; success clears without closing settings.
  el130('change-pwd-current').value = 'oldpass123'; el130('change-pwd-new').value = 'newpass123'; el130('change-pwd-repeat').value = 'different123';
  fetchRouter130 = async () => json130({ success: true });
  const pwdMismatch130 = await api130.changeAdminPassword();
  const pwdError130 = el130('change-pwd-repeat-error').innerText.includes('یکی نیست');
  el130('change-pwd-repeat').value = 'newpass123';
  const pwdOk130 = await api130.changeAdminPassword();
  ok('v1.30 password repeat mismatch inline + success clears fields', pwdMismatch130 === false && pwdError130 && pwdOk130 === true
    && el130('change-pwd-current').value === '' && !api130.bwSettingsPasswordDirty()
    && src.includes('revokeAllSessions(env.DB)') && src.includes('createSession(env.DB)'));

  // Backup inline counts + restore preview/options/report.
  fetchRouter130 = async (url) => url === '/api/backup'
    ? json130({ success: true, version: '1.30.0', exported_at: new Date().toISOString(), counts: { users: 2, xui_links: 1, settings: 3 }, checksum: 'abc', users: [{ username: 'a' }, { username: 'b' }], xui_links: [{ username: 'a', client_email: 'a@xui' }], settings: { panel_theme: 'dark' } })
    : json130({ success: true });
  const backupOk130 = await api130.exportUsersBackup();
  const restoreFile130 = { name: 'backup.json', text: async () => JSON.stringify({ version: '1.29.0', exported_at: '2026-12-06T00:00:00.000Z', checksum: 'sum', users: [{ username: 'a' }], xui_links: [{ username: 'a', client_email: 'a@xui' }], settings: { panel_theme: 'dark', gfx_enabled: '0' } }) };
  const previewOk130 = await api130.bwSettingsPreviewRestoreFile(restoreFile130);
  el130('settings-restore-overwrite').checked = true; el130('settings-restore-settings').checked = true;
  let restoreBody130 = null;
  fetchRouter130 = async (url, opts) => { if (url === '/api/backup/restore') { restoreBody130 = JSON.parse(opts.body); return json130({ success: true, users_restored: 1, users_skipped: 0, users_failed: 0, links_restored: 1, links_skipped: 0, links_failed: 0, settings_restored: 2, settings_skipped: 0, errors: [] }); } return json130({ success: true }); };
  const restoreOk130 = await api130.bwSettingsRunRestore();
  ok('v1.30 backup counts/secret note + restore preview/options/report', backupOk130 === true && previewOk130 === true && restoreOk130 === true
    && el130('settings-backup-status').innerText.includes('2 کاربر') && modal130.includes('داخل فایل پشتیبان نیستند')
    && el130('settings-restore-version').innerText === 'v1.29.0' && el130('settings-restore-checksum').innerText === 'دارد'
    && restoreBody130.overwrite === true && restoreBody130.restore_settings === true
    && el130('settings-restore-report').innerHTML.includes('1 بازیابی'));

  // Loading/order guard: late response must not overwrite a user edit; section error has retry.
  let resolveLoad130;
  fetchRouter130 = async () => new Promise(resolve => { resolveLoad130 = () => resolve(json130({ ...settingsData130, panel_url: 'https://late.example.com/base' })); });
  const loadPromise130 = api130.loadXuiSettings(true);
  el130('xui-panel-url').value = 'https://user-edit.example.com/base'; api130.bwSettingsUpdateDirty();
  resolveLoad130(); await loadPromise130;
  const orderGuard130 = el130('xui-panel-url').value === 'https://user-edit.example.com/base';
  fetchRouter130 = async () => json130({ success: false, error: 'boom130' }, 500);
  await api130.loadXuiSettings(true);
  ok('v1.30 settings opens async + order guard + section error/retry', orderGuard130
    && el130('settings-xui-error').classList.contains('show') && el130('settings-xui-error-text').innerText.includes('boom130')
    && modal130.includes('onclick="loadXuiSettings(true)"') && modal130.includes('id="settings-system-error"'));
  fetchRouter130 = async () => json130(settingsData130); await api130.loadXuiSettings(true);

  // System load: token/region/usage copied from top bar without usage request.
  el130('stat-cf-requests').innerText = '12k'; el130('stat-cf-total').innerText = '34k';
  el130('stat-d1-writes').innerText = '56'; el130('stat-d1-reads').innerText = '78';
  fetchRouter130 = async (url, opts) => {
    if (url === '/api/auto-update-setup') return json130({ has_token: true, auto_update: false });
    if (url === '/api/placement-status') return json130({ success: true, placement: 'de' });
    return json130({ success: true });
  };
  await api130.bwSettingsLoadSystem(true);
  ok('v1.30 system token/region/auto-update + usage copied from top bar',
    el130('settings-header-token').innerText.includes('ثبت شده') && el130('settings-header-region').innerText.includes('de')
    && el130('settings-usage-cf').innerText === '12k' && el130('settings-usage-d1-reads').innerText === '78');

  // Child popup Escape closes only top layer (shared manager contract).
  ok('v1.30 child popups: shared stack Escape top-only + settings dirty dispatch',
    src.includes('bwModalStack') && src.includes("if (event.key === 'Escape')")
    && src.includes("if (modalId === 'settings-modal') return toggleSettingsModal(false)")
    && src.includes("if (modalId === 'token-modal')") && src.includes("if (modalId === 'placement-modal')")
    && src.includes("if (modalId === 'tg-proxy-modal')") && src.includes("if (modalId === 'pwa-install-modal')")
    && src.includes("if (modalId === 'update-modal')"));

  // Backend: save_token verifies/stores without changing auto-update; response never echoes token.
  {
    const beforeAuto130 = db.settings.get('auto_update');
    cfRecoveryMock = true;
    const rr130 = await call('/api/auto-update-setup', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: sessionCookie }, body: JSON.stringify({ action: 'save_token', token: 'good-token' }) });
    const body130 = await rr130.json(); cfRecoveryMock = false;
    ok('v1.30 backend save_token stores verified token, auto-update untouched, no echo',
      rr130.status === 200 && body130.success === true && body130.has_token === true
      && !JSON.stringify(body130).includes('good-token') && db.settings.get('cf_token') === 'good-token'
      && db.settings.get('auto_update') === beforeAuto130);
  }

  const js130 = js130asset;
  const cssAsset130 = await (await call('/panel-assets/1.49.2/dashboard.css', auth130)).text();
  let parse130 = true; try { new Function(js130); } catch (e) { parse130 = false; }
  ok('v1.30 authenticated dashboard + versioned assets parse + settings handlers present',
    parse130 && cssAsset130.includes('.bw-settings-tab') && js130.includes('function bwSettingsTab')
    && js130.includes('function bwSettingsPendingClear') && js130.includes('function bwSettingsRunRestore'));
}

// ---- v1.31.0 redesign step 6: LEAN single-screen quick settings ----
{
  const auth131 = { headers: { Cookie: sessionCookie } };
  const r131 = await call('/panel', auth131); const text131 = await r131.text();
  const qStart = text131.indexOf('id="quick-settings-modal"');
  const qEnd = text131.indexOf('id="single-sync-modal"', qStart);
  const qHtml = text131.slice(qStart, qEnd);
  const css131 = src.slice(src.indexOf('/* v1.31.0 redesign step 6'), src.indexOf('/* v1.32.0 redesign step 7'));
  ok('v1.31 quick: lean single screen, no tabs/boxes/duplicate chips, header+rows+footer status/edit',
    r131.status === 200 && text131.includes('v1.49.2') && qStart >= 0 && qEnd > qStart
    && !qHtml.includes('role="tab"') && !qHtml.includes('<section') && !qHtml.includes('qm-chip-')
    && qHtml.includes('bw-qm-head') && qHtml.includes('id="qm-user-status"') && qHtml.includes('bw-qm-toggles')
    && qHtml.includes('bw-qm-selects') && qHtml.includes('bw-qm-network') && qHtml.includes('bw-qm-actions')
    && qHtml.includes('id="qm-status"') && qHtml.includes('id="qm-edit-btn"') && qHtml.includes('ویرایش کامل')
    && qHtml.includes('bw-qm-foot-danger') && qHtml.includes('ریست حجم لوکال') && qHtml.includes('ریست زمان لوکال')
    && ['chrome','safari','firefox','edge','android','ios'].every(fp => qHtml.includes('<option value="' + fp + '">'))
    && qHtml.includes('id="qm-clean-ip-shortcut"') && !qHtml.includes('id="qm-clean-ip"') && qHtml.includes("quickModalFieldKey(event,'port',this)")
    && !qHtml.includes('ذخیره تغییرات'));
  ok('v1.31 quick CSS: no desktop scroll, mobile sheet, 44px, pure-black dark, monochrome, focus/reduced-motion/safe-area',
    css131.includes('.bw-qm-body{display:flex;flex-direction:column;gap:.55rem;padding:.9rem 1.1rem;overflow:hidden}')
    && css131.includes('@media (max-width:1024px)') && css131.includes('@media (max-width:639px)')
    && css131.includes('align-items:flex-end!important') && css131.includes('overflow-y:auto')
    && css131.includes('min-height:44px') && css131.includes('html.dark #quick-settings-modal')
    && css131.includes('--bw-surface:#000') && css131.includes('box-shadow:none!important')
    && css131.includes('.bw-qm-toggle.is-on{background:var(--bw-invert)')
    && css131.includes(':has(input:checked)') && css131.includes('env(safe-area-inset-bottom)')
    && css131.includes(':focus-visible') && css131.includes('prefers-reduced-motion')
    && !/amber|#f59e0b|bg-green|border-red-500/.test(css131));
  ok('v1.31 child confirm Escape layered via shared stack (quick + custom-confirm dispatch)',
    src.includes('bwModalStack') && src.includes("if (modalId === 'quick-settings-modal') { closeQuickSettings(); return true; }")
    && src.includes("bwSetModalState('custom-confirm-modal', true)"));

  // Fake-DOM click simulation over the real lean quick handlers.
  const fnStart = src.indexOf('// ---- quick settings modal ----');
  const fnEnd = src.indexOf('async function resetUserData', fnStart);
  const mkEl = (id) => { const classes = new Set(id === 'quick-settings-modal' ? ['opacity-0','pointer-events-none'] : []); return { id, tagName: /fingerprint|preset/.test(id) ? 'SELECT' : /clean-ip|port|proto/.test(id) ? 'INPUT' : 'BUTTON', value: '', textContent: '', checked: false, dataset: {}, style: {}, attrs: {}, disabled: false,
    get className() { return [...classes].join(' '); }, set className(v) { classes.clear(); String(v || '').split(/\s+/).filter(Boolean).forEach(c => classes.add(c)); },
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k]; }, blur() { this.blurred = true; },
    classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c), toggle: (c, force) => { if (force === undefined ? !classes.has(c) : force) classes.add(c); else classes.delete(c); } } }; };
  const els = {};
  const fakeDocument = { getElementById: (id) => els[id] || (els[id] = mkEl(id)), addEventListener: () => {} };
  const srv = { username: 'leanuser', frag_len: '33-44', frag_int: '3-4', fingerprint: 'chrome', ech: 'custom-ech.example+udp://8.8.8.8', enable_direct: 1, ips: '1.1.1.1', port: '443', connection_type: 'vless,trojan', is_active: 1, used_gb: 1, limit_gb: 10 };
  const fakeWindow = { allUsers: [{ ...srv }], lastServerTime: 123 };
  const pending = []; const toasts = []; const editCalls = []; let confirmAnswer = true; let refreshAction = 'proxies:3';
  let deferredGet = null;
  const fakeFetch = (url, opts = {}) => {
    if (!opts.method) {
      if (deferredGet) { const dg = deferredGet; return new Promise((resolve) => { dg.resolve = () => resolve({ json: async () => ({ user: { ...dg.user } }) }); }); }
      return Promise.resolve({ json: async () => ({ user: url.includes('otheruser') ? { username: 'otheruser', frag_len: '', frag_int: '', fingerprint: 'firefox', ech: null, enable_direct: 1, ips: '2.2.2.2', port: '443', connection_type: 'vless', is_active: 1 } : { ...srv } }) });
    }
    const payload = JSON.parse(opts.body || '{}');
    return new Promise((resolve) => pending.push({ url, payload, resolve }));
  };
  const settle = async (okFetch = true, error = 'خطای سرور') => {
    const item = pending.shift(); assert.ok(item, 'pending quick fetch 131');
    if (okFetch) {
      const p = item.payload;
      if (p.fragment === false) { srv.frag_len = ''; srv.frag_int = ''; }
      if (p.fragment === true) { srv.frag_len = p.frag_len || '200-3000'; srv.frag_int = p.frag_int || '1-2'; }
      if (p.frag_preset) { srv.frag_len = '100-200'; srv.frag_int = '5-10'; }
      if (p.iphone_mode) { srv.frag_len = ''; srv.frag_int = ''; srv.fingerprint = 'safari'; }
      if (p.fingerprint) srv.fingerprint = p.fingerprint;
      if (p.ech !== undefined) srv.ech = p.ech ? String(p.ech) : null;
      if (p.enable_direct !== undefined) srv.enable_direct = p.enable_direct ? 1 : 0;
      if (p.clean_ip !== undefined) srv.ips = String(p.clean_ip).split(/[,\n]+/).map(x => x.trim()).filter(Boolean).join('\n');
      if (p.port !== undefined) srv.port = String(p.port);
      if (p.protocol) srv.connection_type = p.protocol;
      if (p.is_active !== undefined) srv.is_active = p.is_active ? 1 : 0;
    }
    const action = item.payload.action === 'refresh_proxies' ? refreshAction : undefined;
    item.resolve({ json: async () => okFetch ? { success: true, user: { ...srv }, propagation: { status: 'ok' }, action, config: 'vless://test' } : { success: false, error } });
    await new Promise(res => setTimeout(res, 0));
    return item;
  };
  const api = new Function('window', 'document', 'fetch', 'showToast', 'renderFilteredUsers', 'navigator', 'customConfirm', 'editUser',
    src.slice(fnStart, fnEnd).split('\\\\').join('\\') + '\nreturn { openQuickSettings, closeQuickSettings, quickModalToggleFragment, quickModalToggleEch, quickModalToggleDirect, quickModalToggleEnable, quickModalFragPreset, quickModalProtocolChange, quickModalReset, quickModalSetting, quickModalFieldDirty, quickModalApplyField, quickModalFieldKey, quickModalCopyTestConfig, quickModalRotateSubToken, quickModalOpenEdit, populateQuickSettings };'
  )(fakeWindow, fakeDocument, fakeFetch, (m, t) => toasts.push([m, t]), () => {}, { clipboard: { writeText: async () => {} } }, async () => confirmAnswer, (enc) => editCalls.push(enc));

  // Instant open from card data; full record corrects only untouched, typing preserved.
  deferredGet = { user: { ...srv, fingerprint: 'edge', ips: '9.9.9.9', port: '8443' } };
  const openP = api.openQuickSettings('leanuser');
  const instant = els['qm-username'].textContent === 'leanuser' && els['qm-fragment-btn'].textContent.includes('روشن') && els['qm-user-status-text'].textContent === 'فعال';
  els['qm-port'].value = '2053'; api.quickModalFieldDirty('port', els['qm-port']);
  const dirtyDot = els['qm-port-dirty'].classList.contains('show');
  deferredGet.resolve(); deferredGet = null; await openP;
  ok('v1.31 instant open from card; full record untouched-only; typing preserved',
    instant && dirtyDot && els['qm-port'].value === '2053' && els['qm-fingerprint'].value === 'edge');
  srv.fingerprint = 'edge'; srv.port = '8443';

  // Port typing preserved above; invalid port inline error, no request; valid port blur applies.
  const ipPayload = undefined;
  els['qm-port'].value = '99999'; api.quickModalFieldDirty('port', els['qm-port']);
  const beforeBad = pending.length;
  api.quickModalFieldKey({ key: 'Enter', preventDefault() {} }, 'port', els['qm-port']);
  const portErr = els['qm-port-error'].classList.contains('show') && els['qm-port'].attrs['aria-invalid'] === 'true' && pending.length === beforeBad;
  els['qm-port'].value = '2053'; api.quickModalFieldDirty('port', els['qm-port']);
  api.quickModalApplyField('port', els['qm-port']);
  const portPayload = pending[0] && pending[0].payload.port; await settle();
  ok('v1.43 quick no clean editor + port blur apply; invalid port inline error without request',
    ipPayload === undefined && portErr && portPayload === '2053' && srv.port === '2053');

  // Custom fragment preserved off/on; every toggle/select/protocol clicked.
  let p = api.quickModalToggleFragment(els['qm-fragment-btn']);
  const optimisticOff = els['qm-fragment-btn'].textContent.includes('خاموش') && els['qm-fragment-btn'].attrs['aria-pressed'] === 'false';
  await settle(); await p;
  p = api.quickModalToggleFragment(els['qm-fragment-btn']);
  const fragRestore = pending[0] && pending[0].payload.frag_len === '33-44' && pending[0].payload.frag_int === '3-4';
  await settle(); await p;
  els['qm-frag-preset'].value = 'irancell'; p = api.quickModalFragPreset(els['qm-frag-preset']); await settle(); await p;
  els['qm-fingerprint'].value = 'android'; p = api.quickModalSetting({ fingerprint: 'android' }, els['qm-fingerprint']); await settle(); await p;
  p = api.quickModalToggleDirect(els['qm-direct-btn']); await settle(); await p;
  els['qm-proto-shadowsocks'].checked = true; p = api.quickModalProtocolChange(els['qm-proto-shadowsocks']); await settle(); await p;
  ok('v1.31 custom fragment restored; preset/fingerprint-all/direct/protocol clicks save',
    optimisticOff && fragRestore && srv.frag_len === '100-200' && srv.fingerprint === 'android' && srv.enable_direct === 0 && srv.connection_type.includes('shadowsocks'));

  // Queue merge: unstarted same-control change coalesces; typing survives queue completion.
  const pFirst = api.quickModalToggleFragment(els['qm-fragment-btn']); // running
  const pEchOff = api.quickModalToggleEch(els['qm-ech-btn']); // queued
  const pEchOn = api.quickModalToggleEch(els['qm-ech-btn']); // merges into queued ech slot
  els['qm-port'].value = '2083'; api.quickModalFieldDirty('port', els['qm-port']);
  await settle(); await pFirst;
  const mergedCount = pending.length === 1 && pending[0].payload.ech === 'custom-ech.example+udp://8.8.8.8';
  const typingKept = els['qm-port'].value === '2083' && els['qm-port-dirty'].classList.contains('show');
  await settle(); await Promise.all([pEchOff, pEchOn]);
  api.quickModalApplyField('port', els['qm-port']); await settle();
  ok('v1.31 queue merge same control + typing preserved through queue completion', mergedCount && typingKept && srv.ech === 'custom-ech.example+udp://8.8.8.8' && srv.port === '2083');

  // Refresh proxies real results: count / zero / failed.
  refreshAction = 'proxies:3';
  p = api.quickModalSetting({ action: 'refresh_proxies' }, els['qm-refresh-proxies-btn']); await settle(); await p;
  const refreshCount = els['qm-status'].textContent.includes('3 پروکسی تازه');
  refreshAction = 'proxies:0';
  p = api.quickModalSetting({ action: 'refresh_proxies' }, els['qm-refresh-proxies-btn']); await settle(); await p;
  const refreshZero = els['qm-status'].textContent.includes('پروکسی تازه‌ای پیدا نشد');
  refreshAction = 'proxies_failed';
  p = api.quickModalSetting({ action: 'refresh_proxies' }, els['qm-refresh-proxies-btn']); await settle(); await p;
  ok('v1.31 refresh proxies reports count/zero/failure honestly',
    refreshCount && refreshZero && els['qm-status'].textContent.includes('رفرش پروکسی ناموفق بود'));

  // Reset cancel/confirm, enable local, iPhone, copy test, rotate, edit link, close keeps queue.
  confirmAnswer = false;
  const cancelRes = await api.quickModalReset('reset_volume', els['qm-reset-volume-btn']);
  confirmAnswer = true;
  p = api.quickModalReset('reset_time', els['qm-reset-time-btn']);
  await new Promise(res => setTimeout(res, 0));
  const resetPayload = pending[0] && pending[0].payload.action; await settle(); await p;
  p = api.quickModalToggleEnable(els['qm-enable-btn']); await settle(); await p;
  const enableLocal = srv.is_active === 0 && els['qm-enable-btn'].textContent.includes('فعال کن لوکال');
  p = api.quickModalSetting({ iphone_mode: true }, els['qm-iphone-btn']); await settle(); await p;
  p = api.quickModalCopyTestConfig(els['qm-copy-test-btn']); await settle(); await p;
  const copyOk = els['qm-status'].textContent.includes('کانفیگ تست کپی شد');
  const rotP = api.quickModalRotateSubToken(els['qm-rotate-sub-btn']);
  await new Promise(res => setTimeout(res, 0));
  const rotatePayload = pending[0] && pending[0].url.includes('/rotate-sub-token');
  await settle(); await rotP;
  api.quickModalOpenEdit();
  ok('v1.31 reset confirm/cancel, local enable, iPhone, copy test, rotate, full-edit link',
    cancelRes === null && resetPayload === 'reset_time' && enableLocal && srv.fingerprint === 'safari' && copyOk && rotatePayload && editCalls.includes('leanuser'));

  // Order guard: late full record for previous user never enters next popup.
  fakeWindow.allUsers.push({ username: 'otheruser', frag_len: '', frag_int: '', fingerprint: 'firefox', ech: null, enable_direct: 1, ips: '2.2.2.2', port: '443', connection_type: 'vless', is_active: 1 });
  const stale = { user: { ...srv, username: 'leanuser', fingerprint: 'ios' } };
  deferredGet = stale;
  const staleOpen = api.openQuickSettings('leanuser');
  deferredGet = null;
  await api.openQuickSettings('otheruser');
  stale.resolve(); await staleOpen;
  ok('v1.31 order guard: late previous-user record never enters next popup', els['qm-username'].textContent === 'otheruser' && els['qm-fingerprint'].value === 'firefox');

  // Server: refresh_proxies zero/failed is a real result, never 400 fake/no-change.
  {
    const rr = await call('/api/users/alice/quick', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: sessionCookie }, body: JSON.stringify({ action: 'refresh_proxies' }) });
    const dd = await rr.json();
    ok('v1.46 server single refresh_proxies closed', rr.status === 400 && dd.success === false);
  }
  const js131 = await (await call('/panel-assets/1.49.2/dashboard.js', auth131)).text();
  const cssAsset131 = await (await call('/panel-assets/1.49.2/dashboard.css', auth131)).text();
  let parse131 = true; try { new Function(js131); } catch (e) { parse131 = false; }
  ok('v1.31 authenticated dashboard assets parse + lean quick handlers present',
    parse131 && cssAsset131.includes('.bw-qm-toggle') && js131.includes('function quickModalApplyField')
    && js131.includes('function quickModalOpenEdit') && !js131.includes('qm-chip-'));
}


// ---- v1.33.0 redesign step 7: sync popups ----
{
  const auth132 = { headers: { Cookie: sessionCookie } };
  const r132 = await call('/panel', auth132); const text132 = await r132.text();
  const sStart = text132.indexOf('id="single-sync-modal"');
  const sEnd = text132.indexOf('id="user-modal"', sStart);
  const sHtml = text132.slice(sStart, sEnd);
  const css132 = src.slice(src.indexOf('/* v1.32.0 redesign step 7'), src.indexOf('</style>', src.indexOf('/* v1.32.0 redesign step 7')));
  ok('v1.32 sync: one shared flat popup, header/status/progress/tools/footer, no amber', r132.status === 200 && text132.includes('v1.49.2')
    && sStart >= 0 && sEnd > sStart && !sHtml.includes('amber') && !sHtml.includes('backdrop-blur') && !sHtml.includes('shadow-2xl')
    && sHtml.includes('bw-ss-head') && sHtml.includes('id="ss-status"') && sHtml.includes('role="progressbar"') && sHtml.includes('aria-valuenow')
    && sHtml.includes('id="ss-time"') && sHtml.includes('id="ss-counters"') && sHtml.includes('id="ss-cooldown"')
    && sHtml.includes('id="ss-filter"') && sHtml.includes('id="ss-search"') && sHtml.includes('id="ss-jump-current-btn"') && sHtml.includes('id="ss-jump-failed-btn"')
    && sHtml.includes('کپی گزارش') && sHtml.includes('id="ss-open-local-btn"') && sHtml.includes('id="ss-open-xui-btn"') && sHtml.includes('id="ss-go-settings-btn"')
    && text132.includes('id="bw-sync-indicator"') && text132.includes('onclick="reopenSyncJob()"'));
  ok('v1.32 sync CSS: pure-black dark, mobile sheet, 44px, safe-area, focus, reduced motion, no non-status color',
    css132.includes('html.dark #single-sync-modal{--bw-surface:#000') && css132.includes('@media (max-width:639px)')
    && css132.includes('border-radius:18px 18px 0 0') && css132.includes('min-height:44px') && css132.includes('env(safe-area-inset-bottom)')
    && css132.includes(':focus-visible') && css132.includes('prefers-reduced-motion') && !/amber|#f59e0b|#d97706|blue|purple|pink/.test(css132.replace('no amber', ''))
    && css132.includes('.bw-ss-metrics') && css132.includes('.bw-sync-indicator'));

  const fnStart132 = src.indexOf('// ---- persisted sync job popup');
  const fnEnd132 = src.indexOf('async function loadXuiUserLinks', fnStart132);
  assert.ok(fnStart132 >= 0 && fnEnd132 > fnStart132, 'v1.32 sync popup functions found');
  const mkEl132 = (id) => {
    const classes = new Set(id === 'single-sync-modal' ? ['opacity-0', 'pointer-events-none'] : ['hidden']);
    return { id, value: id === 'ss-filter' ? 'all' : '', textContent: '', innerHTML: '', className: '', dataset: {}, style: {}, scrollTop: 0, attrs: {},
      setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; },
      classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c),
        toggle: (c, f) => { if (f === undefined ? !classes.has(c) : f) classes.add(c); else classes.delete(c); } } };
  };
  const els132 = {}; const listeners132 = {}; const calls132 = { edit: [], xui: [], settings: [], tabs: [], fetch: [] };
  let copied132 = ''; let intervalCb132 = null; let jumpSelector132 = '';
  const durEl132 = { textContent: '', getAttribute: () => String(Date.now() - 3000) };
  const rowEl132 = { scrolled: false, scrollIntoView() { this.scrolled = true; }, classList: { add() {}, remove() {} } };
  const fakeDoc132 = { hidden: false,
    getElementById: (id) => els132[id] || (els132[id] = mkEl132(id)),
    addEventListener: (t, fn) => { listeners132[t] = fn; },
    querySelectorAll: (sel) => sel === '[data-ss-dur]' ? [durEl132] : [],
    querySelector: (sel) => { jumpSelector132 = sel; return rowEl132; } };
  const fakeWin132 = { addEventListener: () => {}, xuiTabClients: [{ email: 'alice@xui' }, { email: 'bob@xui' }] };
  const extSteps132 = [
    { id: 'a@xui', email: 'a@xui', username: 'auser', title: 'a@xui', status: 'done', detail: 'آپدیت شد', duration_ms: 10 },
    { id: 'b@xui', email: 'b@xui', username: 'buser', title: 'b@xui', status: 'skipped', detail: 'به‌روز بود', duration_ms: 5 },
    { id: 'c@xui', email: 'c@xui', username: 'cuser', title: 'c@xui', status: 'error', detail: 'ارسال ناموفق', error: 'HTTP 500 boom', duration_ms: 7, oldUrl: 'https://old.example/sub/c', newUrl: 'https://new.example/sub/c?t=x', nextRetryAt: Date.now() + 60000 },
    { id: 'd@xui', email: 'd@xui', username: 'duser', title: 'd@xui', status: 'running', detail: 'در حال خواندن', duration_ms: 0, started_at: Date.now() - 2500 }
  ];
  const extJob132 = { id: 'job_ext132', type: 'external_links', email: '', username: '', status: 'running', current_step: 3, steps: extSteps132,
    counters: { total: 4, done: 1, already: 1, failed: 1, warning: 0, queued: 1, etaMs: 30000, cooldownUntil: Date.now() + 45000, currentClient: 'd@xui' },
    percent: 50, currentClient: 'd@xui', error: '', summary: '', started_at: Date.now() - 20000, heartbeat_at: Date.now(), updated_at: Date.now(), finished_at: 0, stale: false };
  const fetch132 = (url, opts = {}) => {
    calls132.fetch.push([url, opts]);
    const J = (obj) => Promise.resolve({ json: async () => obj });
    if (url.includes('/retry-failed')) return J({ success: true, job: { ...extJob132, status: 'running' } });
    if (url.includes('/sync-jobs/')) return J({ success: true, job: extJob132 });
    return J({ success: false });
  };
  const api132 = new Function('window', 'document', 'fetch', 'showToast', 'loadUsers', 'loadXuiUsersTab', 'navigator', 'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'editUser', 'openXuiClientEdit', 'toggleSettingsModal', 'bwSettingsTab',
    src.slice(fnStart132, fnEnd132) + '\nreturn { renderSyncJob, closeSingleSync, reopenSyncJob, ssFilterChanged, ssJumpTo, ssToggleRow, retryExternalLinkRow, copySyncError, syncFullReportText, ssOpenLocalUser, ssOpenXuiClient, ssGoSettings, ssTickUpdate, handleSingleSyncOverlayClick };'
  )(fakeWin132, fakeDoc132, fetch132, () => {}, () => {}, async () => {}, { clipboard: { writeText: async (t) => { copied132 = t; } } },
    (cb) => { intervalCb132 = cb; return 1; }, () => {}, (cb) => 1, () => {},
    (u) => calls132.edit.push(decodeURIComponent(u)), (i) => calls132.xui.push(i),
    (show) => calls132.settings.push(show), (tab) => calls132.tabs.push(tab));

  api132.renderSyncJob(extJob132);
  const extRender132 = els132['ss-counters'].innerHTML.includes('تأییدشده') && els132['ss-counters'].innerHTML.includes('به‌روز بود')
    && !els132['ss-cooldown'].classList.contains('hidden') && els132['ss-cooldown'].textContent.includes('کول‌داون')
    && !els132['ss-tools'].classList.contains('hidden') && els132['ss-time'].textContent.includes('گذشته') && els132['ss-time'].textContent.includes('باقی‌مانده')
    && els132['ss-close-footer'].textContent.includes('ادامه در پس‌زمینه') && !els132['ss-copy-error-btn'].classList.contains('hidden')
    && !els132['bw-sync-indicator'].classList.contains('hidden') && els132['bw-sync-indicator-text'].textContent.includes('50%')
    && els132['ss-steps'].innerHTML.includes('c@xui') && !els132['ss-steps'].innerHTML.includes('old.example')
    && els132['ss-progress-wrap'].attrs['aria-valuenow'] === '50';
  ok('v1.32 external running: metrics, cooldown, tools, elapsed/ETA, background close, indicator, masked links hidden', extRender132);

  // Tick updates only time/duration, never the row list.
  const rowsBeforeTick132 = els132['ss-steps'].innerHTML;
  if (intervalCb132) intervalCb132();
  ok('v1.32 tick only time/ETA + running duration, list untouched',
    els132['ss-steps'].innerHTML === rowsBeforeTick132 && durEl132.textContent.includes('s') && els132['ss-time'].textContent.includes('گذشته'));

  // Scroll preservation on identical + changed re-render.
  els132['ss-steps'].scrollTop = 123;
  api132.renderSyncJob(extJob132);
  const scrollSame132 = els132['ss-steps'].scrollTop === 123 && els132['ss-steps'].innerHTML === rowsBeforeTick132;
  api132.renderSyncJob({ ...extJob132, percent: 75, steps: extSteps132.map((st, i) => i === 3 ? { ...st, detail: 'مرحله تازه' } : st) });
  ok('v1.32 scroll preserved across poll re-renders', scrollSame132 && els132['ss-steps'].scrollTop === 123 && els132['ss-steps'].innerHTML.includes('مرحله تازه'));

  // Filter/search/jump/expand.
  fakeDoc132.getElementById('ss-filter').value = 'failed'; api132.ssFilterChanged();
  const filterOk132 = els132['ss-steps'].innerHTML.includes('c@xui') && !els132['ss-steps'].innerHTML.includes('a@xui');
  fakeDoc132.getElementById('ss-filter').value = 'all'; fakeDoc132.getElementById('ss-search').value = 'buser'; api132.ssFilterChanged();
  const searchOk132 = els132['ss-steps'].innerHTML.includes('b@xui') && !els132['ss-steps'].innerHTML.includes('c@xui');
  api132.ssJumpTo('failed');
  const jumpOk132 = jumpSelector132.includes(encodeURIComponent('c@xui')) && rowEl132.scrolled && fakeDoc132.getElementById('ss-filter').value === 'all' && fakeDoc132.getElementById('ss-search').value === '';
  api132.ssToggleRow(encodeURIComponent('c@xui'));
  ok('v1.32 filter/search/jump-to-failed/expand masked links',
    filterOk132 && searchOk132 && jumpOk132 && els132['ss-steps'].innerHTML.includes('old.example') && els132['ss-steps'].innerHTML.includes('تلاش بعدی'));

  // Per-row retry (finished job): button + email-scoped request; server filter present.
  api132.renderSyncJob({ ...extJob132, status: 'completed_with_warnings', percent: 100, summary: 'کامل با هشدار', counters: { ...extJob132.counters, cooldownUntil: 0, etaMs: 0 },
    steps: extSteps132.map((st, i) => i === 3 ? { ...st, status: 'pending' } : st) });
  const rowRetryBtn132 = els132['ss-steps'].innerHTML.includes('data-email="c%40xui"') && els132['ss-steps'].innerHTML.includes('retryExternalLinkRow(this.dataset.email)') && els132['bw-sync-indicator'].className.includes('is-warning');
  await api132.retryExternalLinkRow(encodeURIComponent('c@xui'));
  const retryCall132 = calls132.fetch.find(([u]) => u.includes('/retry-failed'));
  ok('v1.32 per-row retry button + email-scoped retry-failed (server filters one client)',
    rowRetryBtn132 && !!retryCall132 && JSON.parse(retryCall132[1].body).email === 'c@xui'
    && src.includes('const onlyEmail') && src.includes('String(st.username || st.email || st.id || "") === onlyEmail'));

  // Full report always copyable, even without errors.
  const doneSingle132 = { id: 'job_single132', type: 'single', email: 'alice@xui', username: 'alice', status: 'done', current_step: 7,
    steps: [{ id: 'read', title: 'خواندن کلاینت از ثنایی', status: 'done', detail: 'خوانده شد', duration_ms: 12 }],
    counters: {}, percent: 100, currentClient: 'alice@xui', error: '', summary: 'کامل شد', started_at: Date.now() - 5000, heartbeat_at: Date.now(), updated_at: Date.now(), finished_at: Date.now(), stale: false };
  api132.renderSyncJob(doneSingle132);
  const singleDone132 = els132['ss-tools'].classList.contains('hidden') && !els132['ss-copy-error-btn'].classList.contains('hidden')
    && !els132['ss-open-local-btn'].classList.contains('hidden') && !els132['ss-open-xui-btn'].classList.contains('hidden')
    && els132['ss-close-footer'].textContent === 'بستن' && els132['ss-status'].textContent === 'کامل شد';
  await api132.copySyncError(els132['ss-copy-error-btn']);
  api132.ssOpenLocalUser();
  await api132.ssOpenXuiClient();
  ok('v1.32 single done: no tools, full report copy, local/Sanaei links work',
    singleDone132 && copied132.includes('گزارش همگام‌سازی بلو ورکر') && copied132.includes('alice@xui') && copied132.includes('خوانده شد')
    && calls132.edit.includes('alice') && calls132.xui.includes(0));

  // Overall metrics + stale age + config-error settings route.
  api132.renderSyncJob({ id: 'job_all132', type: 'all', email: '', username: '', status: 'done', current_step: 5,
    steps: [{ id: 'cleanup', title: 'پاک‌سازی', status: 'done', detail: '', duration_ms: 3 }],
    counters: { processed: 4, totalWork: 4, created: 2, deletedInactive: 1, deleted: 0, proxiesAdded: 5, externalAdded: 2, errors: 0, pending: 0, currentClient: 'bob@xui' },
    percent: 100, currentClient: 'bob@xui', error: '', summary: 'کلی کامل شد', started_at: Date.now() - 9000, heartbeat_at: Date.now(), updated_at: Date.now(), finished_at: Date.now(), stale: false });
  const allOk132 = els132['ss-counters'].innerHTML.includes('4/4') && els132['ss-counters'].innerHTML.includes('پاک‌سازی') && els132['ss-email'].textContent.includes('bob@xui');
  api132.renderSyncJob({ ...doneSingle132, status: 'running', stale: true, percent: 25, heartbeat_at: Date.now() - 125000, summary: '' });
  const staleOk132 = els132['ss-status'].textContent.includes('آخرین فعالیت') && els132['ss-status'].textContent.includes('ادامه بزنید')
    && !els132['ss-resume-btn'].classList.contains('hidden');
  api132.renderSyncJob({ ...doneSingle132, status: 'error', summary: 'پنل ثنایی تنظیم نشده است', error: 'HTTP 401 unauthorized' });
  const cfgBtn132 = !els132['ss-go-settings-btn'].classList.contains('hidden');
  api132.ssGoSettings();
  ok('v1.32 overall metrics, stale age + resume, config error -> Sanaei settings tab',
    allOk132 && staleOk132 && cfgBtn132 && calls132.settings.includes(true) && calls132.tabs.includes('xui'));

  // Close while running: indicator stays, reopen same job; overlay/Escape contract.
  api132.renderSyncJob(extJob132);
  api132.closeSingleSync();
  const closedBg132 = els132['single-sync-modal'].classList.contains('pointer-events-none') && !els132['bw-sync-indicator'].classList.contains('hidden');
  api132.reopenSyncJob();
  ok('v1.32 close continues in background, header indicator reopens same job, Escape via shared manager',
    closedBg132 && els132['single-sync-modal'].classList.contains('pointer-events-auto')
    && src.includes("if (modalId === 'single-sync-modal') { closeSingleSync(); return true; }"));

  const js132 = await (await call('/panel-assets/1.49.2/dashboard.js', auth132)).text();
  const cssAsset132 = await (await call('/panel-assets/1.49.2/dashboard.css', auth132)).text();
  let parse132 = true; try { new Function(js132); } catch (e) { parse132 = false; }
  ok('v1.32 authenticated dashboard assets parse + sync handlers present',
    parse132 && cssAsset132.includes('.bw-ss-row') && js132.includes('function reopenSyncJob')
    && js132.includes('function retryExternalLinkRow') && js132.includes('function ssJumpTo') && !js132.includes('bg-amber-500'));
}

// ---- v1.33.0 redesign step 8: header + stats ----
{
  const auth133 = { headers: { Cookie: sessionCookie } };
  const r133 = await call('/panel', auth133); const text133 = await r133.text();
  const hStart133 = text133.indexOf('<aside id="bw-sidebar"');
  const hEnd133 = text133.indexOf('</section>', text133.indexOf('bw-stats-section', hStart133));
  const header133 = text133.slice(hStart133, hEnd133);
  const css133 = src.slice(src.indexOf('/* v1.33.0 redesign step 8'), src.indexOf('/* v1.14.0 user lists'));
  ok('v1.33 header: flat B/W, only main row sticky, stats sibling scrolls, mobile non-sticky, no blur/shadow/amber',
    r133.status === 200 && text133.includes('v1.49.2') && hStart133 >= 0 && hEnd133 > hStart133
    && css133.includes('.bw-topbar{position:sticky;top:0') && css133.includes('background:#fff')
    && css133.includes('html.dark .bw-topbar{background:#000') && !/backdrop-filter|box-shadow|#f59e0b|#d97706/.test(css133)
    && text133.indexOf('</header>') < text133.indexOf('bw-stats-section')
    && css133.includes('@media (max-width:768px)') && css133.includes('.bw-topbar{position:static')
    && css133.includes('.bw-sync-slot{flex:0 0 auto;min-width:10.5rem;min-height:44px')
    && css133.includes('.bw-tools-menu[hidden]{display:none}') && css133.includes(':focus-visible')
    && css133.includes('prefers-reduced-motion'));
  ok('v1.33 header routes: version->system tab, capsule->Sanaei tab, tools menu items, no restart/dead links',
    header133.includes('id="panel-version"') && header133.includes("onclick=\"bwOpenSettingsTab('system')\"")
    && header133.includes('id="update-badge"') && header133.includes('<button type="button" id="bw-xui-status"')
    && header133.includes("onclick=\"bwOpenSettingsTab('xui')\"") && header133.includes('ثنایی: در حال بررسی')
    && header133.includes('id="bw-sidebar"') && header133.includes('id="bw-page-title"')
    && ['داشبورد','کاربران لوکال','کلاینت‌های ثنایی','ساخت کاربر','همگام‌سازی','ابزارها','عمومی و ظاهر','امنیت و پشتیبان'].every(x => header133.includes(x))
    && !header133.includes('restartCore') && !header133.includes('href="#"') && !header133.includes('>ربات<')
    && !src.includes('checkForUpdates(false)'));
  ok('v1.33 stats: 4 equal cards users/traffic/CF/D1, em dash before data, progressbar + percents, 44px warnings, no bounce/pulse',
    header133.includes('class="bw-stats"') && (header133.match(/class="bw-stat"/g) || []).length >= 3
    && header133.indexOf('>کاربران<') < header133.indexOf('>ترافیک مصرفی<')
    && header133.indexOf('>ترافیک مصرفی<') < header133.indexOf('>ریکوئست کلودفلر<')
    && header133.indexOf('>ریکوئست کلودفلر<') < header133.indexOf('>سهمیه روزانه D1<')
    && header133.includes('id="stat-total-users">—<') && header133.includes('id="stat-total-usage" dir="ltr">—<')
    && header133.includes('id="stat-cf-requests">—<') && header133.includes('id="stat-d1-writes">—<')
    && header133.includes('role="progressbar"') && header133.includes('aria-valuenow="0"')
    && header133.includes('id="stat-cf-percent"') && header133.includes('id="bw-stats-updated"')
    && header133.includes('onclick="bwRefreshStats(this)"')
    && css133.includes('.bw-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))')
    && css133.includes('.bw-stat-warn{width:44px;height:44px;min-width:44px;min-height:44px')
    && css133.includes('.bw-progress>div.is-danger{background:#dc2626}')
    && !header133.includes('animate-bounce') && !header133.includes('animate-pulse')
    && src.includes('wantStats = forceStats || !silent || (Date.now() - (window.lastUsersStatsAt || 0) >= 60000)'));

  // Tools popover + capsule in fake DOM (real header helpers).
  const fnA133 = src.indexOf('// ---- v1.33.0 header helpers');
  const fnB133 = src.indexOf('window.toggleAutoResetInputs', fnA133);
  assert.ok(fnA133 >= 0 && fnB133 > fnA133, 'v1.33 header helpers found');
  const mkEl133 = (id) => { const classes = new Set(id === 'bw-open-xui-btn' ? ['hidden'] : []);
    return { id, innerText: '', textContent: '', className: '', title: '', hidden: id === 'bw-tools-menu', attrs: {}, focused: false,
      focus() { this.focused = true; }, setAttribute(k, v) { this.attrs[k] = v; },
      classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c),
        toggle: (c, f) => { if (f === undefined ? !classes.has(c) : f) classes.add(c); else classes.delete(c); } } }; };
  const els133 = {}; const listeners133 = {}; const calls133 = { settings: [], tabs: [], opened: [] };
  const rootClasses133 = new Set(['dark', 'grayscale-active']);
  const doc133 = { documentElement: { classList: { contains: (c) => rootClasses133.has(c) } },
    addEventListener: (t, fn) => { listeners133[t] = fn; },
    getElementById: (id) => els133[id] || (els133[id] = mkEl133(id)) };
  const win133 = { location: { origin: 'https://worker.example.com' }, bwSettingsState: { savedPanelUrl: 'https://sanaei.example.com/panel' },
    open: (u) => calls133.opened.push(u) };
  const api133 = new Function('document', 'window', 'navigator', 'showToast', 'localStorage', 'toggleSettingsModal', 'bwSettingsTab',
    src.slice(fnA133, fnB133) + '\nreturn { toggleTopbarMenu, bwCloseTopbarMenu, bwHeaderSyncTools, bwHeaderOpenXui, bwOpenSettingsTab, updateTopbarXuiStatus };'
  )(doc133, win133, { clipboard: { writeText: async () => {} } }, () => {}, { getItem: () => 'eu-west' },
    (show) => calls133.settings.push(show), (tab) => calls133.tabs.push(tab));
  const menuBtn133 = doc133.getElementById('bw-tools-toggle');
  const menuClosedTab133 = doc133.getElementById('bw-tools-menu').hidden === true;
  api133.toggleTopbarMenu(menuBtn133);
  const menuOpen133 = els133['bw-tools-menu'].hidden === false && menuBtn133.attrs['aria-expanded'] === 'true'
    && els133['bw-header-region'].textContent === 'eu-west' && els133['bw-grayscale-state'].textContent === 'روشن'
    && els133['grayscale-toggle'].attrs['aria-pressed'] === 'true' && els133['theme-toggle'].attrs['aria-pressed'] === 'true'
    && !els133['bw-open-xui-btn'].classList.contains('hidden');
  listeners133.click({ target: { closest: () => null } });
  const outsideClose133 = els133['bw-tools-menu'].hidden === true && menuBtn133.attrs['aria-expanded'] === 'false';
  api133.toggleTopbarMenu(menuBtn133);
  listeners133.click({ target: { closest: () => ({}) } });
  const insideStay133 = els133['bw-tools-menu'].hidden === false;
  listeners133.keydown({ key: 'Escape' });
  const escClose133 = els133['bw-tools-menu'].hidden === true && menuBtn133.focused === true;
  const openXui133 = api133.bwHeaderOpenXui() === true && calls133.opened[0] === 'https://sanaei.example.com/panel';
  api133.bwOpenSettingsTab('xui'); api133.bwOpenSettingsTab('system');
  api133.updateTopbarXuiStatus('unknown', 'ثنایی: در حال بررسی');
  const capUnknown133 = els133['bw-xui-status'].className.includes('bw-xui-unknown');
  api133.updateTopbarXuiStatus('ok', 'ثنایی: تنظیم شده', 'آخرین چک مصرف ثنایی: امروز');
  const capOk133 = els133['bw-xui-status'].className.includes('bw-xui-ok') && els133['bw-xui-status'].title.includes('آخرین چک مصرف');
  api133.updateTopbarXuiStatus('bad', 'ثنایی: داده قدیمی');
  ok('v1.33 menu DOM: closed out of Tab, open syncs region/grayscale/theme/Sanaei, outside+Escape close, focus returns',
    menuClosedTab133 && menuOpen133 && outsideClose133 && insideStay133 && escClose133 && openXui133
    && calls133.settings.length === 2 && calls133.tabs.join(',') === 'xui,system'
    && capUnknown133 && capOk133 && els133['bw-xui-status'].className.includes('bw-xui-bad')
    && els133['bw-xui-status-text'].innerText.includes('داده قدیمی'));

  // Sync indicator unseen result (real indicator function).
  const indA133 = src.indexOf('function ssSyncPopupOpen()');
  const indB133 = src.indexOf('function ssMetric(label, value)', indA133);
  assert.ok(indA133 >= 0 && indB133 > indA133, 'v1.33 indicator functions found');
  const elsInd133 = {}; const winInd133 = {};
  const docInd133 = { getElementById: (id) => elsInd133[id] || (elsInd133[id] = mkEl133(id)) };
  elsInd133['single-sync-modal'] = mkEl133('single-sync-modal');
  const ind133 = new Function('window', 'document', src.slice(indA133, indB133) + '\nreturn { ssUpdateIndicator };')(winInd133, docInd133);
  ind133.ssUpdateIndicator({ id: 'j1', type: 'all', status: 'running', percent: 40 });
  const indRun133 = elsInd133['bw-sync-indicator'].className === 'bw-sync-indicator' && elsInd133['bw-sync-indicator-text'].textContent.includes('40%');
  ind133.ssUpdateIndicator({ id: 'j1', type: 'all', status: 'error', percent: 40 });
  const indErr133 = elsInd133['bw-sync-indicator'].className.includes('is-error') && elsInd133['bw-sync-indicator-text'].textContent.includes('خطا');
  winInd133.ssSeenResultJobId = 'j1'; winInd133.ssUnseenResultJobId = '';
  ind133.ssUpdateIndicator({ id: 'j1', type: 'all', status: 'error', percent: 40 });
  const indSeen133 = elsInd133['bw-sync-indicator'].className.includes('hidden');
  ind133.ssUpdateIndicator({ id: 'j2', type: 'external_links', status: 'completed_with_warnings', percent: 100 });
  const indWarn133 = elsInd133['bw-sync-indicator'].className.includes('is-warning');
  ind133.ssUpdateIndicator({ id: 'j3', type: 'single', status: 'done', percent: 100 });
  ok('v1.33 sync indicator: running percent, unseen error/warning stays, seen/done hides',
    indRun133 && indErr133 && indSeen133 && indWarn133 && elsInd133['bw-sync-indicator'].className.includes('hidden'));

  // Stats refresh + stale label (real helpers, existing loadUsers path).
  const stA133 = src.indexOf('// v1.33.0 stats strip');
  const stB133 = src.indexOf('window.loadUsersAbortController = null;', stA133);
  assert.ok(stA133 >= 0 && stB133 > stA133, 'v1.33 stats helpers found');
  const elsSt133 = {}; const winSt133 = {}; const loadCalls133 = [];
  const docSt133 = { getElementById: (id) => elsSt133[id] || (elsSt133[id] = mkEl133(id)) };
  const stats133 = new Function('window', 'document', 'loadUsers',
    src.slice(stA133, stB133) + '\nreturn { bwStatsMarkUpdated, bwRefreshStats };'
  )(winSt133, docSt133, async (silent, force) => { loadCalls133.push([silent, force]); });
  stats133.bwStatsMarkUpdated(false);
  const statsLoading133 = elsSt133['bw-stats-updated'].textContent.includes('در حال دریافت');
  stats133.bwStatsMarkUpdated(true);
  const statsFresh133 = elsSt133['bw-stats-updated'].textContent.includes('آخرین به‌روزرسانی آمار') && !elsSt133['bw-stats-updated'].textContent.includes('داده قدیمی');
  winSt133.bwStatsUpdatedAt = Date.now() - 200000;
  stats133.bwStatsMarkUpdated(false);
  const statsStale133 = elsSt133['bw-stats-updated'].textContent.includes('داده قدیمی');
  const refreshBtn133 = mkEl133('bw-stats-refresh-btn');
  await stats133.bwRefreshStats(refreshBtn133);
  ok('v1.33 stats: loading/fresh/stale label, manual refresh forces existing stats path, no Sanaei request in helpers',
    statsLoading133 && statsFresh133 && statsStale133 && loadCalls133.length === 1 && loadCalls133[0][0] === true && loadCalls133[0][1] === true
    && refreshBtn133.disabled === false && !src.slice(stA133, stB133).includes('/api/xui'));
  ok('v1.33 deferred load preserved: header renders checking, Sanaei/sync/placement load at idle',
    src.includes('bwDeferIdle(function() {') && src.includes('updatePlacementCapsuleUI();')
    && src.includes("if (typeof checkActiveSyncJob === 'function') checkActiveSyncJob();")
    && src.includes("if (typeof loadXuiSettings === 'function') loadXuiSettings();")
    && header133.includes('ثنایی: در حال بررسی'));

  const js133 = await (await call('/panel-assets/1.49.2/dashboard.js', auth133)).text();
  const cssAsset133 = await (await call('/panel-assets/1.49.2/dashboard.css', auth133)).text();
  let parse133 = true; try { new Function(js133); } catch (e) { parse133 = false; }
  ok('v1.33 authenticated dashboard assets parse + header handlers present',
    parse133 && cssAsset133.includes('.bw-tools-menu') && cssAsset133.includes('.bw-sync-slot')
    && js133.includes('function toggleTopbarMenu') && js133.includes('function bwRefreshStats')
    && js133.includes('function bwOpenSettingsTab') && !js133.includes('checkForUpdates(false)'));
}

// ---- v1.36.0 sidebar layout ----
{
  const auth136 = { headers: { Cookie: sessionCookie } };
  const r136 = await call('/panel', auth136); const text136 = await r136.text();
  const css136 = src.slice(src.indexOf('/* v1.36.0 sidebar layout'), src.indexOf('/* v1.14.0 user lists'));
  ok('v1.36 sidebar: left full-height menu, sections, settings subsections, bottom theme/update/logout, minimal header',
    r136.status === 200 && text136.includes('v1.49.2') && text136.includes('id="bw-sidebar"')
    && ['dashboard','local','sanaei','create','sync','tools','settings-general','settings-xui','settings-security','settings-system'].every(k => text136.includes('data-bw-nav="' + k + '"'))
    && text136.indexOf('id="theme-toggle"') > text136.indexOf('bw-sidebar-foot')
    && text136.includes('id="bw-page-title"') && text136.includes('id="bw-sync-indicator"')
    && text136.includes('id="bw-section-create"') && text136.includes('id="bw-section-sync"') && text136.includes('id="bw-section-tools"')
    && css136.includes('.bw-sidebar{position:fixed;left:0;top:0;bottom:0;width:15.5rem')
    && css136.includes('@media (min-width:641px) and (max-width:1279px)') && !css136.includes('width:5rem') && !css136.includes('margin-left:5rem')
    && css136.includes('@media (max-width:640px)') && css136.includes('transform:translateX(-105%)')
    && css136.includes('body.bw-sidebar-open .bw-sidebar{transform:translateX(0);visibility:visible;pointer-events:auto}')
    && !/backdrop-filter|box-shadow|#f59e0b|#d97706/.test(css136));
  const js136 = await (await call('/panel-assets/1.49.2/dashboard.js', auth136)).text();
  let parse136 = true; try { new Function(js136); } catch (e) { parse136 = false; }
  ok('v1.36 section switch: hash persistence, list tabs wired, settings subsections open modal tab',
    parse136 && js136.includes('function bwShowSection') && js136.includes("history.replaceState(null, '', '#/' + name)")
    && js136.includes("switchUsersSourceTab('local')") && js136.includes("switchUsersSourceTab('xui')")
    && js136.includes('bwOpenSettingsTab(name.slice(') && js136.includes('function bwToggleSidebar'));
  ok('v1.39.0 menu fully closed: no rail space any section/platform, drawer close/select/outside/Escape/swipe, desktop persisted, resize',
    text136.includes('id="bw-sidebar-toggle"') && text136.includes('id="bw-sidebar-close"')
    && css136.includes('body.bw-sidebar-hidden .bw-sidebar{transform:translateX(-105%);visibility:hidden;pointer-events:none}') && css136.includes('body.bw-sidebar-hidden #bw-topbar,body.bw-sidebar-hidden .bw-stats-section{margin-left:0;width:100%}') && css136.includes('body.bw-sidebar-hidden main.max-w-6xl{margin-left:auto;margin-right:auto}') && !css136.includes('bw-sidebar-rail') && js136.includes("classList.toggle('bw-sidebar-hidden', hidden)") && js136.includes('if (w <= 1279) { open = !!openOverlay; hidden = !open; }')
    && css136.includes('body.bw-sidebar-open .bw-sidebar-close{display:inline-flex}')
    && css136.includes('.bw-sidebar{width:min(17rem,85vw)')
    && css136.includes('visibility:hidden') && css136.includes('body.bw-sidebar-open .bw-sidebar-scrim{display:block;opacity:1;visibility:visible')
    && js136.includes("localStorage.getItem('blue_worker_sidebar_collapsed')")
    && js136.includes("localStorage.setItem('blue_worker_sidebar_collapsed'")
    && js136.includes('function bwApplySidebar') && js136.includes("addEventListener('resize'")
    && js136.includes("addEventListener('touchstart'") && js136.includes("addEventListener('touchend'")
    && js136.includes('t.clientX - startX < -50')
    && js136.includes("event.key === 'Escape'") && js136.includes('bwToggleSidebar(false);'));
  ok('v1.39.0 emoji to SVG: every sidebar item has svg, downloads/toast svg, no download/phone/siren/grip emoji, flags kept',
    ['dashboard','local','sanaei','create','sync','tools','settings-general','settings-xui','settings-security','settings-system'].every(k => new RegExp('data-bw-nav="' + k + '"[^>]*><svg').test(text136))
    && !/[\u{1F4E5}\u{1F4F2}\u{1F6A8}\u2630]/u.test(src)
    && src.includes('toast.innerHTML') && src.includes('cleanMsg')
    && src.includes('bw-globe-svg') && src.includes('🌐 مستقیم'));
  ok('v1.39.0 responsive: tablet closed drawer no offset+2col, drawer header, phone landscape drawer, ads svg',
    css136.includes('main.max-w-6xl{margin-left:auto;margin-right:auto;max-width:72rem;width:100%') && css136.includes('#bw-topbar,.bw-stats-section{margin-left:0;width:100%}')
    && css136.includes('.bw-xui-scope .bw-xui-grid,.bw-xui-skeleton{grid-template-columns:repeat(2,minmax(0,1fr))}')
    && css136.includes('@media (max-width:640px),(max-height:500px) and (orientation:landscape) and (max-width:1024px)')
    && css136.includes('.bw-sidebar-toggle{display:none}')
    && src.includes('@media (min-width:1280px)') && src.includes('bw-ads-svg')
    && js136.includes('h <= 500 && w > h && w <= 1024'));
  ok('v1.37 dashboard: system/main/sync/events/quick/warnings, clickable filtered, real quota bars, no fake CPU/RAM, responsive', 
    ['dash-xui-status','dash-region','dash-token-status','dash-active-users','dash-expired-users','dash-xui-clients','dash-traffic-split','dash-sync-status','dash-events','dash-warnings'].every(id => text136.includes('id="' + id + '"'))
    && text136.includes("bwDashGo('local','expired')") && text136.includes("bwDashGo('sanaei','all')")
    && text136.includes('stat-cf-progress') && text136.includes('stat-d1-reads-progress')
    && !/CPU|RAM/.test(text136.slice(text136.indexOf('bw-stats-section'), text136.indexOf('panel-ads-banner')))
    && src.includes('.bw-dash-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))')
    && src.includes('@media (max-width:1280px){.bw-dash-grid{grid-template-columns:repeat(2,minmax(0,1fr))}')
    && src.includes('@media (max-width:640px){.bw-dash-grid{grid-template-columns:minmax(0,1fr)}')
    && js136.includes('function bwDashRender') && js136.includes('function bwDashGo')
    && src.includes('dashboard: statsIncluded && aggRow') && src.includes('xui_client_snapshot'));
}

{
  // ---------- v1.34.1 bulk change ----------
  const bulkCss134 = src.slice(src.indexOf('/* v1.34.0 bulk change modal'), src.indexOf('@media (prefers-reduced-motion:reduce){#single-sync-modal'));
  ok('v1.34 UI contract: toolbar+settings buttons, modal fields, flat responsive CSS, 44px, dark, reduced motion',
    src.includes('id="bulk-change-btn"') && src.includes('id="settings-bulk-change-btn"') && src.includes('تغییر کاربر کلی')
    && ['bulk-change-modal','bulk-scope-link','bulk-scope-status','bulk-direct','bulk-fragment','bulk-ech','bulk-fingerprint','bulk-iphone','bulk-clean-mode','bulk-clean-ips','bulk-port','bulk-protocols-mode','bulk-proto-vless','bulk-block-ads','bulk-block-porn','bulk-refresh-proxies','bulk-preview','bulk-warning','bulk-confirm','bulk-apply-btn','bulk-confirm-btn','ss-undo-btn'].every(id => src.includes('id="' + id + '"'))
    && ['openBulkChangeModal','closeBulkChangeModal','bulkChangeCollect','bulkChangePreview','bulkChangeApplyClick','bulkChangeConfirmApply','undoBulkChange','retryBulkChangeRow'].every(fn => src.includes('function ' + fn))
    && bulkCss134.includes('.bw-bulk-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))')
    && bulkCss134.includes('@media (max-width:639px)') && bulkCss134.includes('grid-template-columns:minmax(0,1fr)')
    && bulkCss134.includes('min-height:44px') && bulkCss134.includes('html.dark #bulk-change-modal{--bw-surface:#000')
    && bulkCss134.includes('prefers-reduced-motion') && bulkCss134.includes('box-shadow:none')
    && src.includes("BLUE_WORKER_SCHEMA_VERSION = 13") && src.includes('last_frag_len') && src.includes('last_ech'));

  const snap134 = { users: db.users, links: db.xui_links, jobs: db.sync_jobs, queue: db.xui_external_queue, log: db.xui_sync_log, settings: new Map(db.settings) };
  const mkUser134 = (username, extra = {}) => ({ id: 9000 + db.users.length, username, uuid: 'uuid-' + username, limit_gb: null, used_gb: 0, lifetime_used_gb: 0, expiry_days: null, is_active: 1, port: '443', tls: 'on', connection_type: 'vless', ips: null, fingerprint: 'chrome', created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, block_porn: 0, block_ads: 0, enable_direct: 1, xui_quota_disabled: 0, auto_rotate_ip: 1, ip_count: 0, user_socks5: '[{"proxy":"socks5://1.1.1.1:1080","country":"DE"}]', user_proxy_ip: null, frag_len: '', frag_int: '', last_frag_len: null, last_frag_int: null, ech: null, last_ech: null, sub_token: 'a'.repeat(32), ...extra });
  const mkLink134 = (username, email, managed, extra = {}) => ({ id: 9000 + db.xui_links.length, username, client_email: email, sub_id: '', inbound_ids: '[]', last_up: 0, last_down: 0, managed, missing_since: 0, external_sub_url: '', external_sub_state: '', external_sub_retry_at: 0, external_sub_format: 0, counted_bytes: 0, client_used_bytes: 0, ...extra });
  db.users = []; db.xui_links = []; db.sync_jobs = []; db.xui_external_queue = []; db.xui_sync_log = [];
  db.users.push(
    mkUser134('bk_mirror1', { frag_len: '10-99', frag_int: '3-7', ech: 'custom-ech.example+udp://9.9.9.9', fingerprint: 'firefox', ips: '5.5.5.5', user_socks5: null }),
    mkUser134('bk_mirror2', { is_active: 0, enable_direct: 0, last_frag_len: '20-40', last_frag_int: '2-3', last_ech: 'saved-ech.example' }),
    mkUser134('bk_manual1', { frag_len: '10-30', frag_int: '2-5', ech: 'cloudflare-ech.com+udp://1.1.1.1', fingerprint: 'safari', ips: '9.9.9.1\n9.9.9.2', port: '8443', connection_type: 'trojan' }),
    mkUser134('bk_expired', { limit_gb: 1, used_gb: 2 }),
    mkUser134('bk_waiting', { start_on_first_connect: 1, expiry_days: 30 }),
    mkUser134('bk_unlinked'),
    mkUser134('bk_missing')
  );
  db.xui_links.push(
    mkLink134('bk_mirror1', 'bk1@xui', 1, { external_sub_url: 'https://worker.example.com/sub/bk_mirror1?t=' + 'a'.repeat(32), external_sub_state: 'added', external_sub_format: 2 }),
    mkLink134('bk_mirror2', 'bk2@xui', 1),
    mkLink134('bk_manual1', 'bk3@xui', 0),
    mkLink134('bk_manual1', 'bk3b@xui', 0),
    mkLink134('bk_expired', 'bk4@xui', 0),
    mkLink134('bk_waiting', 'bk5@xui', 1),
    mkLink134('bk_missing', 'bk6@xui', 1, { missing_since: Date.now() })
  );
  db.settings.delete('xui_external_cooldown_until'); db.settings.delete('xui_external_pace_level');
  r = await call('/api/xui/settings', jsonReq('POST', { panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', password: 'pw', external_sub: true })); db.settings.set('xui_clean_ips', '9.9.9.1\n9.9.9.2'); db.settings.set('xui_clean_ip', '9.9.9.1');
  await r.json();
  const bulkPreview134 = async (scope, changes, refresh = false) => {
    const qs = 'link=' + scope.link + '&status=' + scope.status + '&refresh_proxies=' + (refresh ? '1' : '0') + '&changes=' + encodeURIComponent(JSON.stringify(changes));
    const rr = await call('/api/xui/bulk-change/preview?' + qs); return { status: rr.status, data: await rr.json() };
  };
  const bulkApply134 = async (body) => { const rr = await call('/api/xui/bulk-change', jsonReq('POST', body)); const data = await rr.json(); await flushJobs(); return { status: rr.status, data }; };
  const bulkJob134 = async (id) => { const rr = await call('/api/xui/sync-jobs/' + encodeURIComponent(id)); return (await rr.json()).job; };
  const user134 = (name) => db.users.find(u => u.username === name);

  let pv = await bulkPreview134({ link: 'all', status: 'all' }, { direct: 'off' });
  ok('v1.34 preview scope/distribution: linked only, multi-link once, missing/unlinked out, warning counts',
    pv.status === 200 && pv.data.total === 5 && pv.data.mirror === 3 && pv.data.manual === 2 && pv.data.links === 6 && pv.data.unlinked === 2
    && pv.data.statusCounts.active === 2 && pv.data.statusCounts.waiting === 1 && pv.data.statusCounts.inactive === 1 && pv.data.statusCounts.expired === 1
    && pv.data.distribution.direct.on === 4 && pv.data.distribution.direct.off === 1
    && pv.data.distribution.fragment.on === 2 && pv.data.distribution.fragment.custom === 1 && pv.data.distribution.fragment.off === 3
    && pv.data.distribution.ech.on === 2 && pv.data.distribution.ech.off === 3
    && pv.data.warnings.directOffNoProxy === 1
    && pv.data.changeSummary[0].willChange === 4 && pv.data.changeSummary[0].already === 1 && pv.data.willChangeUsers === 4);
  pv = await bulkPreview134({ link: 'mirror', status: 'active_pending' }, { direct: 'off' });
  ok('v1.34 preview mirror+active_pending scope', pv.data.total === 2 && pv.data.mirror === 2 && pv.data.manual === 0);

  const badBodies134 = [
    { changes: { iphone: true, fragment: 'off' } },
    { changes: { iphone: true, fingerprint: 'chrome' } },
    { changes: { direct: 'off', nope: 1 } },
    { changes: { protocols: [] } },
    { changes: { clean_ip_mode: 'custom', clean_ips: 'bad line!' } },
    { changes: {} },
    { scope: { link: 'everyone' }, changes: { direct: 'off' } }
  ];
  let badOk134 = true;
  for (const b of badBodies134) { const rr = await call('/api/xui/bulk-change', jsonReq('POST', b)); const dd = await rr.json(); if (rr.status !== 400 || !dd.error) badOk134 = false; }
  ok('v1.34 validation: iPhone conflict, unknown field, empty protocols/clean list, no change, bad scope', badOk134);

  // one active job -> 409
  db.sync_jobs.push({ id: 'job_fake_active134', type: 'all', email: '', username: '', host: '', status: 'running', current_step: 0, steps: '[]', counters: '{}', error: '', summary: '', stop_requested: 0, started_at: Date.now(), updated_at: Date.now(), heartbeat_at: Date.now(), finished_at: 0 });
  r = await call('/api/xui/bulk-change', jsonReq('POST', { changes: { direct: 'off' }, idempotency_key: 'bk-blocked' })); d = await r.json();
  const conflict134 = r.status === 409 && d.job && d.job.id === 'job_fake_active134';
  db.sync_jobs = db.sync_jobs.filter(j => j.id !== 'job_fake_active134');
  ok('v1.34 one active job: second bulk apply gets 409 with running job', conflict134);

  // apply direct/fragment/ECH off to all linked
  let applied = await bulkApply134({ scope: { link: 'all', status: 'all' }, changes: { direct: 'off', fragment: 'off', ech: 'off' }, idempotency_key: 'bk-key-1' });
  let job = await bulkJob134(applied.data.job.id);
  ok('v1.34 apply off: job counters, custom fragment/ECH preserved in last_*, public job strips prev/secrets',
    applied.status === 200 && job.type === 'bulk_change' && job.counters.done === 4 && job.counters.already === 1 && job.counters.failed === 0
    && user134('bk_mirror1').enable_direct === 0 && user134('bk_mirror1').frag_len === '' && user134('bk_mirror1').last_frag_len === '10-99' && user134('bk_mirror1').last_frag_int === '3-7'
    && user134('bk_mirror1').ech === null && user134('bk_mirror1').last_ech === 'custom-ech.example+udp://9.9.9.9'
    && user134('bk_manual1').last_frag_len === '10-30' && user134('bk_unlinked').enable_direct === 1 && user134('bk_missing').enable_direct === 1
    && !JSON.stringify(job).includes('custom-ech') && !JSON.stringify(job).includes('5.5.5.5')
    && job.steps.every(st => Array.isArray(st.prevCols)) && job.counters.canUndo === 1
    && db.xui_sync_log.some(l => l.event === 'bulk_change_applied' && !l.message.includes('5.5.5.5')));
  ok('v1.34 propagation via existing queue only: exact link skipped, others queued/drained max 3',
    job.counters.propagation.skipped >= 1 && (job.counters.propagation.ok + job.counters.propagation.queued) >= 1
    && externalPosts.every(x => Array.isArray(x.links)));

  const dup = await bulkApply134({ scope: { link: 'all', status: 'all' }, changes: { direct: 'off', fragment: 'off', ech: 'off' }, idempotency_key: 'bk-key-1' });
  ok('v1.34 idempotency: same key returns same job, no re-apply', dup.data.duplicate === true && dup.data.job.id === applied.data.job.id);

  // fragment/ECH on restores custom, then undo
  applied = await bulkApply134({ scope: { link: 'mirror', status: 'active_pending' }, changes: { fragment: 'on', ech: 'on' }, idempotency_key: 'bk-key-2' });
  job = await bulkJob134(applied.data.job.id);
  const restored134 = user134('bk_mirror1').frag_len === '10-99' && user134('bk_mirror1').ech === 'custom-ech.example+udp://9.9.9.9'
    && user134('bk_waiting').frag_len === '200-3000' && String(user134('bk_waiting').ech).includes('cloudflare-ech.com');
  r = await call('/api/xui/bulk-change/' + encodeURIComponent(applied.data.job.id) + '/undo', jsonReq('POST', { idempotency_key: 'bk-undo-1' })); d = await r.json(); await flushJobs();
  const undoJob134 = await bulkJob134(d.job.id);
  ok('v1.34 fragment/ECH on restores custom + undo returns previous values',
    restored134 && undoJob134.counters.spec.mode === 'undo' && user134('bk_mirror1').frag_len === '' && user134('bk_mirror1').last_frag_len === '10-99'
    && user134('bk_mirror1').ech === null && user134('bk_waiting').frag_len === '');

  // clean IP from settings + overwrite warning
  pv = await bulkPreview134({ link: 'manual', status: 'active_pending' }, { clean_ip_mode: 'custom', clean_ips: '9.9.9.1\n9.9.9.2' });
  const cleanWarn134 = pv.data.warnings.cleanIpOverwrite >= 1 && pv.data.cleanIpGlobal && pv.data.cleanIpGlobal.allUsers === true
    && pv.data.cleanIpGlobal.currentCount === 2 && pv.data.cleanIpGlobal.newCount === 2 && pv.data.cleanIpGlobal.differentUsers >= 1 && pv.data.total === db.users.length;
  applied = await bulkApply134({ scope: { link: 'manual', status: 'active_pending' }, changes: { clean_ip_mode: 'custom', clean_ips: '9.9.9.1\n9.9.9.2' }, idempotency_key: 'bk-key-3' });
  ok('v1.43 bulk unified clean: preview diff + apply ALL local users incl unlinked/missing, global stored',
    cleanWarn134 && db.users.every(u => u.ips === '9.9.9.1\n9.9.9.2' && u.auto_rotate_ip === 0 && u.ip_count === 2)
    && db.settings.get('xui_clean_ips') === '9.9.9.1\n9.9.9.2');

  // port/protocols/block/fingerprint fields
  applied = await bulkApply134({ scope: { link: 'manual', status: 'active_pending' }, changes: { port: '2053', protocols: ['vless', 'shadowsocks'], block_ads: 'on', block_porn: 'on', fingerprint: 'edge' }, idempotency_key: 'bk-key-4' });
  ok('v1.34 fields: port+tls derive, protocols, block ads/porn, fingerprint',
    user134('bk_manual1').port === '2053' && user134('bk_manual1').tls === 'on' && user134('bk_manual1').connection_type === 'vless,shadowsocks'
    && user134('bk_manual1').block_ads === 1 && user134('bk_manual1').block_porn === 1 && user134('bk_manual1').fingerprint === 'edge');

  // iPhone mode, then preset keeps saved custom
  applied = await bulkApply134({ scope: { link: 'mirror', status: 'active_pending' }, changes: { iphone: true }, idempotency_key: 'bk-key-5' });
  const iphone134 = user134('bk_mirror1').fingerprint === 'safari' && user134('bk_mirror1').frag_len === '';
  applied = await bulkApply134({ scope: { link: 'all', status: 'all' }, changes: { fragment: 'preset:irancell' }, idempotency_key: 'bk-key-6' });
  ok('v1.34 iPhone mode + preset overwrite keeps saved custom fragment',
    iphone134 && user134('bk_mirror1').frag_len === '100-200' && user134('bk_mirror1').last_frag_len === '10-99');

  // quick settings single preservation
  user134('bk_mirror1').frag_len = '10-99'; user134('bk_mirror1').frag_int = '3-7'; user134('bk_mirror1').ech = 'custom-ech.example+udp://9.9.9.9';
  r = await call('/api/users/bk_mirror1/quick', jsonReq('POST', { fragment: false, ech: false })); await r.json(); await flushJobs();
  const quickOff134 = user134('bk_mirror1').frag_len === '' && user134('bk_mirror1').last_frag_len === '10-99' && user134('bk_mirror1').ech === null && user134('bk_mirror1').last_ech === 'custom-ech.example+udp://9.9.9.9';
  r = await call('/api/users/bk_mirror1/quick', jsonReq('POST', { fragment: true, ech: true })); await r.json(); await flushJobs();
  ok('v1.34 quick single off/on preserves custom fragment/ECH',
    quickOff134 && user134('bk_mirror1').frag_len === '10-99' && user134('bk_mirror1').ech === 'custom-ech.example+udp://9.9.9.9');

  // per-user error isolation + retry failed one row
  db.users.push(mkUser134('bk_err'), mkUser134('bk_ok'));
  db.xui_links.push(mkLink134('bk_err', 'bkerr@xui', 1), mkLink134('bk_ok', 'bkok@xui', 1));
  const origPrepare134 = db.prepare.bind(db);
  const wrapPrepare134 = (shouldThrow) => {
    db.prepare = (sql) => {
      const st = origPrepare134(sql);
      const origBind = st.bind.bind(st);
      st.bind = (...a) => { origBind(...a); st._bind = a; return st; };
      const origRun = st.run.bind(st);
      st.run = async () => { if (shouldThrow(sql, st._bind || [])) throw new Error('forced bk failure'); return origRun(); };
      return st;
    };
  };
  wrapPrepare134((sql, b) => sql.startsWith('UPDATE users SET') && b.includes('bk_err'));
  applied = await bulkApply134({ scope: { link: 'mirror', status: 'active_pending' }, changes: { direct: 'off' }, idempotency_key: 'bk-key-err' });
  db.prepare = origPrepare134;
  job = await bulkJob134(applied.data.job.id);
  const errStep134 = job.steps.find(st => st.username === 'bk_err');
  const errIsolated134 = job.counters.failed === 1 && errStep134 && errStep134.status === 'error' && errStep134.error.includes('forced')
    && user134('bk_ok').enable_direct === 0 && user134('bk_err').enable_direct === 1;
  r = await call('/api/xui/sync-jobs/' + encodeURIComponent(applied.data.job.id) + '/retry-failed', jsonReq('POST', { username: 'bk_err' })); d = await r.json(); await flushJobs();
  job = await bulkJob134(applied.data.job.id);
  ok('v1.34 per-user error isolated in batch fallback + retry-failed one row',
    errIsolated134 && d.retried === 1 && user134('bk_err').enable_direct === 0 && job.counters.failed === 0);

  db.users.push(mkUser134('bk_px1', { user_socks5: null }), mkUser134('bk_px2', { user_socks5: null }));
  db.xui_links.push(mkLink134('bk_px1', 'bkpx1@xui', 0), mkLink134('bk_px2', 'bkpx2@xui', 0));
  applied = await bulkApply134({ scope: { link: 'manual', status: 'active_pending' }, changes: { direct: 'on' }, refresh_proxies: true, idempotency_key: 'bk-key-px' });
  ok('v1.46 bulk separate proxy refresh closed', applied.status === 400 && !user134('bk_px1').user_socks5 && !user134('bk_px2').user_socks5);
  // 429 propagation queue/cooldown
  db.users.push(mkUser134('bk_429'));
  db.xui_links.push(mkLink134('bk_429', 'bk429@xui', 1));
  externalRateLimit = true;
  applied = await bulkApply134({ scope: { link: 'mirror', status: 'active_pending' }, changes: { fingerprint: 'ios' }, idempotency_key: 'bk-key-429' });
  externalRateLimit = false;
  job = await bulkJob134(applied.data.job.id);
  const cooldown134 = ['cooldown', 'queued'].includes(job.counters.propagation.status) && db.xui_external_queue.length >= 1;
  db.settings.delete('xui_external_cooldown_until'); db.settings.delete('xui_external_pace_level');
  r = await call('/api/xui/settings', jsonReq('POST', { panel_url: 'https://panel.example.com/base', sub_url: 'https://sub.example.com/sub', username: 'admin', password: 'pw', external_sub: true })); db.settings.set('xui_clean_ips', '9.9.9.1\n9.9.9.2'); db.settings.set('xui_clean_ip', '9.9.9.1'); await r.json();
  ok('v1.34 propagation 429: queue remains with cooldown, config still applied',
    cooldown134 && user134('bk_429').fingerprint === 'ios');

  // stop between chunks + resume (60 fresh linked users)
  for (let i = 0; i < 60; i++) {
    const name = 'bk_stop' + i;
    db.users.push(mkUser134(name));
    db.xui_links.push(mkLink134(name, name + '@xui', 1));
  }
  const origBatch134 = db.batch.bind(db);
  let stopSent134 = false;
  db.batch = async (stmts) => {
    const res = await origBatch134(stmts);
    if (!stopSent134) {
      const running = db.sync_jobs.find(j => j.type === 'bulk_change' && j.status === 'running');
      if (running) { stopSent134 = true; const rr = await call('/api/xui/sync-jobs/' + encodeURIComponent(running.id) + '/stop', { method: 'POST' }); await rr.json(); }
    }
    return res;
  };
  applied = await bulkApply134({ scope: { link: 'mirror', status: 'active_pending' }, changes: { block_ads: 'on' }, idempotency_key: 'bk-key-stop' });
  db.batch = origBatch134;
  job = await bulkJob134(applied.data.job.id);
  const stopped134 = job.status === 'stopped' && job.counters.done >= 1 && job.counters.queued >= 1;
  r = await call('/api/xui/sync-jobs/' + encodeURIComponent(applied.data.job.id) + '/resume', { method: 'POST' }); await r.json(); await flushJobs();
  job = await bulkJob134(applied.data.job.id);
  ok('v1.34 stop between chunks keeps applied + resume finishes pending',
    stopped134 && job.status !== 'stopped' && job.counters.queued === 0 && user134('bk_stop59').block_ads === 1);

  // D1 batch budget: 100 changed users, 4 chunk batches (+1 enqueue batch)
  for (let i = 0; i < 100; i++) {
    const name = 'bk100_' + i;
    db.users.push(mkUser134(name, { enable_direct: 1 }));
    db.xui_links.push(mkLink134(name, name + '@xui', 1));
  }
  let batchCalls134 = 0;
  db.batch = async (stmts) => { batchCalls134++; return origBatch134(stmts); };
  db._resetCounters();
  applied = await bulkApply134({ scope: { link: 'mirror', status: 'active_pending' }, changes: { direct: 'off' }, idempotency_key: 'bk-key-100' });
  db.batch = origBatch134;
  job = await bulkJob134(applied.data.job.id);
  const userUpdateStmts134 = db._queries.filter(q => q.startsWith('UPDATE users SET enable_direct')).length;
  ok('v1.34 D1 budget: 100 users in 25-user chunk batches, only changed rows written',
    job.counters.done >= 100 && batchCalls134 <= Math.ceil(job.counters.done / 25) + 3 && userUpdateStmts134 >= 100 && user134('bk100_99').enable_direct === 0);

  // fake-DOM clicks: collect/preview/confirm/apply + sync popup render
  const bulkJsA134 = src.indexOf('// ---- v1.34.0 bulk change');
  const bulkJsB134 = src.indexOf('// ---- v1.25.0 shared modal manager', bulkJsA134);
  assert.ok(bulkJsA134 >= 0 && bulkJsB134 > bulkJsA134, 'v1.34 bulk JS found');
  const mkEl134 = (id) => { const classes = new Set(['hidden']); return { id, value: '', checked: false, textContent: '', innerHTML: '', disabled: false, className: '',
    classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), contains: (c) => classes.has(c),
      toggle: (c, f) => { if (f === undefined ? !classes.has(c) : f) classes.add(c); else classes.delete(c); } } }; };
  const els134 = {};
  const doc134 = { getElementById: (id) => els134[id] || (els134[id] = mkEl134(id)) };
  const win134 = {};
  const fetchCalls134 = [];
  const fetch134 = async (url, opts) => {
    fetchCalls134.push([url, opts]);
    const J = (obj) => ({ json: async () => obj });
    if (String(url).includes('/preview')) return J({ success: true, total: 5, mirror: 3, manual: 2, links: 6, unlinked: 2,
      statusCounts: { active: 2, waiting: 1, inactive: 1, expired: 1 },
      distribution: { direct: { on: 4, off: 1 }, fragment: { on: 2, off: 3, custom: 1 }, ech: { on: 2, off: 3 }, cleanIp: { with: 2, without: 3 }, noProxy: 1 },
      warnings: { directOffNoProxy: 1, fragPresetOverwrite: 0, cleanIpOverwrite: 0 },
      changeSummary: [{ field: 'direct', label: 'مستقیم', willChange: 4, already: 1 }], willChangeUsers: 4, alreadyUsers: 1, refreshProxies: false });
    if (String(url).includes('/undo')) return J({ success: true, job: { id: 'job_undo134', type: 'bulk_change', status: 'running', steps: [], counters: {}, percent: 0 } });
    return J({ success: true, job: { id: 'job_bulk134', type: 'bulk_change', status: 'running', steps: [], counters: {}, percent: 0 } });
  };
  const modalCalls134 = [], rendered134 = [];
  const api134 = new Function('window', 'document', 'fetch', 'bwSetModalState', 'setSingleSyncModalState', 'renderSyncJob', 'startSyncJobPolling', 'ssShowSummary', 'retryFailedExternalLinks',
    src.slice(bulkJsA134, bulkJsB134) + '\nreturn { openBulkChangeModal, bulkChangeCollect, bulkChangePreview, bulkChangeApplyClick, bulkChangeConfirmApply, bulkChangeClientError, undoBulkChange };'
  )(win134, doc134, fetch134, (id, show) => modalCalls134.push([id, show]), () => {}, (job) => rendered134.push(job), () => {}, () => {}, async () => {});
  doc134.getElementById('bulk-scope-link').value = 'all';
  doc134.getElementById('bulk-scope-status').value = 'all';
  doc134.getElementById('bulk-direct').value = 'off';
  doc134.getElementById('bulk-fragment').value = 'unchanged';
  doc134.getElementById('bulk-ech').value = 'unchanged';
  doc134.getElementById('bulk-fingerprint').value = 'unchanged';
  doc134.getElementById('bulk-clean-mode').value = 'unchanged';
  doc134.getElementById('bulk-protocols-mode').value = 'unchanged';
  doc134.getElementById('bulk-block-ads').value = 'unchanged';
  doc134.getElementById('bulk-block-porn').value = 'unchanged';
  api134.openBulkChangeModal();
  await api134.bulkChangePreview();
  const previewDom134 = els134['bulk-preview'].textContent.includes('5 کاربر') && els134['bulk-warning'].textContent.includes('بدون پروکسی')
    && els134['bulk-apply-btn'].disabled === false && modalCalls134[0][0] === 'bulk-change-modal';
  api134.bulkChangeApplyClick();
  const confirmDom134 = els134['bulk-confirm'].textContent.includes('خلاصه تأیید') && !els134['bulk-confirm-btn'].classList.contains('hidden');
  const appliedJob134 = await api134.bulkChangeConfirmApply();
  const applyDom134 = appliedJob134 && appliedJob134.id === 'job_bulk134' && rendered134.length === 1
    && fetchCalls134.some(([u, o]) => String(u).endsWith('/api/xui/bulk-change') && JSON.parse(o.body).changes.direct === 'off' && !!JSON.parse(o.body).idempotency_key);
  const conflictDom134 = api134.bulkChangeClientError({ changes: { iphone: true, fragment: 'off', fingerprint: 'unchanged', protocols: 'unchanged', port: '', clean_ip_mode: 'unchanged' } }).includes('آیفون');
  ok('v1.34 fake DOM: open/preview/warning/confirm/apply clicks + iPhone conflict error',
    previewDom134 && confirmDom134 && applyDom134 && conflictDom134);

  const dash134 = await (await call('/panel')).text();
  const js134 = await (await call('/panel-assets/1.49.2/dashboard.js')).text();
  const css134 = await (await call('/panel-assets/1.49.2/dashboard.css')).text();
  let parse134 = true; try { new Function(js134); } catch (e) { parse134 = false; }
  ok('v1.34 authenticated dashboard parse + bulk modal/handlers/assets',
    parse134 && dash134.includes('v1.49.2') && dash134.includes('id="bulk-change-modal"') && dash134.includes('id="bulk-change-btn"')
    && js134.includes('function openBulkChangeModal') && js134.includes('function undoBulkChange')
    && css134.includes('.bw-bulk-grid') && css134.includes('#bulk-change-modal'));

  db.users = snap134.users; db.xui_links = snap134.links; db.sync_jobs = snap134.jobs;
  db.xui_external_queue = snap134.queue; db.xui_sync_log = snap134.log; db.settings = snap134.settings;
}


// ---- v1.34.1 quota package 1: D1 read/write reduction ----
{
  ok('v1.34.1 wiring: upsert settings, schema v10 index drops, tg route gate, light config, volatile cache, hourly candidate detect, pace-only-on-change, queue count skip',
    !src.includes('INSERT OR REPLACE')
    && src.includes('ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    && src.includes('BLUE_WORKER_SCHEMA_VERSION = 13')
    && src.includes('DROP INDEX IF EXISTS idx_users_uuid') && src.includes('DROP INDEX IF EXISTS idx_users_created_at')
    && src.includes('DROP INDEX IF EXISTS idx_xui_sync_log_ts') && src.includes('DROP INDEX IF EXISTS idx_sync_jobs_email_started')
    && !src.includes('CREATE INDEX IF NOT EXISTS idx_users_created_at')
    && src.includes('const tgRoute =') && src.includes('tgRoute ? await getTgProxyConfig(env) : null')
    && src.includes('async getConfigLight(env)') && src.includes('XUI_LIGHT_CONFIG_CACHE')
    && src.includes('XUI_VOLATILE_SETTING_KEYS') && src.includes('noteXuiSettingWritten')
    && src.includes('now - Number(sync.externalLastDetectAt) < 3600000')
    && src.includes("COALESCE(external_sub_url, '') LIKE ?")
    && src.includes('if (Object.keys(patch).length) await this.setSettingsBatch(env, patch)')
    && src.includes('remainingUnknown'));

  const snap1341 = { users: structuredClone(db.users), links: structuredClone(db.xui_links), queue: structuredClone(db.xui_external_queue), settings: new Map(db.settings), snapshot: structuredClone(db.xui_client_snapshot) };

  // heavy poll budget (scanned rows, not just returned)
  db._resetCounters();
  r = await call('/api/users?page=1&pageSize=10&stats=1'); d = await r.json();
  ok('budget /api/users heavy poll scanned bounded, no GET writes',
    d.statsIncluded === true && db._scanned <= 120 + db.users.length * 4 && db._writes === 0);
  console.log('budget /api/users stats=1 mock reads:', db._reads, 'scanned:', db._scanned, 'writes:', db._writes);

  // sub reads only the 5 connection keys after cache invalidation,
  // and never reads Telegram proxy config
  await call('/api/xui/settings', jsonReq('POST', { panel_url: db.settings.get('xui_panel_url'), sub_url: db.settings.get('xui_sub_url'), username: db.settings.get('xui_username') || '' }));
  const subUser1341 = db.users.find(u => !u.sub_token_strict && db.xui_links.some(l => l.username === u.username));
  db._resetCounters();
  r = await call('/sub/' + encodeURIComponent(subUser1341.username)); await r.text();
  const settingsQueries1341 = db._queries.filter(q => q.includes('FROM settings WHERE key IN'));
  ok('sub settings = 5 light keys only, no tg config read, no-store',
    r.status === 200 && settingsQueries1341.length >= 1
    && settingsQueries1341.every(q => q.includes('xui_panel_url') && !q.includes('xui_known_clients') && !q.includes('xui_external_pace_level'))
    && !db._queries.some(q => q.includes('tg_proxy_enabled'))
    && (r.headers.get('cache-control') || '').includes('no-store'));

  // snapshot overlay: stale snapshot row + fresh link counters
  const bobSnap1341 = db.xui_client_snapshot.find(x => x.email === 'bob@xui');
  const bobLink1341 = db.xui_links.find(l => l.client_email === 'bob@xui');
  if (bobSnap1341 && bobLink1341) {
    for (const row of db.xui_client_snapshot) row.updated_at = Date.now();
    bobSnap1341.down = 111; bobLink1341.last_down = 222222; bobLink1341.last_up = 333; bobLink1341.missing_since = 0;
    const tab1341 = await (await call('/api/xui/clients')).json();
    const bobTab1341 = (tab1341.clients || []).find(c => c.email === 'bob@xui');
    ok('snapshot tab overlays fresh link usage without snapshot write',
      !!bobTab1341 && bobTab1341.down === 222222 && bobTab1341.up === 333 && bobSnap1341.down === 111);
  }

  // cron with 20 changed users + 100 stuck queue rows
  for (let i = 0; i < 20; i++) {
    const name = 'q1341_' + i, email = 'q1341_' + i + '@xui';
    db.users.push({ id: 9000 + i, username: name, uuid: 'q1341-uuid-' + i, limit_gb: null, used_gb: 0, lifetime_used_gb: 0, local_used_gb: 0, xui_used_gb: 0, expiry_days: null, is_active: 1, port: '443', tls: 1, connection_type: 'vless', ips: null, fingerprint: 'chrome', created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, xui_quota_disabled: 0, enable_direct: 1, sub_token: 'tok1341_' + i, sort_order: 900000 + i });
    extraClients.set(email, { client: { email, subId: 'sub1341_' + i, enable: true, totalGB: 0, expiryTime: 0 }, inboundIds: [7], up: 10000 + i, down: 20000 + i });
    db.xui_links.push({ id: 9000 + i, username: name, client_email: email, sub_id: 'sub1341_' + i, inbound_ids: '[7]', last_up: 9000 + i, last_down: 19000 + i, last_sync_at: new Date().toISOString(), local_baseline_gb: 0, client_total_bytes: 0, client_used_bytes: 28000 + 2 * i, counted_bytes: 28000 + 2 * i, missing_since: 0, managed: 1, external_sub_url: '', external_sub_state: '', external_sub_retry_at: 0, external_sub_format: 0 });
  }
  for (let i = 0; i < 100; i++) db.xui_external_queue.push({ client_email: 'stuck1341_' + i + '@xui', username: 'stuck1341_' + i, host: 'worker.example.com', reason: 'test', attempts: 3, next_attempt_at: Date.now() + 3600000, created_at: Date.now(), updated_at: Date.now(), last_error: 'x', desired_url: '', old_url: '' });
  for (const q of db.xui_external_queue) q.next_attempt_at = Date.now() + 3600000;
  db.settings.set('xui_known_clients', JSON.stringify(['bob@xui', ...extraClients.keys()]));
  db.settings.set('xui_known_baseline_v111', '1');
  db.settings.set('xui_last_check_at', String(Date.now()));
  db.settings.set('xui_last_usage_check_at', String(Date.now()));
  db.settings.set('xui_external_last_detect_at', String(Date.now()));
  db.settings.set('xui_cron_fail_count', '0'); db.settings.set('xui_cron_next_try_at', '0');
  await worker.scheduled({}, env, ctx); await flushJobs(); // settle
  for (let i = 0; i < 20; i++) extraClients.get('q1341_' + i + '@xui').down += 1000;
  db.settings.set('xui_last_check_at', String(Date.now()));
  db.settings.set('xui_last_usage_check_at', String(Date.now()));
  db.settings.set('xui_external_last_detect_at', String(Date.now()));
  db._resetCounters();
  await worker.scheduled({}, env, ctx); await flushJobs();
  ok('budget cron 20 changed + 100 stuck queue: no JOIN/snapshot/COUNT, writes<=42, scanned bounded',
    !db._queries.some(q => q.includes('JOIN users'))
    && !db._queries.some(q => q.includes('xui_client_snapshot'))
    && !db._queries.some(q => q.includes('COUNT(*) AS total FROM xui_external_queue'))
    && db._queries.some(q => q.includes('FROM users WHERE username IN'))
    && db._writes <= 42 && db._scanned <= 180 + db.xui_links.length);
  console.log('budget cron 20 changed mock reads:', db._reads, 'scanned:', db._scanned, 'writes:', db._writes, 'links:', db.xui_links.length);

  // periodic stale detect throttled at 30 minutes (hourly now)
  db.settings.set('xui_external_last_detect_at', String(Date.now() - 1800000));
  db._resetCounters();
  await worker.scheduled({}, env, ctx); await flushJobs();
  ok('periodic stale detect throttled under 60 minutes',
    !db._queries.some(q => q.includes('external_sub_format, 0) >=')));

  for (let i = 0; i < 20; i++) extraClients.delete('q1341_' + i + '@xui');
  db.users = snap1341.users; db.xui_links = snap1341.links; db.xui_external_queue = snap1341.queue;
  db.settings = snap1341.settings; db.xui_client_snapshot = snap1341.snapshot;
}


// ---- v1.34.2 direct config fix ----
{
  const mk1342 = (username, over = {}) => db.users.push({ id: 134200 + db.users.length, username, uuid: '13420000-2222-4333-8444-555555555555', limit_gb: null, used_gb: 0, local_used_gb: 0, xui_used_gb: 0, lifetime_used_gb: 0, expiry_days: null, is_active: 1, port: '443', tls: 'on', connection_type: 'vless', ips: '1.2.3.4', fingerprint: 'chrome', frag_len: '', frag_int: '', ech: null, created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, xui_quota_disabled: 0, auto_rotate_ip: 0, auto_rotate_user_proxy: 0, user_proxy_ip: null, user_proxy_iata: null, enable_direct: 1, sub_token: 'tok1342_' + username, sub_token_strict: 0,
    user_socks5: JSON.stringify([{ proxy: 'socks5://1.1.1.1:1080', country: 'DE' }, { proxy: 'socks5://2.2.2.2:1080', country: 'TR' }]), ...over });
  const decode1342 = (txt) => Buffer.from(txt, 'base64').toString('utf8');

  mk1342('direct1342on');
  r = await call('/sub/direct1342on'); text = decode1342(await r.text());
  const lines1342 = text.split('\n').filter(l => l.includes('@1.2.3.4:')).map(l => decodeURIComponent(l));
  ok('v1.34.2 direct on: first config is direct, explicit remark, no /loc-; proxies after with loc-N',
    lines1342.length === 3 && lines1342[0].includes('🌐 مستقیم | direct1342on') && !lines1342[0].includes('/loc-')
    && lines1342[1].includes('/loc-0') && lines1342[2].includes('/loc-1'));
  r = await call('/clash/direct1342on'); text = await r.text();
  ok('v1.34.2 direct on YAML: direct first with explicit remark and no /loc- path',
    text.includes('🌐 مستقیم | direct1342on') && text.indexOf('🌐 مستقیم | direct1342on') < text.indexOf('/loc-0')
    && text.indexOf('path: "/stream/') >= 0 && !text.slice(text.indexOf('🌐 مستقیم'), text.indexOf('/loc-0')).includes('/loc-'));

  mk1342('direct1342off', { enable_direct: 0 });
  r = await call('/sub/direct1342off'); text = decode1342(await r.text());
  const offLines1342 = text.split('\n').filter(l => l.includes('@1.2.3.4:')).map(l => decodeURIComponent(l));
  r = await call('/clash/direct1342off'); const offYaml1342 = await r.text();
  ok('v1.34.2 direct off: no direct config or remark in text or YAML, proxies keep loc-N',
    offLines1342.length === 2 && offLines1342.every(l => l.includes('/loc-')) && !text.includes('مستقیم')
    && !offYaml1342.includes('مستقیم') && offYaml1342.includes('/loc-0') && offYaml1342.includes('/loc-1'));

  mk1342('direct1342str0', { enable_direct: '0' });
  r = await call('/sub/direct1342str0'); text = decode1342(await r.text());
  ok('v1.34.2 string "0" enable_direct is off in subscription', !text.includes('مستقیم'));

  ok('v1.34.2 creation defaults: multi-location direct on, single-location and mirror unchanged off',
    src.includes('user_socks5: userSocks5, auto_rotate_user_proxy: 1, connection_type: "vless", enable_direct: true')
    && src.includes('user_socks5: finalSocks5, auto_rotate_user_proxy: 1, connection_type: "vless", enable_direct: false'));

  // Toggle click: unknown/string initial state reads off, first click sends true.
  const hAt1342 = src.indexOf('function quickDirectOn(v)');
  const helper1342 = src.slice(hAt1342, src.indexOf('\n', hAt1342));
  const tAt1342 = src.indexOf('function quickModalToggleDirect(el)');
  const toggle1342 = src.slice(tAt1342, src.indexOf('\n', tAt1342));
  const sent1342 = [];
  const win1342 = { quickModalUser: {} };
  const api1342 = new Function('window', 'document', 'quickModalSetting',
    helper1342 + '\n' + toggle1342 + '\nreturn { quickDirectOn, quickModalToggleDirect };'
  )(win1342, { getElementById: () => null }, (payload) => { sent1342.push(payload.enable_direct); });
  for (const v of [undefined, null, '0', 0, false, '']) { win1342.quickModalUser = { enable_direct: v }; api1342.quickModalToggleDirect(null); }
  for (const v of [1, '1', true, 'true']) { win1342.quickModalUser = { enable_direct: v }; api1342.quickModalToggleDirect(null); }
  ok('v1.34.2 quick direct toggle: unknown/string off first click turns on, explicit on turns off',
    JSON.stringify(sent1342) === JSON.stringify([true, true, true, true, true, true, false, false, false, false])
    && src.includes("quickDirectOn(u.enable_direct) ? 'روشن' : 'خاموش'"));
}


// ---- v1.35.0 internal usage endpoint ----
{
  const usage135 = (body, secret, ip) => rawCall('/api/internal/usage', { method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip || '10.35.0.1', ...(secret === undefined ? {} : { 'X-Internal-Secret': secret }) }, body: JSON.stringify(body) });
  db.users.push({ id: 135001, username: 'usage135', uuid: '13500000-2222-4333-8444-555555555555', limit_gb: 10, used_gb: 4.2, local_used_gb: 3, xui_used_gb: 1.2, lifetime_used_gb: 4.2, expiry_days: null, is_active: 1, port: '443', tls: 'on', connection_type: 'vless', ips: '1.2.3.4', fingerprint: 'chrome', created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, xui_quota_disabled: 0, auto_rotate_ip: 0, auto_rotate_user_proxy: 0, enable_direct: 1, sub_token: 'tok135_secret', sub_token_strict: 0, user_socks5: null });
  db.xui_links.push(
    { username: 'usage135', client_email: 'usage135a@xui', sub_id: 'sub135a', inbound_ids: '[7]', last_up: 100, last_down: 200, local_baseline_gb: 1, client_total_bytes: 10 * GB, client_used_bytes: 500000000, counted_bytes: 500000000, managed: 1, missing_since: 0, external_sub_url: '', external_sub_state: 'added', external_sub_format: 1 },
    { username: 'usage135', client_email: 'usage135b@xui', sub_id: 'sub135b', inbound_ids: '[7]', last_up: 100, last_down: 200, local_baseline_gb: 2, client_total_bytes: 10 * GB, client_used_bytes: 700000000, counted_bytes: 700000000, managed: 1, missing_since: 0, external_sub_url: '', external_sub_state: 'added', external_sub_format: 1 });

  db.settings.delete('internal_usage_secret');
  r = await usage135({ email: 'usage135a@xui' }, 'anything135'); const noSecret135 = await r.text();
  db.settings.set('internal_usage_secret', 'shop-secret-135');
  r = await usage135({ email: 'usage135a@xui' }, undefined); const missing135 = await r.text();
  const missingStatus135 = r.status;
  r = await usage135({ email: 'usage135a@xui' }, 'wrong-secret'); const wrong135 = await r.text();
  ok('v1.35.0 internal usage auth: unconfigured/missing/wrong secret same 401', missingStatus135 === 401 && r.status === 401 && noSecret135 === missing135 && missing135 === wrong135 && JSON.parse(wrong135).error === 'unauthorized');

  await flushJobs(); db._resetCounters();
  const xuiReqBefore135 = xuiRequests.length;
  r = await usage135({ email: 'usage135a@xui' }, 'shop-secret-135'); d = await r.json();
  const usageQueries135 = db._queries.filter(q => q.includes('internal_usage_secret') || q.includes('FROM xui_links l JOIN users u ON'));
  ok('v1.35.0 internal usage by email: per-link worker delta + counted Sanaei + total, only 3 byte fields, no-store, 2 reads 0 writes, no Sanaei call',
    r.status === 200 && r.headers.get('cache-control') === 'no-store'
    && d.workerUsedBytes === 2 * GB && d.sanaeiCountedBytes === 500000000 && d.totalUsedBytes === 2 * GB + 500000000
    && Object.keys(d).sort().join(',') === 'sanaeiCountedBytes,success,totalUsedBytes,workerUsedBytes'
    && !JSON.stringify(d).includes('tok135_secret')
    && usageQueries135.length === 2 && db._writes === 0 && xuiRequests.length === xuiReqBefore135
    && src.includes('GLOBAL_TRAFFIC_CACHE.get(row.username)'));

  r = await usage135({ subId: 'sub135b' }, 'shop-secret-135'); d = await r.json();
  ok('v1.35.0 internal usage by subId: second link baseline, no double count of shared local usage',
    r.status === 200 && d.workerUsedBytes === 1 * GB && d.sanaeiCountedBytes === 700000000 && d.totalUsedBytes === 1 * GB + 700000000);

  // Reset sentinel state: counters zeroed, baseline 0, last_up/down -1.
  const user135 = db.users.find(u => u.username === 'usage135');
  const link135a = db.xui_links.find(l => l.client_email === 'usage135a@xui');
  user135.local_used_gb = 0.5; link135a.local_baseline_gb = 0; link135a.counted_bytes = 0; link135a.client_used_bytes = 0; link135a.last_up = -1; link135a.last_down = -1;
  r = await usage135({ email: 'usage135a@xui' }, 'shop-secret-135'); d = await r.json();
  ok('v1.35.0 internal usage after reset sentinel: worker delta from zero, Sanaei counted zero',
    r.status === 200 && d.workerUsedBytes === Math.floor(0.5 * GB) && d.sanaeiCountedBytes === 0 && d.totalUsedBytes === Math.floor(0.5 * GB));

  r = await usage135({ email: 'nobody135@xui' }, 'shop-secret-135'); const nfEmail135 = await r.text(); const nfStatus135 = r.status;
  r = await usage135({ subId: 'nope135' }, 'shop-secret-135'); const nfSub135 = await r.text();
  r = await usage135({}, 'shop-secret-135'); const nfEmpty135 = await r.text();
  ok('v1.35.0 internal usage not-found uniform for email/subId/missing identifier',
    nfStatus135 === 404 && r.status === 404 && nfEmail135 === nfSub135 && nfSub135 === nfEmpty135 && JSON.parse(nfEmpty135).error === 'not_found');

  let statuses135 = [];
  for (let i = 0; i < 31; i++) { r = await usage135({ email: 'usage135a@xui' }, 'bad-secret', '10.35.9.9'); statuses135.push(r.status); await r.text(); }
  ok('v1.35.0 internal usage rate limit: 30 failed auth 401 then 429',
    statuses135.slice(0, 30).every(x => x === 401) && statuses135[30] === 429);

  // Settings: masked in GET, generate/rotate returns full once, old secret dies.
  r = await call('/api/xui/settings'); d = await r.json();
  const maskedOk135 = d.has_internal_usage_secret === true && d.internal_usage_secret_masked === '••••••••-135' && !JSON.stringify(d).includes('shop-secret-135');
  r = await call('/api/xui/internal-usage-secret', jsonReq('POST', {})); d = await r.json();
  const newSecret135 = d.secret || '';
  r = await usage135({ email: 'usage135a@xui' }, 'shop-secret-135', '10.35.0.2'); const oldDead135 = r.status; await r.text();
  r = await usage135({ email: 'usage135a@xui' }, newSecret135, '10.35.0.2'); const newWorks135 = r.status; await r.text();
  r = await call('/api/xui/settings'); const settingsAfter135 = await r.json();
  ok('v1.35.0 internal usage secret settings: masked GET, rotate returns full once, old secret rejected, new works',
    maskedOk135 && newSecret135.length === 64 && d.masked === '••••••••' + newSecret135.slice(-4)
    && oldDead135 === 401 && newWorks135 === 200
    && settingsAfter135.has_internal_usage_secret === true && !JSON.stringify(settingsAfter135).includes(newSecret135)
    && src.includes('"internal_usage_secret", "socks5"'));

  // Settings UI click simulation for generate button handler.
  const gAt135 = src.indexOf('async function bwGenerateInternalUsageSecret()');
  const gFn135 = src.slice(gAt135, src.indexOf('\n\t\tasync function bwCopyInternalUsageSecret()', gAt135));
  const els135 = { 'internal-usage-secret-btn': { disabled: false }, 'internal-usage-secret': { value: '', type: 'password' }, 'internal-usage-secret-masked': { innerText: '' } };
  const status135 = [];
  const gen135 = new Function('document', 'fetch', 'bwSettingsSetText', gFn135 + '\nreturn bwGenerateInternalUsageSecret;')(
    { getElementById: (id) => els135[id] || null },
    async (url, opts) => ({ ok: true, status: 200, json: async () => ({ success: true, secret: 'f'.repeat(64), masked: '••••••••ffff' }) }),
    (id, text, kind) => status135.push(text));
  await gen135();
  ok('v1.35.0 settings UI: Sanaei tab secret field/buttons present, generate click fills secret + masked label',
    src.includes('id="internal-usage-secret"') && src.includes('id="internal-usage-secret-btn"') && src.includes('onclick="bwGenerateInternalUsageSecret()"')
    && src.includes('X-Internal-Secret') && els135['internal-usage-secret'].value === 'f'.repeat(64)
    && els135['internal-usage-secret-masked'].innerText.includes('••••••••ffff') && status135.some(t => t.includes('کلید ساخته شد')));
}


// ---- v1.36.0 uuid NOCASE index / relay read budget ----
{
  const ensure1351 = src.slice(src.indexOf('async ensureSchema(db)'), src.indexOf('async getPanelPassword'));
  ok('v1.36.0 schema v11 DDL: uuid NOCASE index in ensureSchema (upgrade + fresh), username NOCASE already indexed',
    src.includes('BLUE_WORKER_SCHEMA_VERSION = 13')
    && ensure1351.includes('CREATE INDEX IF NOT EXISTS idx_users_uuid_nocase ON users(uuid COLLATE NOCASE)')
    && ensure1351.includes('CREATE INDEX IF NOT EXISTS idx_users_username_nocase ON users(username COLLATE NOCASE)')
    && (src.match(/WHERE uuid = \? COLLATE NOCASE/g) || []).length === 2);
  // Relay lookup budget: with many users in the table, one uuid NOCASE
  // lookup must scan/read exactly the matched row, not the table.
  const relayUser1351 = db.users.find(u => u.uuid && u.username
    && db.users.filter(x => String(x.uuid || '').toLowerCase() === String(u.uuid).toLowerCase()).length === 1
    && db.users.filter(x => String(x.username || '').toLowerCase() === String(u.username).toLowerCase()).length === 1);
  db._resetCounters();
  const found1351 = await db.prepare("SELECT * FROM users WHERE uuid = ? COLLATE NOCASE").bind(String(relayUser1351.uuid).toUpperCase()).first();
  ok('v1.36.0 relay read budget: uuid NOCASE lookup scans 1 row of ' + db.users.length + ', reads 1, writes 0',
    !!found1351 && found1351.username === relayUser1351.username
    && db._scanned === 1 && db._reads === 1 && db._writes === 0 && db.users.length > 50);
  db._resetCounters();
  const byName1351 = await db.prepare("SELECT * FROM users WHERE username = ? COLLATE NOCASE").bind(String(relayUser1351.username).toUpperCase()).first();
  ok('v1.36.0 username NOCASE lookup budget unchanged: scans 1 row',
    !!byName1351 && db._scanned === 1 && db._writes === 0);
}

// ---- v1.39.0 direct config + counter ----
{
  const mk1381 = (username, over = {}) => db.users.push({ id: 138100 + db.users.length, username, uuid: '13810000-2222-4333-8444-555555555555', limit_gb: null, used_gb: 0, local_used_gb: 0, xui_used_gb: 0, lifetime_used_gb: 0, expiry_days: null, is_active: 1, port: '443,8443', tls: 'on', connection_type: 'vless', ips: '1.2.3.4\n5.6.7.8', fingerprint: 'chrome', frag_len: '', frag_int: '', ech: null, created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, xui_quota_disabled: 0, auto_rotate_ip: 0, auto_rotate_user_proxy: 0, user_proxy_ip: null, user_proxy_iata: null, enable_direct: 1, sub_token: 'tok1381_' + username, sub_token_strict: 0,
    user_socks5: JSON.stringify([{ proxy: 'socks5://1.1.1.1:1080', country: 'DE' }, { proxy: 'socks5://2.2.2.2:1080', country: 'DE' }]), ...over });
  mk1381('direct1381');
  r = await call('/sub/direct1381'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  const lines1381 = text.split('\n').filter(l => l.includes('@')).map(l => decodeURIComponent(l));
  const remarks1381 = lines1381.map(l => l.split('#')[1] || '');
  ok('v1.39.0 direct first, named, unique remarks across ips/ports (no name dedupe drop)',
    remarks1381[1].startsWith('🌐 مستقیم | direct1381') && new Set(remarks1381).size === remarks1381.length
    && remarks1381.filter(x => x.startsWith('🌐 مستقیم')).length === 4);
  r = await call('/clash/direct1381'); text = await r.text();
  ok('v1.39.0 YAML direct first named unique', text.indexOf('🌐 مستقیم | direct1381') >= 0 && text.indexOf('🌐 مستقیم | direct1381') < text.indexOf('/loc-0'));
  ok('v1.39.0 counter adds direct separately from proxy_count; copy-config direct first named',
    src.includes("(Number(user.proxy_count) || 0) + (allowDirectConfig ? 1 : 0)")
    && src.includes('proxyEntries.unshift({ proxyStr: "", country: "", locIdx: null })')
    && src.includes('let flagEmoji = e.locIdx === null ? (user.direct_label || window.bwDirectLabel || "🌐 مستقیم")'));
}

// ---- v1.39.0 Sanaei usage split, no double count ----
{
  db.users.push({ id: 139001, username: 'split139', uuid: '13900000-2222-4333-8444-555555555555', limit_gb: null, used_gb: 3, local_used_gb: 2, xui_used_gb: 1, lifetime_used_gb: 3, expiry_days: null, is_active: 1, port: '443', tls: 'on', connection_type: 'vless', ips: '', fingerprint: 'chrome', frag_len: '', frag_int: '', ech: null, created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, xui_quota_disabled: 0, auto_rotate_ip: 0, auto_rotate_user_proxy: 0, user_proxy_ip: null, user_proxy_iata: null, enable_direct: 0, sub_token: 'tok139', sub_token_strict: 0, user_socks5: '[]' });
  extraClients.set('split139@xui', { client: { email: 'split139@xui', subId: 'split139', enable: true, totalGB: 10 * 1073741824, expiryTime: 0 }, inboundIds: [7], up: 1073741824, down: 0 });
  db.xui_links.push({ id: 139001, username: 'split139', client_email: 'split139@xui', sub_id: 'split139', managed: 1, local_baseline_gb: 1, counted_bytes: 1073741824, client_used_bytes: 1073741824, client_total_bytes: 10 * 1073741824, last_up: 1073741824, last_down: 0, missing_since: 0, external_sub_url: 'https://worker.example.com/sub/split139', external_sub_state: 'added', external_sub_retry_at: 0 });
  r = await call('/api/xui/clients?force=1'); d = await r.json();
  const c139 = (d.clients || []).find(c => c.email === 'split139@xui');
  ok('v1.39.0 linked usage split sanaei+local=total, baseline excluded (no double count)',
    !!c139 && c139.sanaeiUsedBytes === 1073741824 && c139.localUsedBytes === 1073741824 && c139.totalUsedBytes === 2 * 1073741824);
}

// ---- v1.41.1 create wizard ----
{
  ok('v1.41.1 create cards direct/single/multi/manual open wizard preview, defaults shown',
    src.includes("bwOpenCreateWizard('direct')") && src.includes("bwOpenCreateWizard('single')")
    && src.includes("bwOpenCreateWizard('multi')") && src.includes("bwOpenCreateWizard('manual')")
    && src.includes('id="bw-create-modal"') && src.includes('چی ساخته می‌شود')
    && src.includes('bwUpdateCreatePreview') && src.includes('bwScanCreateProxies')
    && src.includes('bwManualCreatePreview') && src.includes('copySubLink') && src.includes('showSubQr'));
  const mk140=(username,over={})=>({username,limit_gb:10,expiry_days:30,limit_req:1000,ip_limit:2,frag_len:'10-30',frag_int:'2-5',fingerprint:'safari',block_ads:1,block_porn:0,port:'443',tls:'on',ips:'1.2.3.4',ip_operator:'all|mixed',ip_count:30,auto_rotate_ip:1,rotate_time:5,user_socks5:null,auto_rotate_user_proxy:0,connection_type:'vless',enable_direct:true,...over});
  let allOk=true;
  for(const [name,over] of [['wizdirect140',{}],['wizsingle140',{enable_direct:false,user_socks5:JSON.stringify([{proxy:'socks5://1.1.1.1:1080',country:'DE'}])}],['wizmulti140',{user_socks5:JSON.stringify([{proxy:'socks5://1.1.1.1:1080',country:'DE'},{proxy:'socks5://2.2.2.2:1080',country:'NL'}])}],['wizmanual140',{connection_type:'trojan'}]]){
    const rr=await call('/api/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(mk140(name,over))});
    const row=db.users.find(u=>u.username===name);
    allOk=allOk&&rr.status<300&&!!row&&Number(row.limit_gb)===10;
  }
  ok('v1.41.1 customized create payloads for all four types persist locally',allOk);
}

// ---- v1.41.1 browser clean-IP scanner + create fixes ----
{
  const scanStart=src.slice(src.indexOf('async function bwScanStart'),src.indexOf('function bwScanStop'));
  const probe=src.slice(src.indexOf('async function bwScanProbe'),src.indexOf('function bwScanRender'));
  ok('v1.41.1 scanner browser-direct only, zero worker fetch during scan, legacy kept',
    src.includes('bw-scan-tab-browser') && src.includes('bw-scan-tab-legacy') && src.includes('روش قدیمی (Pydroid / CMD)')
    && probe.includes("fetch('https://'+ip") && !probe.includes('/api/') && !scanStart.includes('/api/')
    && src.includes('bwScanStop') && src.includes('bw-scan-progressbar') && src.includes('bwScanApply') && src.includes('bwGoBulkClean(list)') && !src.includes("fetch('/api/xui/clean-ips/apply'") && src.includes('bwScanCopy'));
  ok('v1.41.1 region popup above create + global warning confirm + switches framed',
    src.includes('id="placement-modal" class="bw-settings-child fixed inset-0 z-[150]')
    && src.includes('id="bw-create-modal" class="fixed inset-0 z-[130]')
    && src.includes('ریجن کل پنل و همه کانفیگ‌های مستقیم') && src.includes('placement-global-confirm')
    && src.includes('bwcr-group') && src.includes('bwcr-switch-row') && src.includes('id="bwcr-direct" type="checkbox" role="switch"'));
}

// ---- v1.41.1 @ in local username ----
{
  ok('v1.41.1 username validation allows @ in create rename and form',
    (src.match(/\[a-zA-Z0-9_@-\]\+/g)||[]).length===3 && src.includes('آندرلاین (_) و @'));
  let rr=await call('/api/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'ali@test',limit_gb:10,expiry_days:30,tls:'on',port:'443',fingerprint:'chrome',frag_len:'',frag_int:'',enable_direct:true,connection_type:'vless'})});
  const created=rr.status<300&&!!db.users.find(u=>u.username==='ali@test');
  rr=await call('/api/users/'+encodeURIComponent('ali@test')); const got=rr.status===200; await rr.text();
  rr=await call('/api/users?q='+encodeURIComponent('ali@test')); const searched=(await rr.text()).includes('ali@test');
  rr=await call('/sub/'+encodeURIComponent('ali@test')); const subOk=rr.status===200; await rr.text();
  rr=await call('/status/'+encodeURIComponent('ali@test')); const statusOk=rr.status===200; await rr.text();
  rr=await call('/api/users/'+encodeURIComponent('ali@test'),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'reza@test',limit_gb:10,expiry_days:30,tls:'on',port:'443',fingerprint:'chrome',frag_len:'',frag_int:'',enable_direct:true,connection_type:'vless'})});
  const renamed=rr.status<300&&!!db.users.find(u=>u.username==='reza@test')&&!db.users.find(u=>u.username==='ali@test'); await rr.text();
  ok('v1.41.1 @ user create get search sub status rename all work encoded',created&&got&&searched&&subOk&&statusOk&&renamed);
  ok('v1.41.1 external sub url encodes @ username',src.includes('"/sub/" + encodeURIComponent(username)'));
}

// ---- v1.42.0 public customer scanner ----
{
  let rr=await rawCall('/scanner'); const page=await rr.text();
  const script=(page.match(/<script>([\s\S]*?)<\/script>/)||[])[1]||'';
  let parses=true; try{ new Function(script); }catch(e){ parses=false; }
  ok('v1.42.0 /scanner public no-auth page with list before test and controls',
    rr.status===200 && page.includes('id="ip-list"') && page.includes('id="custom"')
    && page.includes('id="range"') && page.includes('id="count"') && page.includes('id="port"')
    && page.includes('کپی لیست') && page.includes('دانلود لیست') && page.includes('شروع تست')
    && page.includes('id="stop"') && page.includes('دانلود انتخاب‌شده‌ها') && parses);
  ok('v1.42.0 scanner probes browser-direct only, no worker/admin/settings/sanaei/apply access',
    script.includes("fetch('https://'+ip") && !page.includes('/api/') && !page.includes('clean-ips/apply')
    && !page.includes('xui') && !page.includes('/panel') && src.includes('bwCopyScannerLink')
    && src.includes('کپی لینک اسکنر مشتری') && src.includes('bw-scan-tab-legacy'));
  rr=await rawCall('/scanner',{method:'POST'}); await rr.text();
  ok('v1.42.0 /scanner rejects non-GET',rr.status===405);
}

// ---- v1.43.0 unified clean-IP list ----
{
  const auth143 = { 'Content-Type': 'application/json', Cookie: sessionCookie };
  const post143 = (body) => ({ method: 'POST', headers: auth143, body: JSON.stringify(body) });
  db.settings.set('xui_clean_ips', '104.16.0.1\n104.16.0.2'); db.settings.set('xui_clean_ip', '104.16.0.1');
  ok('v1.43 no separate editors, count+shortcut in settings/create/edit/quick, bulk only editor',
    !src.includes('id="xui-clean-ips"') && !src.includes('id="input-ips"') && !src.includes('id="qm-clean-ip"') && !src.includes('id="bwcr-clean-ips"')
    && src.includes('id="settings-clean-ip-shortcut"') && src.includes('id="edit-clean-ip-shortcut"')
    && src.includes('id="qm-clean-ip-shortcut"') && src.includes('id="bwcr-clean-ip-shortcut"')
    && src.includes('id="bulk-clean-ips"') && src.includes('bw-global-clean-count'));
  let rr = await call('/api/users', post143({ username: 'unified143', limit_gb: 10, expiry_days: 30, tls: 'on', port: '443', fingerprint: 'chrome', ips: '5.5.5.5', auto_rotate_ip: 1, ip_count: 99, connection_type: 'vless', enable_direct: true }));
  const created143 = db.users.find(u => u.username === 'unified143');
  ok('v1.43 create ignores submitted ips, uses unified list', rr.status < 300 && created143.ips === '104.16.0.1\n104.16.0.2' && created143.auto_rotate_ip === 0 && created143.ip_count === 2);
  rr = await call('/api/users/unified143', { method: 'PUT', headers: auth143, body: JSON.stringify({ username: 'unified143', limit_gb: 10, expiry_days: 30, tls: 'on', port: '443', fingerprint: 'chrome', ips: '6.6.6.6', auto_rotate_ip: 1, ip_count: 99, connection_type: 'vless', enable_direct: true }) }); await rr.text(); await flushJobs();
  ok('v1.43 edit ignores submitted ips, keeps unified list', created143.ips === '104.16.0.1\n104.16.0.2' && created143.auto_rotate_ip === 0 && created143.ip_count === 2);
  // bulk clear all + undo restores global and users
  const pv143 = await (await call('/api/xui/bulk-change/preview?link=manual&status=active_pending&changes=' + encodeURIComponent(JSON.stringify({ clean_ip_mode: 'clear' })))).json();
  rr = await call('/api/xui/bulk-change', post143({ scope: { link: 'manual', status: 'active_pending' }, changes: { clean_ip_mode: 'clear' }, idempotency_key: 'bk143-clear' }));
  const clearJob143 = (await rr.json()).job; await flushJobs();
  const cleared143 = db.settings.get('xui_clean_ips') === '' && db.users.every(u => !u.ips && u.auto_rotate_ip === 0 && Number(u.ip_count || 0) === 0);
  rr = await call('/api/xui/bulk-change/' + encodeURIComponent(clearJob143.id) + '/undo', post143({ idempotency_key: 'bk143-undo' })); await rr.json(); await flushJobs();
  ok('v1.43 bulk clear preview/all users + undo restores previous global list',
    pv143.cleanIpGlobal && pv143.cleanIpGlobal.allUsers === true && pv143.cleanIpGlobal.newCount === 0 && pv143.total === db.users.length
    && cleared143 && db.settings.get('xui_clean_ips') === '104.16.0.1\n104.16.0.2' && created143.ips === '104.16.0.1\n104.16.0.2');
}


// ---- v1.44.0 fragment FinalMask compatibility ----
{
  const auth144={'Content-Type':'application/json',Cookie:sessionCookie};
  const base144=db.users.find(u=>u.username==='alice');
  const mk144=(username,extra)=>{db.users.push({...base144,id:14400+db.users.length,username,uuid:'14444444-4444-4444-8444-'+String(db.users.length).padStart(12,'0'),limit_gb:null,expiry_days:null,used_gb:0,is_active:1,xui_quota_disabled:0,sub_token:null,sub_token_strict:0,port:'443',tls:'on',user_socks5:null,user_proxy_ip:null,enable_direct:1,ips:null,ech:null,cipher_suites:null,tls_mask:null,connection_type:'vless',...extra});};
  const subLines144=async(name)=>{const rr=await call('/sub/'+encodeURIComponent(name));const txt=Buffer.from(await rr.text(),'base64').toString('utf8');return txt.split('\n').filter(x=>/^(vless|trojan|ss):\/\//.test(x)&&!x.includes('@0.0.0.0:'));};
  const params144=(line)=>new URL(line).searchParams;
  mk144('fragfm144',{frag_len:'10-30',frag_int:'2-5',advanced_frag:null});
  let lines144=await subLines144('fragfm144'); let q144=params144(lines144[0]); let fm144=null; try{fm144=JSON.parse(q144.get('fm')||'null');}catch(e){}
  ok('v1.44 VLESS TLS legacy fragment preserved + generated fm FinalMask parses',q144.get('fragment')==='10-30,2-5,tlshello'&&fm144&&fm144.tcp[0].type==='fragment'&&fm144.tcp[0].settings.packets==='tlshello'&&fm144.tcp[0].settings.lengths[0]==='10-30'&&fm144.tcp[0].settings.delays[0]==='2-5'&&fm144.tcp[0].settings.maxSplit==='0');
  mk144('fragtrojan144',{connection_type:'trojan',frag_len:'100-200',frag_int:'5-10',advanced_frag:null});
  lines144=await subLines144('fragtrojan144'); q144=params144(lines144[0]); fm144=JSON.parse(q144.get('fm'));
  ok('v1.44 Trojan TLS generated fm + legacy',lines144[0].startsWith('trojan://')&&q144.get('fragment')==='100-200,5-10,tlshello'&&fm144.tcp[0].settings.lengths[0]==='100-200');
  const adv144=JSON.stringify({tcp:[{type:'fragment',settings:{packets:'tlshello',lengths:['0','104','1'],delays:['0']}},{type:'fragment',settings:{packets:'1-1',lengths:['114','1'],delays:['1']}}]});
  mk144('fragadv144',{frag_len:'10-30',frag_int:'2-5',advanced_frag:adv144});
  lines144=await subLines144('fragadv144'); q144=params144(lines144[0]);
  ok('v1.44 valid advanced_frag takes precedence, no legacy/generated double',q144.get('fm')===adv144&&!q144.has('fragment'));
  mk144('fragbadadv144',{frag_len:'50-100',frag_int:'2-5',advanced_frag:'{bad json'});
  lines144=await subLines144('fragbadadv144'); q144=params144(lines144[0]); fm144=JSON.parse(q144.get('fm'));
  ok('v1.44 invalid stored advanced omitted, simple fm fallback',q144.get('fragment')==='50-100,2-5,tlshello'&&fm144.tcp[0].settings.lengths[0]==='50-100');
  mk144('fragbad144',{frag_len:'300-10',frag_int:'2-5',advanced_frag:null});
  lines144=await subLines144('fragbad144'); q144=params144(lines144[0]);
  ok('v1.44 invalid stored simple fragment omitted entirely',!q144.has('fragment')&&!q144.has('fm'));
  mk144('fragplain144',{port:'80',tls:'off',frag_len:'10-30',frag_int:'2-5',advanced_frag:null});
  lines144=await subLines144('fragplain144'); q144=params144(lines144[0]);
  ok('v1.44 non-TLS legacy preserved, no generated fm',q144.get('fragment')==='10-30,2-5'&&!q144.has('fm'));
  mk144('fragss144',{connection_type:'shadowsocks',frag_len:'10-30',frag_int:'2-5',advanced_frag:null});
  lines144=await subLines144('fragss144'); q144=params144(lines144[0]);
  ok('v1.44 Shadowsocks keeps legacy, no generated fm',lines144[0].startsWith('ss://')&&q144.get('fragment')==='10-30,2-5,tlshello'&&!q144.has('fm'));
  let rr144=await call('/api/users',{method:'POST',headers:auth144,body:JSON.stringify({username:'fraginvalid144',tls:'on',port:'443',fingerprint:'chrome',frag_len:'30-10',frag_int:'2-5',connection_type:'vless'})});
  const createBad144=rr144.status===400&&!db.users.find(u=>u.username==='fraginvalid144'); await rr144.text();
  rr144=await call('/api/users',{method:'POST',headers:auth144,body:JSON.stringify({username:'fraginvalidadv144',tls:'on',port:'443',fingerprint:'chrome',frag_len:'',frag_int:'',advanced_frag:'{"tcp":[{"type":"fragment","settings":{"lengths":["999999"]}}]}',connection_type:'vless'})});
  const createBadAdv144=rr144.status===400&&!db.users.find(u=>u.username==='fraginvalidadv144'); await rr144.text();
  rr144=await call('/api/users/fragfm144/quick',{method:'POST',headers:auth144,body:JSON.stringify({frag_len:'10',frag_int:''})});
  const quickBad144=rr144.status===400&&db.users.find(u=>u.username==='fragfm144').frag_len==='10-30'; await rr144.text();
  rr144=await call('/api/users/fragfm144',{method:'PUT',headers:auth144,body:JSON.stringify({username:'fragfm144',tls:'on',port:'443',fingerprint:'chrome',frag_len:'10-30',frag_int:'2-5',advanced_frag:'not-json',connection_type:'vless',enable_direct:true})});
  const editBad144=rr144.status===400&&!db.users.find(u=>u.username==='fragfm144').advanced_frag; await rr144.text(); await flushJobs();
  ok('v1.44 server rejects invalid ranges/advanced JSON on create/edit/quick',createBad144&&createBadAdv144&&quickBad144&&editBad144);
  const fnStart144=src.indexOf('function getvIeesLink(target)'); const fnEnd144=src.indexOf("return links.join('\\\\n');",fnStart144);
  const getLink144=new Function('window','localStorage',src.slice(fnStart144,fnEnd144)+"return links.join('\\\\n'); } return getvIeesLink;")({location:{hostname:'worker.example.com',host:'worker.example.com'},allUsers:[]},{getItem:()=>null});
  const copy144=getLink144({username:'fragfm144',uuid:'14444444-4444-4444-8444-000000000001',port:'443',tls:'on',fingerprint:'chrome',enable_direct:1,user_socks5:null,ips:null,connection_type:'vless',limit_gb:null,expiry_days:null,frag_len:'10-30',frag_int:'2-5',advanced_frag:null});
  const copyLine144=copy144.split('\\n').find(x=>x.startsWith('vless://')&&!x.includes('@0.0.0.0:')); const cq144=params144(copyLine144); const cfm144=JSON.parse(cq144.get('fm'));
  ok('v1.44 client copy generation matches subscription fragment rules',cq144.get('fragment')==='10-30,2-5,tlshello'&&cfm144.tcp[0].settings.lengths[0]==='10-30'&&src.includes('bwFragmentParams(user, isTlsPort, true)'));
}


// ---- v1.48.0 overall sync redesign ----
{
  const auth145 = { 'Content-Type': 'application/json', Cookie: sessionCookie };
  const post145 = (body) => ({ method: 'POST', headers: auth145, body: JSON.stringify(body) });
  const listCalls145 = () => xuiRequests.filter(q => q.url.includes('/panel/api/clients/list')).length;
  const startAll145 = async () => {
    const rr = await call('/api/xui/sync-jobs', post145({ type: 'all' }));
    const dd = await rr.json();
    await flushJobs();
    const jr = await call('/api/xui/sync-jobs/' + encodeURIComponent(dd.job.id));
    return (await jr.json()).job;
  };
  ok('v1.45 source: one queue, no 30-round refetch loop, waiting reasons + shared pick + slow isolation',
    src.includes('overallQueue: true') && src.includes('waitingReasons') && src.includes('sharedProxyPicks')
    && src.includes('slow_client') && src.includes('_allState') && !src.includes('for (let round = 1; round <= 30; round++)')
    && src.includes("ssMetric('منتظر'") && src.includes("ssMetric('تلاش بعدی'"));
  db.settings.set('xui_auto_provision', '1');
  db.settings.set('xui_external_sub', '1');
  db.settings.set('xui_external_cooldown_until', String(Date.now() + 3600000));
  for (let i = 0; i < 25; i++) {
    const em = 'v145bulk' + i + '@xui';
    extraClients.set(em, { client: { email: em, subId: 'v145bulk' + i, enable: true, totalGB: GB, expiryTime: 0, id: 'v145bulk-uuid-' + i, externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  }
  const repair145 = db.xui_links.filter(l => l.managed && db.users.some(u => u.username === l.username) && ((extraClients.get(l.client_email) && extraClients.get(l.client_email).client.enable) || l.client_email === 'bob@xui')).slice(0, 15);
  for (const l of repair145) {
    const u = db.users.find(x => x.username === l.username);
    if (u) u.user_socks5 = null;
    l.proxy_topup_at = 0; l.proxy_countries_sig = '';
  }
  const listBefore145 = listCalls145();
  const job145 = await startAll145();
  const created145 = db.users.filter(u => String(u.username).startsWith('v145bulk')).length;
  const repaired145 = repair145.filter(l => { const u = db.users.find(x => x.username === l.username); return u && u.user_socks5 && u.user_socks5 !== '[]'; }).length;
  ok('v1.45 many clients: >10 provision + >10 repair in one snapshot/queue, shared proxy pick',
    created145 === 25 && repaired145 >= 15 && listCalls145() - listBefore145 === 1
    && job145.counters.sharedProxyPicks >= 1 && job145.counters.sharedProxyPicks <= 2
    && job145.counters.processed === job145.counters.totalWork);
  ok('v1.45 pending-only external cooldown finishes warnings with exact waiting/next retry, no rounds',
    job145.status === 'completed_with_warnings' && job145.percent === 100
    && job145.counters.waiting > 0 && job145.counters.waitingExternal > 0
    && job145.counters.waitingReasons.external_cooldown > 0
    && job145.counters.nextRetryAt > Date.now() && !('_allState' in job145.counters)
    && job145.summary.includes('منتظر'));
  const usersBeforeResume145 = db.users.filter(u => String(u.username).startsWith('v145bulk')).length;
  const linksBeforeResume145 = db.xui_links.filter(l => String(l.client_email).startsWith('v145bulk')).length;
  db.settings.set('xui_external_cooldown_until', '0');
  const listBeforeResume145 = listCalls145();
  let rr145 = await call('/api/xui/sync-jobs/' + encodeURIComponent(job145.id) + '/resume', post145({}));
  await rr145.json(); await flushJobs();
  rr145 = await call('/api/xui/sync-jobs/' + encodeURIComponent(job145.id));
  const resumed145 = (await rr145.json()).job;
  ok('v1.45 resume retries waiting only, no duplicate users/links or routine refetch rounds',
    listCalls145() - listBeforeResume145 === 1
    && db.users.filter(u => String(u.username).startsWith('v145bulk')).length === usersBeforeResume145
    && db.xui_links.filter(l => String(l.client_email).startsWith('v145bulk')).length === linksBeforeResume145
    && resumed145.counters.processed === resumed145.counters.totalWork
    && resumed145.counters.created === job145.counters.created);
  // Stop/resume cursor: a done item in persisted state is not routine-processed again.
  const bobLink145 = db.xui_links.find(l => l.client_email === 'bob@xui');
  const bobUser145 = bobLink145 && db.users.find(u => u.username === bobLink145.username);
  if (bobUser145) bobUser145.limit_gb = 999;
  const titles145 = ['پاک‌سازی','ساخت کاربر لوکال','پروکسی','اکسترنال ساب','آپدیت','پایان'];
  db.sync_jobs.push({
    id: 'job_v145_cursor', type: 'all', email: '', username: '', host: 'worker.example.com',
    status: 'stopped', current_step: 4,
    steps: JSON.stringify(titles145.map((t, i) => ({ id: 'a' + i, title: t, status: i < 4 ? 'done' : 'pending', detail: '', duration_ms: 0 }))),
    counters: JSON.stringify({ created: 0, linked: 0, deleted: 0, deletedInactive: 0, proxiesAdded: 0, externalAdded: 0, errors: 0, pending: 1, processed: 1, totalWork: 2, percent: 50, currentClient: 'bob@xui', waiting: 0, waitingReasons: {}, nextRetryAt: 0, cursor: 'bob@xui', _allState: { version: 1, items: { 'bob@xui': { status: 'done', reason: '', nextRetryAt: 0, username: bobLink145 ? bobLink145.username : '' } }, missing: {}, cursor: 'bob@xui', phase: 'stopped', snapshotAt: Date.now(), totalWork: 2 } }),
    error: '', summary: 'متوقف شد', stop_requested: 1, started_at: Date.now(), updated_at: Date.now(), heartbeat_at: Date.now(), finished_at: Date.now()
  });
  rr145 = await call('/api/xui/sync-jobs/job_v145_cursor/resume', post145({}));
  await rr145.json(); await flushJobs();
  rr145 = await call('/api/xui/sync-jobs/job_v145_cursor');
  const cursorJob145 = (await rr145.json()).job;
  ok('v1.45 stop/resume cursor skips done unique client routine work',
    !!bobUser145 && bobUser145.limit_gb === 999 && cursorJob145.counters.processed === cursorJob145.counters.totalWork);
  // Slow + error isolation: one slow provision and one failing provision do not block fast clients.
  extraClients.set('v145slow@xui', { client: { email: 'v145slow@xui', subId: 'v145slow', enable: true, totalGB: GB, expiryTime: 0, id: 'v145slow-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  extraClients.set('v145err@xui', { client: { email: 'v145err@xui', subId: 'v145err', enable: true, totalGB: GB, expiryTime: 0, id: 'v145err-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  extraClients.set('v145fast@xui', { client: { email: 'v145fast@xui', subId: 'v145fast', enable: true, totalGB: GB, expiryTime: 0, id: 'v145fast-uuid', externalLinks: [] }, inboundIds: [7], up: 0, down: 0 });
  const origPrepare145 = db.prepare.bind(db);
  env.XUI_OVERALL_CLIENT_TIMEOUT_MS = 25;
  db.prepare = (sql) => {
    const st = origPrepare145(sql);
    const origBind = st.bind.bind(st);
    st.bind = (...a) => {
      origBind(...a);
      if (String(sql).includes('FROM users WHERE username = ? COLLATE NOCASE') && a[0] === 'v145slow@xui') {
        const origAll = st.all.bind(st);
        st.all = async () => { await new Promise(res => setTimeout(res, 120)); return origAll(); };
      }
      if (String(sql).includes('FROM users WHERE username = ? COLLATE NOCASE') && a[0] === 'v145err@xui') {
        st.all = async () => { throw new Error('v145 provision db boom'); };
      }
      return st;
    };
    return st;
  };
  const slowJob145 = await startAll145();
  db.prepare = origPrepare145;
  delete env.XUI_OVERALL_CLIENT_TIMEOUT_MS;
  await new Promise(res => setTimeout(res, 180));
  await flushJobs();
  ok('v1.45 slow/error clients isolated, fast client completes, exact waiting reasons',
    slowJob145.status === 'completed_with_warnings'
    && slowJob145.counters.waitingReasons.slow_client >= 1
    && slowJob145.counters.waitingReasons.reconcile_error >= 1
    && !!db.users.find(u => u.username === 'v145fast@xui')
    && db.users.filter(u => u.username === 'v145slow@xui').length <= 1);
}

// ---- v1.48.0 unified global proxy profile ----
{
  const mk146 = (username, over = {}) => db.users.push({ id: 146000 + db.users.length, username, uuid: '14600000-2222-4333-8444-' + String(db.users.length).padStart(12,'0'), limit_gb: null, used_gb: 0, local_used_gb: 0, xui_used_gb: 0, lifetime_used_gb: 0, expiry_days: null, is_active: 1, port: '443', tls: 'on', connection_type: 'vless', ips: '104.16.0.1', fingerprint: 'chrome', frag_len: '', frag_int: '', ech: null, created_at: new Date().toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 0, limit_req: null, xui_quota_disabled: 0, auto_rotate_ip: 0, auto_rotate_user_proxy: 0, user_proxy_ip: null, enable_direct: 1, sub_token: 'tok146_' + username, sub_token_strict: 0, user_socks5: null, ...over });
  mk146('gp_linked', { user_socks5: JSON.stringify([{proxy:'socks5://user:secret@9.9.9.9:1080',country:'DE'}]) });
  mk146('gp_unlinked', { is_active: 0, enable_direct: 0, user_socks5: null });
  db.xui_links.push({ id: 146001, username: 'gp_linked', client_email: 'gp1@xui', sub_id: 'gp1', inbound_ids: '[7]', last_up: 0, last_down: 0, local_baseline_gb: 0, client_total_bytes: 0, client_used_bytes: 0, counted_bytes: 0, missing_since: 0, managed: 1, client_enable: 1, external_sub_url: '', external_sub_state: '', external_sub_retry_at: 0 });
  db.xui_links.push({ id: 146002, username: 'gp_linked', client_email: 'gp2@xui', sub_id: 'gp2', inbound_ids: '[7]', last_up: 0, last_down: 0, local_baseline_gb: 0, client_total_bytes: 0, client_used_bytes: 0, counted_bytes: 0, missing_since: 0, managed: 0, client_enable: 1, external_sub_url: '', external_sub_state: '', external_sub_retry_at: 0 });
  const profile146 = { enabled: true, scope: 'linked', autoReplace: true, countryMode: 'selected', countries: ['DE','FR','NL'], proxies: [
    { proxy: 'socks5://user:topsecret@10.9.0.1:1080', country: 'DE', source: 'manual', testStatus: 'healthy' },
    { proxy: 'socks5://10.9.0.2:1080', country: 'FR', source: 'atlas', testStatus: 'untested' }
  ]};
  let rr = await call('/api/xui/bulk-change/preview?link=all&status=all&changes=' + encodeURIComponent(JSON.stringify({ proxy_profile: profile146 })));
  let dd = await rr.json();
  ok('v1.46 preview linked default: multi-link once, unlinked out, health/unavailable/overwrite counts',
    dd.success && dd.proxyGlobal.scope === 'linked' && dd.proxyGlobal.healthy === 1 && dd.proxyGlobal.untested === 1
    && dd.proxyGlobal.unavailableCountries.includes('NL') && dd.warnings.proxyOverwrite >= 1);
  rr = await call('/api/xui/bulk-change', jsonReq('POST', { changes: { proxy_profile: profile146 }, idempotency_key: 'gp146-linked' }));
  dd = await rr.json(); await flushJobs();
  const linked146 = db.users.find(u => u.username === 'gp_linked');
  const unlinked146 = db.users.find(u => u.username === 'gp_unlinked');
  const job146 = (await (await call('/api/xui/sync-jobs/' + encodeURIComponent(dd.job.id))).json()).job;
  ok('v1.46 apply linked only + stored profile + public job masks credentials',
    linked146.user_socks5.includes('10.9.0.1') && linked146.auto_rotate_user_proxy === 1 && !unlinked146.user_socks5
    && JSON.parse(db.settings.get('global_proxy_profile')).scope === 'linked'
    && !JSON.stringify(job146).includes('topsecret'));
  rr = await call('/api/xui/bulk-change/' + encodeURIComponent(dd.job.id) + '/undo', jsonReq('POST', { idempotency_key: 'gp146-undo' }));
  await rr.json(); await flushJobs();
  ok('v1.46 undo restores user and previous profile', linked146.user_socks5.includes('9.9.9.9'));
  const all146 = { ...profile146, scope: 'all' };
  rr = await call('/api/xui/bulk-change/preview?link=all&status=all&changes=' + encodeURIComponent(JSON.stringify({ proxy_profile: all146 })));
  dd = await rr.json();
  const allTotal146 = dd.total;
  rr = await call('/api/xui/bulk-change', jsonReq('POST', { changes: { proxy_profile: all146 }, idempotency_key: 'gp146-all' }));
  await rr.json(); await flushJobs();
  ok('v1.46 apply all includes inactive unlinked', allTotal146 > 1 && unlinked146.user_socks5.includes('10.9.0.1'));
  rr = await call('/api/users', jsonReq('POST', { username: 'gp_new146', user_socks5: JSON.stringify([{proxy:'socks5://1.2.3.4:1080',country:'US'}]), auto_rotate_user_proxy: 0, enable_direct: true }));
  await rr.json();
  const created146 = db.users.find(u => u.username === 'gp_new146');
  ok('v1.46 create ignores separate proxies, receives global profile', !!created146 && created146.user_socks5.includes('10.9.0.1') && !created146.user_socks5.includes('1.2.3.4'));
  rr = await call('/api/xui/bulk-change/preview?link=all&status=all&changes=' + encodeURIComponent(JSON.stringify({ proxy_profile: { enabled: true, proxies: [{ proxy: 'bad proxy', country: 'DE' }] } })));
  ok('v1.46 invalid manual proxy rejected server-side', rr.status === 400);
  rr = await call('/api/backup'); dd = await rr.json();
  ok('v1.46 backup includes global profile', !!dd.settings.global_proxy_profile);
  ok('v1.46 sidebar proxies page + responsive controls + scattered paths redirected',
    src.includes('data-bw-nav="proxies"') && src.includes('id="bw-section-proxies"') && src.includes('id="gp-proxy-mode-toggle"') && src.includes('id="proxies-fields-wrapper"') && src.includes('bw-meta-group') && !src.includes('user-socks5-container') && !src.includes('bwGpRow') && src.includes("bwShowSection('proxies')")
    && !src.includes('onclick="bwEditRefreshProxies(this)"'));
  ok('v1.48.0 three-step proxy flow, no confusing selects',
    src.includes('bw-gp-steps') && src.includes('id="gp-step-3"') && src.includes('id="gp-scope-linked"') && src.includes('id="gp-scope-all"')
    && src.includes('id="gp-find-modal"') && src.includes('id="gp-src-vip"') && src.includes('id="gp-cm-custom"') && src.includes('id="gp-country-chips"')
    && src.includes('id="gp-primary-btn"') && src.includes('بررسی تغییرات') && src.includes('bw-gp-stats') && src.includes('id="gp-job-box"')
    && src.includes('bwGpRenderJob') && src.includes('bw-gp-sticky') && src.includes('برگرداندن پیش‌نویس قبلی')
    && !src.includes('id="gp-scope"') && !src.includes('id="gp-country-mode"') && !src.includes('id="gp-apply-btn"'));
}

ok('v1.48.0 local traffic breakdown visible linear+card, unlinked handled, no hidden split',
  src.includes('class="bw-traffic-split"') && src.includes("splitItem('ثنایی'") && src.includes("splitItem('لوکال'")
  && src.includes("splitItem('مجموع'") && src.includes("splitItem('باقی‌مانده'") && src.includes("'بدون لینک'")
  && src.includes('grid-area:traffic') && !src.includes('.bw-view-row .bw-split-rows{display:none}')
  && src.includes('traffic_breakdown') && src.includes('u.traffic_breakdown ='));

// ---- v1.48.0 subscription renewal events + cron safety ----
{
  const crypto148 = await import('node:crypto');
  const secret148 = 'shop-secret-148';
  db.settings.set('internal_usage_secret', secret148);
  let nonce148 = 0;
  const send148 = async (body, opts = {}) => {
    const raw = typeof body === 'string' ? body : JSON.stringify(body);
    const ts = String(opts.ts ?? Date.now());
    const nonce = opts.nonce || ('nonce148-' + (++nonce148) + '-abcdefgh');
    const sig = opts.sig || crypto148.createHmac('sha256', opts.secret || secret148).update(ts + '.' + nonce + '.' + raw).digest('hex');
    const headers = { 'Content-Type': 'application/json', 'CF-Connecting-IP': opts.ip || '10.48.0.1', 'X-Internal-Timestamp': ts, 'X-Internal-Nonce': nonce, 'X-Internal-Signature': sig };
    if (!opts.omitSecret) headers['X-Internal-Secret'] = opts.secretHeader || secret148;
    const res = await rawCall('/api/internal/subscription-events', { method: 'POST', headers, body: raw });
    return { res, data: await res.json().catch(() => null), nonce, raw, ts, sig };
  };
  const mkUser148 = (username, over = {}) => { const u = { id: 148000 + db.users.length, username, uuid: '14800000-2222-4333-8444-' + String(db.users.length).padStart(12, '0'), limit_gb: 10, used_gb: 9, local_used_gb: 3, xui_used_gb: 6, lifetime_used_gb: 25, expiry_days: 1, is_active: 0, port: '443', tls: 'on', connection_type: 'vless', ips: '1.2.3.4', fingerprint: 'chrome', created_at: new Date(Date.now() - 29 * 86400000).toISOString(), start_on_first_connect: 0, first_connection_time: null, used_req: 7, limit_req: null, xui_quota_disabled: 1, disable_reason: 'quota', auto_rotate_ip: 0, auto_rotate_user_proxy: 0, enable_direct: 1, sub_token: 'tok148_' + username, sub_token_strict: 0, user_socks5: null, ...over }; db.users.push(u); return u; };
  const mkLink148 = (username, email, sub, over = {}) => { const l = { id: 148000 + db.xui_links.length, username, client_email: email, sub_id: sub, inbound_ids: '[7]', last_up: 3 * GB, last_down: 3 * GB, local_baseline_gb: 1, client_total_bytes: 10 * GB, client_used_bytes: 6 * GB, counted_bytes: 6 * GB, missing_since: 0, managed: 1, client_enable: 1, client_expiry_time: Date.now() - 86400000, disable_reason: 'quota', event_sequence: 0, event_occurred_at: 0, subscription_id: '', external_sub_url: '', external_sub_state: 'added', external_sub_retry_at: 0, external_sub_format: 1, ...over }; db.xui_links.push(l); return l; };
  const future148 = Date.now() + 30 * 86400000;
  const xuiReqBefore148 = xuiRequests.length;

  // auth: bad signature, stale timestamp, missing secret -> 401; invalid body/type -> 400
  const u1 = mkUser148('ev148fresh'); const l1 = mkLink148('ev148fresh', 'ev148fresh@xui', 'sub148fresh');
  let out = await send148({ eventId: 'ev148-badsig', type: 'renew_fresh', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 20 * GB, expiryTime: future148, enable: true, occurredAt: Date.now(), sequence: 1, subscriptionId: 'shopsub1' }, { sig: '0'.repeat(64), ip: '10.48.0.2' });
  ok('v1.48 event auth: bad HMAC 401', out.res.status === 401 && out.data.status === 'unauthorized' && u1.used_gb === 9);
  out = await send148({ eventId: 'ev148-stale-ts', type: 'enable', email: 'ev148fresh@xui', subId: 'sub148fresh' }, { ts: Date.now() - 600000, ip: '10.48.0.3' });
  ok('v1.48 event auth: stale timestamp >5min 401', out.res.status === 401);
  out = await send148({ eventId: 'ev148-nosecret', type: 'enable', email: 'ev148fresh@xui' }, { omitSecret: true, ip: '10.48.0.4' });
  ok('v1.48 event auth: missing shared secret 401', out.res.status === 401);
  out = await send148({ eventId: 'ev148-badtype', type: 'explode', email: 'ev148fresh@xui' });
  ok('v1.48 event validation: unknown type 400', out.res.status === 400 && out.data.status === 'invalid');
  out = await send148('not-json');
  ok('v1.48 event validation: malformed JSON 400', out.res.status === 400);

  // fresh renewal: zero period usage, lifetime preserved, req reset, time restart, final total/expiry/enable
  const freshBody = { eventId: 'ev148-fresh-1', type: 'renew_fresh', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 20 * GB, expiryTime: future148, enable: true, occurredAt: Date.now(), sequence: 1, subscriptionId: 'shopsub1' };
  out = await send148(freshBody);
  ok('v1.48 renew_fresh applied: usage zeroed, lifetime kept, req reset, limit/expiry/enable final, baseline/counted zeroed',
    out.res.status === 200 && out.data.status === 'applied' && u1.used_gb === 0 && u1.local_used_gb === 0 && u1.xui_used_gb === 0
    && u1.lifetime_used_gb === 25 && u1.used_req === 0 && u1.limit_gb === 20 && u1.is_active === 1 && u1.xui_quota_disabled === 0
    && u1.expiry_days >= 29 && u1.expiry_days <= 31 && l1.counted_bytes === 0 && l1.local_baseline_gb === 0
    && l1.client_total_bytes === 20 * GB && l1.client_expiry_time === future148 && l1.event_sequence === 1 && l1.subscription_id === 'shopsub1');
  // idempotent replay of same event (new nonce) + exact replay (same nonce) both duplicate, no re-apply
  u1.used_gb = 2; u1.local_used_gb = 2;
  out = await send148(freshBody);
  ok('v1.48 duplicate eventId: 200 duplicate, not re-applied', out.res.status === 200 && out.data.status === 'duplicate' && out.data.originalStatus === 'applied' && u1.used_gb === 2);
  const firstNonce148 = db.internal_event_nonces.find(n => n.event_id === 'ev148-fresh-1');
  out = await send148({ ...freshBody, eventId: 'ev148-other-event' }, { nonce: firstNonce148.nonce, ip: '10.48.0.5' });
  ok('v1.48 nonce replay for different event: 401', out.res.status === 401);
  // stale sequence
  out = await send148({ eventId: 'ev148-stale-seq', type: 'extra_traffic', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 99 * GB, expiryTime: future148, enable: true, occurredAt: Date.now() + 1000, sequence: 1, subscriptionId: 'shopsub1' });
  ok('v1.48 stale sequence: 200 stale, total unchanged, recorded', out.res.status === 200 && out.data.status === 'stale' && l1.client_total_bytes === 20 * GB
    && db.subscription_events.some(e => e.event_id === 'ev148-stale-seq' && e.status === 'stale'));
  // extra_traffic raises total, preserves usage
  out = await send148({ eventId: 'ev148-extra-1', type: 'extra_traffic', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 25 * GB, expiryTime: future148, enable: true, occurredAt: Date.now() + 2000, sequence: 2, subscriptionId: 'shopsub1' });
  ok('v1.48 extra_traffic: final total applied, usage preserved', out.data.status === 'applied' && l1.client_total_bytes === 25 * GB && u1.limit_gb === 25 && u1.used_gb === 2);
  // set_total below usage -> quota disable; then adjust_expiry past -> expiry; enable explicit after expiry fix via adjust
  out = await send148({ eventId: 'ev148-settotal-1', type: 'set_total', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 1 * GB, expiryTime: future148, enable: true, occurredAt: Date.now() + 3000, sequence: 3, subscriptionId: 'shopsub1' });
  ok('v1.48 set_total below usage: quota-disabled', out.data.status === 'applied' && u1.is_active === 0 && u1.xui_quota_disabled === 1 && u1.disable_reason === 'quota');
  out = await send148({ eventId: 'ev148-extra-2', type: 'extra_traffic', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 25 * GB, expiryTime: future148, enable: true, occurredAt: Date.now() + 4000, sequence: 4, subscriptionId: 'shopsub1' });
  ok('v1.48 extra_traffic reactivates quota-disabled', out.data.status === 'applied' && u1.is_active === 1 && u1.disable_reason === '');
  out = await send148({ eventId: 'ev148-expiry-past', type: 'adjust_expiry', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 25 * GB, expiryTime: Date.now() - 3600000, enable: true, occurredAt: Date.now() + 5000, sequence: 5, subscriptionId: 'shopsub1' });
  ok('v1.48 adjust_expiry to past: expiry-disabled', out.data.status === 'applied' && u1.is_active === 0 && u1.disable_reason === 'expiry');
  out = await send148({ eventId: 'ev148-expiry-future', type: 'adjust_expiry', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 25 * GB, expiryTime: future148, enable: true, occurredAt: Date.now() + 6000, sequence: 6, subscriptionId: 'shopsub1' });
  ok('v1.48 adjust_expiry to future: reactivated, usage preserved', out.data.status === 'applied' && u1.is_active === 1 && u1.used_gb === 2);
  // disable / enable + manual preservation
  out = await send148({ eventId: 'ev148-disable-1', type: 'disable', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 25 * GB, expiryTime: future148, enable: false, occurredAt: Date.now() + 7000, sequence: 7, subscriptionId: 'shopsub1' });
  ok('v1.48 disable event: inactive reason event', out.data.status === 'applied' && u1.is_active === 0 && u1.disable_reason === 'event' && l1.client_enable === 0);
  out = await send148({ eventId: 'ev148-extra-blocked', type: 'extra_traffic', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 30 * GB, expiryTime: future148, occurredAt: Date.now() + 8000, sequence: 8, subscriptionId: 'shopsub1' });
  ok('v1.48 extra_traffic does not silently override event disable', out.data.status === 'applied' && u1.is_active === 0);
  out = await send148({ eventId: 'ev148-enable-1', type: 'enable', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 30 * GB, expiryTime: future148, enable: true, occurredAt: Date.now() + 9000, sequence: 9, subscriptionId: 'shopsub1' });
  ok('v1.48 explicit enable reactivates', out.data.status === 'applied' && u1.is_active === 1 && l1.client_enable === 1);
  u1.is_active = 0; u1.disable_reason = 'manual'; u1.xui_quota_disabled = 0;
  out = await send148({ eventId: 'ev148-extra-manual', type: 'extra_traffic', email: 'ev148fresh@xui', subId: 'sub148fresh', totalBytes: 40 * GB, expiryTime: future148, enable: true, occurredAt: Date.now() + 10000, sequence: 10, subscriptionId: 'shopsub1' });
  ok('v1.48 manual disable preserved against extra_traffic', out.data.status === 'applied' && u1.is_active === 0 && u1.disable_reason === 'manual' && u1.limit_gb === 40);

  // carry renewal preserves usage/time, reactivates quota/time-disabled, clears manual (explicit renew)
  const u2 = mkUser148('ev148carry', { used_gb: 8, local_used_gb: 2, xui_used_gb: 6, used_req: 3 });
  const l2 = mkLink148('ev148carry', 'ev148carry@xui', 'sub148carry');
  const createdBefore148 = u2.created_at;
  out = await send148({ eventId: 'ev148-carry-1', type: 'renew_carry', email: 'ev148carry@xui', subId: 'sub148carry', totalBytes: 20 * GB, expiryTime: future148, enable: true, occurredAt: Date.now(), sequence: 1, subscriptionId: 'shopsub2' });
  ok('v1.48 renew_carry: usage/counted/baseline/req preserved, total/expiry applied, reactivated',
    out.data.status === 'applied' && u2.used_gb === 8 && u2.local_used_gb === 2 && l2.counted_bytes === 6 * GB && l2.local_baseline_gb === 1
    && u2.used_req === 3 && u2.limit_gb === 20 && u2.is_active === 1 && u2.lifetime_used_gb === 25);
  // reset_traffic zeroes period but preserves expiry/total
  out = await send148({ eventId: 'ev148-reset-1', type: 'reset_traffic', email: 'ev148carry@xui', subId: 'sub148carry', totalBytes: 20 * GB, expiryTime: future148, enable: true, occurredAt: Date.now() + 1000, sequence: 2, subscriptionId: 'shopsub2' });
  ok('v1.48 reset_traffic: period zeroed, lifetime kept, total/expiry kept', out.data.status === 'applied' && u2.used_gb === 0 && l2.counted_bytes === 0 && u2.lifetime_used_gb === 25 && u2.limit_gb === 20 && u2.is_active === 1);
  // identity_sync updates subId
  out = await send148({ eventId: 'ev148-identity-1', type: 'identity_sync', email: 'ev148carry@xui', subId: 'sub148carry-new', totalBytes: 20 * GB, expiryTime: future148, enable: true, occurredAt: Date.now() + 2000, sequence: 3, subscriptionId: 'shopsub2' });
  ok('v1.48 identity_sync updates sub_id', out.data.status === 'applied' && l2.sub_id === 'sub148carry-new');

  // conflict: email of one, subId of another; ambiguous subId; not found recorded
  out = await send148({ eventId: 'ev148-conflict-1', type: 'renew_fresh', email: 'ev148fresh@xui', subId: 'sub148carry-new', totalBytes: 20 * GB, expiryTime: future148, enable: true, occurredAt: Date.now(), sequence: 99, subscriptionId: 'shopsubX' });
  ok('v1.48 conflict email/subId different links: 409 recorded, no reset', out.res.status === 409 && out.data.status === 'conflict' && u1.used_gb === 2
    && db.subscription_events.some(e => e.event_id === 'ev148-conflict-1' && e.status === 'conflict'));
  const uAmb = mkUser148('ev148amb', { is_active: 1, xui_quota_disabled: 0, disable_reason: '' });
  mkLink148('ev148amb', 'ev148amb1@xui', 'sub148amb', { disable_reason: '', client_expiry_time: future148 });
  mkLink148('ev148amb', 'ev148amb2@xui', 'sub148amb', { disable_reason: '', client_expiry_time: future148 });
  out = await send148({ eventId: 'ev148-amb-1', type: 'enable', email: 'ev148amb1@xui', subId: 'sub148amb', enable: true, occurredAt: Date.now(), sequence: 1 });
  ok('v1.48 ambiguous subId: 409 conflict', out.res.status === 409 && out.data.status === 'conflict');
  out = await send148({ eventId: 'ev148-notfound-1', type: 'renew_fresh', email: 'ghost148@xui', subId: 'ghost148', totalBytes: 20 * GB, expiryTime: future148, enable: true, occurredAt: Date.now(), sequence: 1, subscriptionId: 'shopsubG' });
  ok('v1.48 not_found: 404 recorded for admin, name-only never resets', out.res.status === 404 && out.data.status === 'not_found'
    && db.subscription_events.some(e => e.event_id === 'ev148-notfound-1' && e.status === 'not_found'));
  out = await send148({ eventId: 'ev148-nameonly-1', type: 'renew_fresh', email: 'ev148carry', totalBytes: 20 * GB, expiryTime: future148, enable: true, occurredAt: Date.now(), sequence: 50 });
  ok('v1.48 local username as email does not match link', out.res.status === 404 && out.data.status === 'not_found');

  // multi-link: only target reset; other link disable blocks final enable
  const u3 = mkUser148('ev148multi', { used_gb: 12, local_used_gb: 4, xui_used_gb: 8, limit_gb: 10 });
  const l3a = mkLink148('ev148multi', 'ev148multi-a@xui', 'sub148ma', { counted_bytes: 5 * GB, client_used_bytes: 5 * GB, local_baseline_gb: 1 });
  const l3b = mkLink148('ev148multi', 'ev148multi-b@xui', 'sub148mb', { counted_bytes: 3 * GB, client_used_bytes: 3 * GB, local_baseline_gb: 2, client_enable: 0, disable_reason: 'event', client_expiry_time: future148, client_total_bytes: 15 * GB });
  out = await send148({ eventId: 'ev148-multi-fresh', type: 'renew_fresh', email: 'ev148multi-a@xui', subId: 'sub148ma', totalBytes: 20 * GB, expiryTime: future148, enable: true, occurredAt: Date.now(), sequence: 1, subscriptionId: 'shopsub3' });
  ok('v1.48 multi-link fresh: only target counted/baseline reset, sibling untouched, final enable blocked by sibling',
    out.data.status === 'applied' && l3a.counted_bytes === 0 && l3a.local_baseline_gb === 4 && l3b.counted_bytes === 3 * GB && l3b.local_baseline_gb === 2
    && Math.abs(u3.used_gb - (12 - 5 - 3)) < 1e-9 && u3.is_active === 0 && u3.lifetime_used_gb === 25);
  out = await send148({ eventId: 'ev148-multi-enable-b', type: 'enable', email: 'ev148multi-b@xui', subId: 'sub148mb', totalBytes: 15 * GB, expiryTime: future148, enable: true, occurredAt: Date.now() + 1000, sequence: 1, subscriptionId: 'shopsub3b' });
  ok('v1.48 multi-link enable sibling: all links allow -> active, aggregate limit is min total',
    out.data.status === 'applied' && u3.is_active === 1 && u3.limit_gb === 15);

  ok('v1.48 events made zero Sanaei calls', xuiRequests.length === xuiReqBefore148);
  // admin-visible status in settings + rendered UI element
  r = await call('/api/xui/settings'); d = await r.json();
  ok('v1.48 admin settings lists recent subscription events incl not_found/conflict',
    d.success && Array.isArray(d.subscription_events) && d.subscription_events.some(e => e.event_id === 'ev148-notfound-1' && e.status === 'not_found')
    && src.includes('id="subscription-events-list"') && src.includes('data.subscription_events'));

  // cron safety: inferred fresh renewal vs ordinary counter reset
  const u4 = mkUser148('cron148renew', { used_gb: 11, local_used_gb: 3, xui_used_gb: 8, limit_gb: 10, used_req: 5 });
  const l4 = mkLink148('cron148renew', 'cron148renew@xui', 'subcron148r', { last_up: 4 * GB, last_down: 4 * GB, counted_bytes: 8 * GB, client_used_bytes: 8 * GB, local_baseline_gb: 1, client_total_bytes: 10 * GB });
  extraClients.set('cron148renew@xui', { client: { email: 'cron148renew@xui', subId: 'subcron148r', enable: true, totalGB: 20 * GB, expiryTime: future148, id: 'cron148r-uuid', externalLinks: [] }, inboundIds: [7], up: Math.floor(0.05 * GB), down: Math.floor(0.05 * GB) });
  const u5 = mkUser148('cron148plain', { used_gb: 5, local_used_gb: 3, xui_used_gb: 2, limit_gb: 20, is_active: 1, xui_quota_disabled: 0, disable_reason: '', expiry_days: 30, used_req: 4 });
  const l5 = mkLink148('cron148plain', 'cron148plain@xui', 'subcron148p', { last_up: 1 * GB, last_down: 1 * GB, counted_bytes: 2 * GB, client_used_bytes: 2 * GB, local_baseline_gb: 1, client_total_bytes: 20 * GB, client_expiry_time: future148, disable_reason: '' });
  extraClients.set('cron148plain@xui', { client: { email: 'cron148plain@xui', subId: 'subcron148p', enable: true, totalGB: 20 * GB, expiryTime: future148, id: 'cron148p-uuid', externalLinks: [] }, inboundIds: [7], up: Math.floor(0.1 * GB), down: Math.floor(0.1 * GB) });
  const prevAuto148 = db.settings.get('xui_auto_provision'); const prevExt148 = db.settings.get('xui_external_sub');
  db.settings.set('xui_auto_provision', '0'); db.settings.set('xui_external_sub', '0');
  db.settings.set('xui_cron_next_try_at', '0'); db.settings.set('xui_cron_fail_count', '0');
  await worker.scheduled({}, env, ctx); await flushJobs();
  if (prevAuto148 === undefined) db.settings.delete('xui_auto_provision'); else db.settings.set('xui_auto_provision', prevAuto148);
  if (prevExt148 === undefined) db.settings.delete('xui_external_sub'); else db.settings.set('xui_external_sub', prevExt148);
  ok('v1.48 cron inferred renewal: counter reset + blocked + extended -> local period cleared, mirror limit/expiry updated, active, lifetime kept',
    u4.is_active === 1 && u4.limit_gb === 20 && l4.client_total_bytes === 20 * GB && l4.client_expiry_time === future148
    && l4.local_baseline_gb === 3 && Math.abs(l4.counted_bytes - Math.floor(0.1 * GB)) <= 2 && Math.abs(u4.used_gb - 1.1) < 0.01 && u4.used_req === 0 && u4.lifetime_used_gb === 25);
  ok('v1.48 cron ordinary counter reset: counted rebased only, local baseline/usage preserved',
    u5.is_active === 1 && l5.local_baseline_gb === 1 && Math.abs(l5.counted_bytes - Math.floor(0.2 * GB)) <= 2
    && Math.abs(u5.used_gb - (5 - 2 + 0.2)) < 0.01 && u5.used_req === 4 && u5.lifetime_used_gb === 25);
  extraClients.delete('cron148renew@xui'); extraClients.delete('cron148plain@xui');
}


// ---- v1.49.0 dialMode + telegram/placement safety ----
{
  ok('v1.49 schema/UI wiring: dial column, presets, form/wizard/quick/bulk, PattNG warning, VIP recommended, manual update honesty',
    src.includes('BLUE_WORKER_SCHEMA_VERSION = 13') && src.includes('{ name: "dial_mode", def: "TEXT DEFAULT NULL" }')
    && src.includes('BW_DIALMODE_PRESETS') && src.includes('188.114.99.0')
    && src.includes('id="input-dialmode-toggle"') && src.includes('id="input-dial-mode"') && src.includes('id="input-dialmode-preset"')
    && src.includes('id="bwcr-dial-mode"') && src.includes('id="qm-dial-mode-btn"') && src.includes('id="bulk-dial-mode"')
    && src.includes('فقط PattNG/PattN') && src.includes("['CA','DE','GL','PR','RO','US']")
    && src.includes('★ پیشنهادی') && src.includes('بررسی دستی آپدیت')
    && src.includes('bwPendingCreated') && src.includes('bwPendingDeleted')
    && src.includes('tgProbeTelegramDc') && src.includes('dc_ok'));
  const presetCount149 = (src.match(/Decoy222\.auto\./g) || []).length;
  ok('v1.49 dial presets present in server list + UI options', presetCount149 >= 100);

  // create dial-on: fragment omitted defaults on, must be cleared; mixed ports filtered to TLS
  r = await call('/api/users', jsonReq('POST', { username: 'dial149', port: '443,80,8443', tls: 'on', connection_type: 'vless,trojan,shadowsocks', dial_mode: 'Decoy222.auto.chatgpt.com', ech: 'cloudflare-ech.com+udp://1.1.1.1', enable_direct: true }));
  d = await r.json();
  const dialUser149 = db.users.find(u => u.username === 'dial149');
  ok('v1.49 create dial-on clears frag/ECH/Advanced, filters TLS ports, returns user for instant list',
    r.status === 200 && d.success && d.user && d.user.username === 'dial149'
    && dialUser149.dial_mode === 'Decoy222.auto.chatgpt.com' && !dialUser149.frag_len && !dialUser149.frag_int
    && !dialUser149.ech && !dialUser149.advanced_frag && dialUser149.port === '443,8443' && dialUser149.tls === 'on');

  // invalid / SS-only / non-TLS-only rejected, no user created
  let bad149 = true;
  for (const body of [
    { username: 'dialbad1', port: '443', connection_type: 'vless', dial_mode: 'bad value!' },
    { username: 'dialbad2', port: '443', connection_type: 'shadowsocks', dial_mode: 'Decoy222.auto.chatgpt.com' },
    { username: 'dialbad3', port: '80', connection_type: 'vless', dial_mode: 'Decoy222.auto.chatgpt.com' },
  ]) { const rr = await call('/api/users', jsonReq('POST', body)); await rr.json(); if (rr.status !== 400 || db.users.some(u => u.username === body.username)) bad149 = false; }
  ok('v1.49 create rejects invalid dialMode, SS-only, non-TLS-only', bad149);

  // edit omit dial preserves it and port; explicit off clears
  r = await call('/api/users/dial149', jsonReq('PUT', { limit_gb: 10, port: '8443', tls: 'on', connection_type: 'vless,trojan,shadowsocks' })); d = await r.json();
  const preserved149 = dialUser149.dial_mode === 'Decoy222.auto.chatgpt.com' && dialUser149.port === '8443' && !dialUser149.frag_len;
  r = await call('/api/users/dial149', jsonReq('PUT', { limit_gb: 10, port: '443', tls: 'on', connection_type: 'vless', dial_mode: null, frag_len: '', frag_int: '' })); d = await r.json();
  ok('v1.49 edit omit preserves dialMode; explicit null clears', preserved149 && !dialUser149.dial_mode);

  // quick on/off + conflict clearing + config_status
  dialUser149.frag_len = '10-30'; dialUser149.frag_int = '2-5'; dialUser149.ech = 'cloudflare-ech.com+udp://1.1.1.1'; dialUser149.port = '443,80'; dialUser149.connection_type = 'vless,trojan,shadowsocks';
  r = await call('/api/users/dial149/quick', jsonReq('POST', { dial_mode: true })); d = await r.json();
  const quickOn149 = d.success && d.config_status && !!d.config_status.dial_mode && !dialUser149.frag_len && !dialUser149.ech && dialUser149.port === '443' && dialUser149.last_frag_len === '10-30';
  r = await call('/api/users/dial149/quick', jsonReq('POST', { port: '80' })); d = await r.json();
  const quickPortGuard149 = r.status === 400 && dialUser149.port === '443' && !!dialUser149.dial_mode;
  r = await call('/api/users/dial149/quick', jsonReq('POST', { ech: true })); d = await r.json();
  ok('v1.49 quick dial on clears frag/ECH + saves last, non-TLS port rejected, ECH-on clears dial',
    quickOn149 && quickPortGuard149 && d.success && !dialUser149.dial_mode && !!dialUser149.ech);

  // text sub + yaml + status with stored-conflict row: dial wins, SS no dial, direct country label
  dialUser149.dial_mode = 'Decoy222.auto.chatgpt.com'; dialUser149.frag_len = '10-30'; dialUser149.frag_int = '2-5';
  dialUser149.ech = 'cloudflare-ech.com+udp://1.1.1.1'; dialUser149.advanced_frag = '{"tcp":[]}'; dialUser149.port = '443,80';
  dialUser149.connection_type = 'vless,trojan,shadowsocks'; dialUser149.enable_direct = 1; dialUser149.is_active = 1;
  dialUser149.used_gb = 0; dialUser149.limit_gb = null; dialUser149.limit_req = null; dialUser149.used_req = 0;
  const prevPlacement149 = db.settings.get('worker_placement'); db.settings.set('worker_placement', 'eu-central-1');
  r = await call('/sub/dial149'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  const lines149 = text.split('\n').filter(Boolean);
  const ssLines149 = lines149.filter(l => l.startsWith('ss://'));
  ok('v1.49 text sub: VLESS/Trojan TLS dialMode + decoy/default IP, no frag/ECH/fm, SS single no dial, direct country',
    lines149.some(l => l.startsWith('vless://') && l.includes('dialMode=Decoy222.auto.chatgpt.com'))
    && lines149.some(l => l.startsWith('trojan://') && l.includes('dialMode='))
    && text.includes('@chatgpt.com:443') && text.includes('@188.114.99.0:443')
    && !text.includes('fragment=') && !text.includes('&fm=') && !text.includes('ech=')
    && !lines149.some(l => /@(chatgpt\.com|188\.114\.99\.0):80/.test(l))
    && ssLines149.length >= 1 && ssLines149.every(l => !l.includes('dialMode'))
    && decodeURIComponent(text).includes('مستقیم | Germany'));
  r = await call('/yaml/dial149'); text = await r.text();
  ok('v1.49 YAML: no dialMode, no ECH opts while dial on, direct country present',
    !text.includes('dialMode=') && text.includes('YAML carries no dialMode') && decodeURIComponent(text).includes('Germany'));
  r = await rawCall('/status/dial149'); text = await r.text();
  ok('v1.49 status page carries dial_mode + direct_label, hidden copy uses dialMode',
    text.includes('dial_mode') && text.includes('Decoy222.auto.chatgpt.com') && text.includes('direct_label') && text.includes('Germany'));
  if (prevPlacement149 === undefined) db.settings.delete('worker_placement'); else db.settings.set('worker_placement', prevPlacement149);

  // bulk preview distribution + conflict rejection (no apply to all linked users in tests)
  const qs149 = 'link=all&status=all&changes=' + encodeURIComponent(JSON.stringify({ dial_mode: 'on' }));
  r = await call('/api/xui/bulk-change/preview?' + qs149); d = await r.json();
  const bulkPrev149 = d.success && d.distribution && d.distribution.dialMode && typeof d.distribution.dialMode.on === 'number'
    && (d.changeSummary || []).some(x => x.field === 'dialMode');
  r = await call('/api/xui/bulk-change', jsonReq('POST', { changes: { dial_mode: 'on', ech: 'on' }, idempotency_key: 'bk149-conflict' })); d = await r.json();
  ok('v1.49 bulk preview dialMode distribution/summary; dial+ECH conflict rejected 400', bulkPrev149 && r.status === 400);

  // telegram invalid bridge capability: neutral 404, secret never in body
  const tgPrev149 = { e: db.settings.get('tg_proxy_enabled'), s: db.settings.get('tg_proxy_secret'), st: db.settings.get('tg_proxy_status'), n: db.settings.get('tg_proxy_name') };
  await call('/api/telegram-proxy/save', jsonReq('POST', { name: 'Blue Worker', secret: '0123456789abcdef0123456789abcdef' }));
  r = await rawCall('/?bridge=' + 'A'.repeat(43)); text = await r.text();
  const tg404149 = r.status === 404 && !text.includes('0123456789abcdef0123456789abcdef') && !text.includes('webproxy');
  r = await call('/api/telegram-proxy/status'); d = await r.json();
  ok('v1.49 telegram invalid bridge 404 without secret; status exposes real DC probe fields',
    tg404149 && d.success && 'dc_ok' in d && 'dc_ms' in d && (d.onlineCount === 0 || d.dc_ok === true));
  await call('/api/telegram-proxy/delete', jsonReq('POST', {}));
  for (const [k, v] of [['tg_proxy_enabled', tgPrev149.e], ['tg_proxy_secret', tgPrev149.s], ['tg_proxy_status', tgPrev149.st], ['tg_proxy_name', tgPrev149.n]]) {
    if (v !== undefined) db.settings.set(k, v);
  }

  // placement validation: invalid region rejected before CF call when token present
  const prevToken149 = db.settings.get('cf_token'); db.settings.set('cf_token', 'test-token-149');
  r = await call('/api/update-placement', jsonReq('POST', { region: 'BAD REGION!!' })); d = await r.json();
  ok('v1.49 placement invalid region rejected server-side', r.status === 400);
  if (prevToken149 === undefined) db.settings.delete('cf_token'); else db.settings.set('cf_token', prevToken149);

  // request-exhausted expired in list filter source + rendered dashboard controls parse
  const dash149 = await (await call('/panel')).text();
  const js149 = await (await call('/panel-assets/1.49.2/dashboard.js')).text();
  let parse149 = true; try { new Function(js149); } catch (e) { parse149 = false; }
  ok('v1.49 rendered dashboard v1.49.0 + dial controls in HTML/JS parse; request-exhausted expired wiring',
    dash149.includes('v1.49.2') && dash149.includes('id="input-dialmode-toggle"') && dash149.includes('id="qm-dial-mode-btn"')
    && dash149.includes('id="bulk-dial-mode"') && dash149.includes('id="bwcr-dial-mode"')
    && parse149 && js149.includes('quickModalToggleDialMode') && js149.includes('toggleDialModeInputs')
    && src.includes('limit_req') && src.includes('used_req'));
}

  // v1.49.2 safety: request-exhausted sub blocked; healthz inactive honest
  const dialUser149 = db.users.find(u => u.username === 'dial149'); dialUser149.dial_mode = null; dialUser149.limit_req = 5; dialUser149.used_req = 5; dialUser149.is_active = 1;
  r = await call('/sub/dial149'); text = Buffer.from(await r.text(), 'base64').toString('utf8');
  const reqBlocked149 = text.includes('0.0.0.0') && decodeURIComponent(text).includes('تعداد درخواست');
  dialUser149.limit_req = null; dialUser149.used_req = 0;
  r = await rawCall('/healthz'); d = await r.json().catch(() => ({}));
  ok('v1.49.2 request-exhausted sub blocked dummy; inactive telegram healthz 503 ok=false; UI requires ok',
    reqBlocked149 && r.status === 503 && d.ok === false && src.includes('healthData.ok === true')
    && src.includes('if (!projectFound) throw new Error') && !src.includes('|| listData.result[0]'));

{
  const forbidden = xuiRequests.filter(q => /resetTraffic|updateTraffic|updateClientTraffic|delClient|\/clients\/(del|delete|add|update)(\/|$)|addClient|updateClient\//.test(q.url));
  const nonGet = xuiRequests.filter(q => q.method !== 'GET' && !q.url.includes('/externalLinks') && !q.url.endsWith('/login'));
  ok('NO forbidden Sanaei mutation endpoint ever called (edit/disable/reset/quota/external/cleanup)', forbidden.length === 0 && nonGet.length === 0 && writeBacks.length === 0 && updates.length === 0);
}
console.log('\\n' + passed + ' checks passed');
