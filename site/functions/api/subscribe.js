// Stores newsletter signups in the SUBSCRIBERS KV namespace (one record per email)
// and forwards valid signups server-side to BillionMail ("Kcxu News" contact group).
// If N8N_WEBHOOK_URL is set on the Pages project, each signup is also forwarded there.
const TOPICS = ['local', 'regional', 'state', 'national', 'global', 'politics', 'weather'];
const LANGS = ['en', 'es', 'vi', 'zh', 'tl'];
const EMAIL_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
const DEFAULT_BILLIONMAIL_URL = 'https://mail.kcxumail.com/api/subscribe/submit';
const DEFAULT_BILLIONMAIL_TOKEN = 'b8b117373f5a2da5';

function isValidEmail(email) {
  if (!email || email.length > 254 || email.includes('..')) return false;
  const at = email.indexOf('@');
  if (at <= 0 || at > 64 || at !== email.lastIndexOf('@')) return false;
  const local = email.slice(0, at);
  if (local.startsWith('.') || local.endsWith('.')) return false;
  return EMAIL_RE.test(email);
}

async function forwardToBillionMail(email, url, token) {
  if (!url || !token) return { status: 'skipped', ok: false };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, token }),
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    });
    const location = res.headers.get('location') || '';
    let pathname = '';
    if (location) {
      try {
        pathname = new URL(location, url).pathname;
      } catch {
        pathname = location;
      }
    }
    const isRedirect = res.status >= 300 && res.status < 400;
    if (isRedirect && pathname.endsWith('/subscribe_success.html')) {
      return { status: 'subscribed', ok: true };
    }
    if (isRedirect && pathname.endsWith('/already_subscribed.html')) {
      return { status: 'already_subscribed', ok: true };
    }
    return { status: 'failed', ok: false };
  } catch {
    return { status: 'error', ok: false };
  }
}

export async function onRequestPost({ request, env, waitUntil }) {
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');
  const reply = (ok, status, extra = {}) =>
    wantsJson
      ? Response.json({ ok, ...extra }, { status })
      : Response.redirect(new URL(ok ? '/newsletter/?joined=1' : '/newsletter/?error=1', request.url), 303);

  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return reply(false, 403);

  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(false, 400);
  }
  if (form.get('website')) return reply(true, 200); // hidden field only bots fill in

  const email = String(form.get('email') || '').trim().toLowerCase();
  if (!isValidEmail(email)) return reply(false, 400);

  const lang = LANGS.includes(form.get('lang')) ? form.get('lang') : 'en';
  const topic = TOPICS.includes(form.get('topic')) ? form.get('topic') : null;
  // no leading = + - @ so a name can never run as a spreadsheet formula
  const name = String(form.get('name') || '').replace(/[\u0000-\u001f]/g, ' ').trim().replace(/^[=+\-@\s]+/, '').slice(0, 80);
  const saved = (await env.SUBSCRIBERS.get(email, 'json')) || { joined_at: new Date().toISOString() };
  // wiki highlights are on by default; the checkbox is sent only when ticked, the page marks the form with wiki_present
  const wiki = form.has('wiki_present') ? form.get('wiki') === '1' : saved.wiki !== false;
  const record = { ...saved, email, name: name || saved.name || '', lang, topic: topic || saved.topic || null, wiki };
  await env.SUBSCRIBERS.put(email, JSON.stringify(record));

  const bmUrl = env.BILLIONMAIL_URL || DEFAULT_BILLIONMAIL_URL;
  const bmToken = env.BILLIONMAIL_TOKEN || DEFAULT_BILLIONMAIL_TOKEN;
  const bm = await forwardToBillionMail(email, bmUrl, bmToken);
  const updatedRecord = { ...record, billionmail: bm.status };
  try {
    await env.SUBSCRIBERS.put(email, JSON.stringify(updatedRecord));
  } catch {}

  if (env.N8N_WEBHOOK_URL) {
    waitUntil(
      fetch(env.N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(updatedRecord),
      }).catch(() => {}),
    );
  }
  return reply(true, 200, { billionmail_synced: bm.ok });
}
