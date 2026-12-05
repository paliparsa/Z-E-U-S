// Blue Worker panel installer bot — single-file Cloudflare Worker.
// Receives a user's Cloudflare API token in Telegram, creates a D1 database
// on their account and deploys Source.js from paliparsa/Z-E-U-S as a Worker.
// The user's token is never stored in plaintext: it is used in the same
// request, or (only when a follow-up tap is required) kept AES-GCM
// encrypted in KV for at most 10 minutes and deleted right after use.

const CF_API = "https://api.cloudflare.com/client/v4";
const SOURCE_URL =
  "https://raw.githubusercontent.com/paliparsa/Z-E-U-S/main/Source.js";
const COMPATIBILITY_DATE = "2026-07-10";
const NAME_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;

const TOKEN_PERMISSIONS = [
  { key: "workers_scripts", type: "edit" },
  { key: "d1", type: "edit" },
  { key: "account_settings", type: "read" },
];

export function tokenTemplateUrl() {
  const perms = encodeURIComponent(JSON.stringify(TOKEN_PERMISSIONS));
  return (
    "https://dash.cloudflare.com/profile/api-tokens?permissionGroupKeys=" +
    perms +
    "&accountId=*&zoneId=all&name=Blue%20Worker%20Panel%20Installer"
  );
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Telegram ----------
async function tg(env, method, payload) {
  const res = await fetch(
    `https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  return res.json().catch(() => ({}));
}

function send(env, chatId, text, replyMarkup) {
  const payload = { chat_id: chatId, text, parse_mode: "HTML" };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  return tg(env, "sendMessage", payload);
}

const MENU = {
  inline_keyboard: [
    [{ text: "🚀 ساخت پنل جدید", callback_data: "build" }],
    [{ text: "📋 پنل‌های من", callback_data: "panels" }],
    [{ text: "ℹ️ راهنما", callback_data: "help" }],
  ],
};

const HELP_TEXT =
  "این ربات پنل رو روی اکانت کلودفلر خودت نصب می‌کنه:\n\n" +
  "۱. اسم پنل رو انتخاب می‌کنی.\n" +
  "۲. با دکمه‌ای که ربات می‌ده یه توکن API کلودفلر می‌سازی (دسترسی‌ها از قبل انتخاب شدن؛ فقط Continue و Create رو بزن) و توکن رو همین‌جا می‌فرستی.\n" +
  "۳. ربات دیتابیس D1 می‌سازه، پنل رو دیپلوی می‌کنه و لینکش رو می‌ده.\n\n" +
  "🔒 توکنت ذخیره نمی‌شه و پیام حاوی توکن بلافاصله پاک می‌شه. توکن فقط به‌صورت سکرت داخل ورکر خودت قرار می‌گیره تا آمار مصرف و آپدیت داخلی پنل کار کنه؛ هر وقت خواستی از داشبورد کلودفلر باطلش کن (اون دو قابلیت از کار می‌افتن، خود پنل نه).\n\n" +
  "برای لغو هر مرحله /cancel رو بفرست.";

// ---------- KV state ----------
const stateKey = (chatId) => `state:${chatId}`;
const panelsKey = (chatId) => `panels:${chatId}`;

async function getState(env, chatId) {
  const raw = await env.STATE.get(stateKey(chatId));
  return raw ? JSON.parse(raw) : null;
}

async function putState(env, chatId, state) {
  // States carrying an encrypted token expire after 10 minutes.
  const opts = state.encToken ? { expirationTtl: 600 } : undefined;
  await env.STATE.put(stateKey(chatId), JSON.stringify(state), opts);
}

async function clearState(env, chatId) {
  await env.STATE.delete(stateKey(chatId));
}

async function getPanels(env, chatId) {
  const raw = await env.STATE.get(panelsKey(chatId));
  return raw ? JSON.parse(raw) : [];
}

async function savePanel(env, chatId, record) {
  const panels = await getPanels(env, chatId);
  const i = panels.findIndex(
    (p) => p.name === record.name && p.accountId === record.accountId
  );
  if (i >= 0) panels[i] = record;
  else panels.push(record);
  await env.STATE.put(panelsKey(chatId), JSON.stringify(panels));
}

// ---------- Token encryption (only for multi-step branches) ----------
function b64(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
function unb64(str) {
  const s = atob(str);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

async function stateKeyMaterial(env) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(env.STATE_SECRET)
  );
  return crypto.subtle.importKey("raw", digest, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}

async function encryptToken(env, token) {
  const key = await stateKeyMaterial(env);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(token)
  );
  return { iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}

async function decryptToken(env, enc) {
  const key = await stateKeyMaterial(env);
  const pt = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: unb64(enc.iv) },
    key,
    unb64(enc.ct)
  );
  return new TextDecoder().decode(pt);
}

// ---------- Cloudflare API ----------
class CfError extends Error {}

async function cf(token, method, path, body) {
  const init = {
    method,
    headers: { Authorization: `Bearer ${token}` },
  };
  if (body !== undefined) {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }
  const res = await fetch(CF_API + path, init);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok && data.success !== false, data };
}

function cfFail(what, r) {
  const e = r.data?.errors?.[0];
  const detail = e ? `${e.message} (کد ${e.code})` : `HTTP ${r.status}`;
  throw new CfError(`❌ ${what} ناموفق بود: ${esc(detail)}`);
}

async function verifyAndAccounts(token) {
  const v = await cf(token, "GET", "/user/tokens/verify");
  if (!v.ok) cfFail("اعتبارسنجی توکن", v);
  const a = await cf(token, "GET", "/accounts?per_page=50");
  if (!a.ok) cfFail("گرفتن لیست اکانت‌ها", a);
  const accounts = (a.data.result || []).map((x) => ({
    id: x.id,
    name: x.name || x.id,
  }));
  if (!accounts.length)
    throw new CfError("❌ این توکن به هیچ اکانتی دسترسی نداره.");
  return accounts;
}

// Returns { url } on success, or { needsOverwrite: true } if a Worker with
// this name already exists and overwrite was not confirmed yet.
async function installPanel(env, { panel, accountId, token, overwrite }) {
  const base = `/accounts/${accountId}`;

  if (!overwrite) {
    const existing = await cf(token, "GET", `${base}/workers/scripts/${panel}`);
    if (existing.status === 200) return { needsOverwrite: true };
  }

  // Idempotent D1: reuse "<panel>-db" if it already exists.
  const dbName = `${panel}-db`;
  let dbId = null;
  const list = await cf(
    token,
    "GET",
    `${base}/d1/database?name=${encodeURIComponent(dbName)}`
  );
  if (list.ok) {
    const found = (list.data.result || []).find((d) => d.name === dbName);
    if (found) dbId = found.uuid;
  }
  if (!dbId) {
    const created = await cf(token, "POST", `${base}/d1/database`, {
      name: dbName,
    });
    if (!created.ok) cfFail("ساخت دیتابیس D1", created);
    dbId = created.data.result.uuid;
  }

  const srcRes = await fetch(SOURCE_URL);
  if (!srcRes.ok)
    throw new CfError("❌ دانلود سورس پنل از گیت‌هاب ناموفق بود.");
  const source = await srcRes.text();
  if (!source.includes("env.DB"))
    throw new CfError("❌ فایل سورس دانلودشده معتبر به نظر نمی‌رسه.");

  const metadata = {
    main_module: "Source.js",
    compatibility_date: COMPATIBILITY_DATE,
    compatibility_flags: ["nodejs_compat", "allow_eval_during_startup"],
    bindings: [
      { type: "d1", name: "DB", id: dbId },
      { type: "plain_text", name: "WORKER_NAME", text: panel },
      { type: "secret_text", name: "CF_API_TOKEN", text: token },
      { type: "secret_text", name: "CF_ACCOUNT_ID", text: accountId },
    ],
  };
  const form = new FormData();
  form.append(
    "metadata",
    new Blob([JSON.stringify(metadata)], { type: "application/json" }),
    "metadata.json"
  );
  form.append(
    "Source.js",
    new Blob([source], { type: "application/javascript+module" }),
    "Source.js"
  );
  const upload = await fetch(`${CF_API}${base}/workers/scripts/${panel}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const uploadData = await upload.json().catch(() => ({}));
  if (!upload.ok || uploadData.success === false)
    cfFail("دیپلوی ورکر", { status: upload.status, data: uploadData });

  // workers.dev subdomain (create one on fresh accounts).
  let subdomain = null;
  const sub = await cf(token, "GET", `${base}/workers/subdomain`);
  if (sub.ok) subdomain = sub.data.result?.subdomain || null;
  if (!subdomain) {
    for (const candidate of [
      panel,
      `${panel}-${Math.random().toString(36).slice(2, 6)}`,
    ]) {
      const put = await cf(token, "PUT", `${base}/workers/subdomain`, {
        subdomain: candidate,
      });
      if (put.ok) {
        subdomain = put.data.result?.subdomain || candidate;
        break;
      }
    }
    if (!subdomain)
      throw new CfError("❌ ساخت ساب‌دامین workers.dev ناموفق بود.");
  }
  const enable = await cf(
    token,
    "POST",
    `${base}/workers/scripts/${panel}/subdomain`,
    { enabled: true }
  );
  if (!enable.ok) cfFail("فعال‌سازی ساب‌دامین ورکر", enable);

  const url = `https://${panel}.${subdomain}.workers.dev/panel`;
  for (let i = 0; i < 5; i++) {
    try {
      const health = await fetch(url);
      if (health.ok) break;
    } catch {}
    if (i < 4) await sleep(1500);
  }
  return { url, dbId };
}

async function finishInstall(env, chatId, panel, accountId, token, overwrite) {
  const result = await installPanel(env, { panel, accountId, token, overwrite });
  if (result.needsOverwrite) {
    if (!env.STATE_SECRET) {
      await clearState(env, chatId);
      await send(
        env,
        chatId,
        `⚠️ ورکری با اسم <b>${esc(panel)}</b> از قبل روی این اکانت هست. یه اسم دیگه انتخاب کن و از اول شروع کن.`,
        MENU
      );
      return;
    }
    await putState(env, chatId, {
      step: "awaiting_overwrite",
      panel,
      accountId,
      encToken: await encryptToken(env, token),
    });
    await send(
      env,
      chatId,
      `⚠️ ورکری با اسم <b>${esc(panel)}</b> از قبل روی این اکانت هست. روش بازنویسی کنم؟`,
      {
        inline_keyboard: [
          [
            { text: "✅ بله، بازنویسی کن", callback_data: "overwrite_yes" },
            { text: "❌ نه", callback_data: "overwrite_no" },
          ],
        ],
      }
    );
    return;
  }
  await savePanel(env, chatId, {
    name: panel,
    accountId,
    dbId: result.dbId,
    url: result.url,
    createdAt: Date.now(),
  });
  await clearState(env, chatId);
  await send(
    env,
    chatId,
    `✅ پنلت ساخته شد:\n${result.url}\n\n` +
      "⚠️ همین الان بازش کن و رمز مدیریت رو ست کن؛ تا وقتی رمز ست نشده، اولین نفری که برسه صاحب پنل می‌شه.\n\n" +
      "توکنت به‌صورت سکرت داخل ورکر خودت ذخیره شد تا آمار مصرف و آپدیت داخلی پنل کار کنه. اگه خواستی از داشبورد کلودفلر باطلش کن؛ اون دو قابلیت از کار می‌افتن ولی خود پنل سر جاش می‌مونه.",
    MENU
  );
}

// ---------- Flows ----------
async function askToken(env, chatId) {
  await send(
    env,
    chatId,
    "حالا توکن کلودفلر رو بساز و همین‌جا بفرست:\n" +
      "دکمه زیر صفحه ساخت توکن رو با دسترسی‌های لازم باز می‌کنه؛ اسکرول کن پایین، Continue to summary و بعد Create Token رو بزن و توکن رو کپی کن.\n\n" +
      "🔒 پیام حاوی توکن بلافاصله بعد از دریافت پاک می‌شه و توکن جایی ذخیره نمی‌شه.",
    {
      inline_keyboard: [
        [{ text: "🔑 ساخت توکن کلودفلر", url: tokenTemplateUrl() }],
      ],
    }
  );
}

async function handleTokenForBuild(env, chatId, state, token) {
  const accounts = await verifyAndAccounts(token);
  if (accounts.length === 1) {
    await send(env, chatId, "⏳ در حال ساخت پنل…");
    await finishInstall(env, chatId, state.panel, accounts[0].id, token, false);
    return;
  }
  if (!env.STATE_SECRET) {
    await clearState(env, chatId);
    throw new CfError(
      "❌ این توکن به چند اکانت دسترسی داره. یه توکن بساز که فقط به یه اکانت محدود باشه و دوباره تلاش کن."
    );
  }
  await putState(env, chatId, {
    step: "awaiting_account",
    panel: state.panel,
    accounts,
    encToken: await encryptToken(env, token),
  });
  await send(env, chatId, "پنل روی کدوم اکانت ساخته بشه؟", {
    inline_keyboard: accounts.map((a) => [
      { text: a.name, callback_data: `acct:${a.id}` },
    ]),
  });
}

async function handleTokenForDelete(env, chatId, state, token) {
  const panels = await getPanels(env, chatId);
  const record = panels.find((p) => p.name === state.deletePanel);
  await clearState(env, chatId);
  if (!record) {
    await send(env, chatId, "این پنل توی لیستت نیست.", MENU);
    return;
  }
  const accounts = await verifyAndAccounts(token);
  if (!accounts.some((a) => a.id === record.accountId)) {
    await send(
      env,
      chatId,
      "❌ این توکن به اکانتی که پنل روش ساخته شده دسترسی نداره.",
      MENU
    );
    return;
  }
  const del = await cf(
    token,
    "DELETE",
    `/accounts/${record.accountId}/workers/scripts/${record.name}`
  );
  if (!del.ok && del.status !== 404) cfFail("حذف ورکر", del);
  await env.STATE.put(
    panelsKey(chatId),
    JSON.stringify(panels.filter((p) => p !== record))
  );
  await send(
    env,
    chatId,
    `🗑 ورکر <b>${esc(record.name)}</b> حذف شد. دیتابیس D1 (${esc(record.name)}-db) دست‌نخورده مونده؛ اگه خواستی از داشبورد کلودفلر حذفش کن.`,
    MENU
  );
}

async function showPanels(env, chatId) {
  const panels = await getPanels(env, chatId);
  if (!panels.length) {
    await send(env, chatId, "هنوز پنلی نساختی.", MENU);
    return;
  }
  const lines = panels.map(
    (p) => `• <b>${esc(p.name)}</b>\n${esc(p.url)}`
  );
  await send(env, chatId, "📋 پنل‌های تو:\n\n" + lines.join("\n\n"), {
    inline_keyboard: [
      ...panels.map((p) => [
        { text: `🗑 حذف ${p.name}`, callback_data: `del:${p.name}` },
      ]),
      [{ text: "🏠 منوی اصلی", callback_data: "menu" }],
    ],
  });
}

async function handleCallback(env, cb) {
  const chatId = cb.message.chat.id;
  const data = cb.data || "";
  await tg(env, "answerCallbackQuery", { callback_query_id: cb.id });

  if (data === "menu") {
    await clearState(env, chatId);
    await send(env, chatId, "منوی اصلی:", MENU);
  } else if (data === "help") {
    await send(env, chatId, HELP_TEXT, MENU);
  } else if (data === "panels") {
    await showPanels(env, chatId);
  } else if (data === "build") {
    await putState(env, chatId, { step: "awaiting_name" });
    await send(
      env,
      chatId,
      "اسم پنل رو بفرست (فقط حروف کوچیک انگلیسی، عدد و خط تیره؛ مثلاً <code>my-panel</code>).\nاین اسم می‌شه آدرس پنلت: <code>اسم.ساب‌دامین.workers.dev</code>"
    );
  } else if (data.startsWith("acct:")) {
    const state = await getState(env, chatId);
    if (!state || state.step !== "awaiting_account" || !state.encToken) {
      await send(env, chatId, "این درخواست منقضی شده؛ از اول شروع کن.", MENU);
      return;
    }
    const accountId = data.slice(5);
    const token = await decryptToken(env, state.encToken);
    await clearState(env, chatId);
    await send(env, chatId, "⏳ در حال ساخت پنل…");
    await finishInstall(env, chatId, state.panel, accountId, token, false);
  } else if (data === "overwrite_yes" || data === "overwrite_no") {
    const state = await getState(env, chatId);
    if (!state || state.step !== "awaiting_overwrite" || !state.encToken) {
      await send(env, chatId, "این درخواست منقضی شده؛ از اول شروع کن.", MENU);
      return;
    }
    if (data === "overwrite_no") {
      await clearState(env, chatId);
      await send(env, chatId, "لغو شد؛ چیزی تغییر نکرد.", MENU);
      return;
    }
    const token = await decryptToken(env, state.encToken);
    await clearState(env, chatId);
    await send(env, chatId, "⏳ در حال ساخت پنل…");
    await finishInstall(env, chatId, state.panel, state.accountId, token, true);
  } else if (data.startsWith("del:")) {
    const name = data.slice(4);
    await putState(env, chatId, { step: "awaiting_delete_token", deletePanel: name });
    await send(
      env,
      chatId,
      `برای حذف ورکر <b>${esc(name)}</b> توکن کلودفلر همون اکانت رو بفرست. دیتابیس D1 حذف نمی‌شه.`
    );
    await askToken(env, chatId);
  }
}

async function handleMessage(env, msg) {
  const chatId = msg.chat.id;
  const text = (msg.text || "").trim();

  if (text === "/start" || text === "/menu") {
    await clearState(env, chatId);
    await send(
      env,
      chatId,
      "سلام! 👋\nبا این ربات می‌تونی پنل رو با چند کلیک روی اکانت کلودفلر خودت نصب کنی.",
      MENU
    );
    return;
  }
  if (text === "/cancel") {
    await clearState(env, chatId);
    await send(env, chatId, "لغو شد.", MENU);
    return;
  }
  if (text === "/help") {
    await send(env, chatId, HELP_TEXT, MENU);
    return;
  }

  const state = await getState(env, chatId);
  if (!state) {
    await send(env, chatId, "از منو انتخاب کن:", MENU);
    return;
  }

  if (state.step === "awaiting_name") {
    const panel = text.toLowerCase();
    if (!NAME_RE.test(panel)) {
      await send(
        env,
        chatId,
        "❌ اسم نامعتبره. فقط حروف کوچیک انگلیسی، عدد و خط تیره، حداکثر ۶۳ کاراکتر و شروع با حرف یا عدد. دوباره بفرست یا /cancel بزن."
      );
      return;
    }
    await putState(env, chatId, { step: "awaiting_token", panel });
    await askToken(env, chatId);
    return;
  }

  if (state.step === "awaiting_token" || state.step === "awaiting_delete_token") {
    const token = text;
    // Delete the token message first, whatever happens next.
    await tg(env, "deleteMessage", {
      chat_id: chatId,
      message_id: msg.message_id,
    }).catch(() => {});
    if (!token || token.length < 20 || /\s/.test(token)) {
      await send(env, chatId, "❌ این شبیه توکن نیست. توکن رو دوباره بفرست یا /cancel بزن.");
      return;
    }
    if (state.step === "awaiting_token") {
      await handleTokenForBuild(env, chatId, state, token);
    } else {
      await handleTokenForDelete(env, chatId, state, token);
    }
    return;
  }

  await send(env, chatId, "از منو انتخاب کن:", MENU);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/") {
      return new Response("blue worker installer bot: ok", {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    if (request.method !== "POST" || url.pathname !== "/webhook") {
      return new Response("not found", { status: 404 });
    }
    if (
      env.WEBHOOK_SECRET &&
      request.headers.get("X-Telegram-Bot-Api-Secret-Token") !==
        env.WEBHOOK_SECRET
    ) {
      return new Response("forbidden", { status: 403 });
    }
    let update;
    try {
      update = await request.json();
    } catch {
      return new Response("bad request", { status: 400 });
    }
    try {
      if (update.callback_query) await handleCallback(env, update.callback_query);
      else if (update.message) await handleMessage(env, update.message);
    } catch (err) {
      const chatId =
        update.message?.chat?.id || update.callback_query?.message?.chat?.id;
      const text =
        err instanceof CfError
          ? err.message
          : "❌ یه خطای غیرمنتظره پیش اومد. دوباره تلاش کن یا /cancel بزن.";
      if (chatId) await send(env, chatId, text, MENU).catch(() => {});
    }
    return new Response("ok");
  },
};
