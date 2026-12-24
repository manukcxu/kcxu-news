// Counts page views for the KCXU reading report: day, page, and visitor's city. No cookies, no IP stored.
export async function onRequestPost({ request, env }) {
  const done = new Response(null, { status: 204 });
  const origin = request.headers.get('origin');
  if (!origin || new URL(origin).host !== new URL(request.url).host) return done;
  if (/bot|crawl|spider|headless|preview/i.test(request.headers.get('user-agent') || '')) return done;
  const path = (await request.text()).slice(0, 160);
  if (!/^\/[a-z0-9\-/]*$/i.test(path)) return done;
  const cf = request.cf || {};
  await env.ANALYTICS.prepare(
    'INSERT INTO views(day,path,country,region,city,n) VALUES(?,?,?,?,?,1) ON CONFLICT DO UPDATE SET n=n+1',
  )
    .bind(new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' }), path, cf.country || '', cf.region || '', cf.city || '')
    .run();
  return done;
}
