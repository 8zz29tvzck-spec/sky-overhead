// Cloudflare Worker: a tiny relay so the display page can read live flight data.
// The free flight feeds don't let web pages read them directly (no CORS headers), so this
// fetches the feed server-side and adds the header. Only the page's own site may use it.
//
// Request: https://<your-worker>.workers.dev/?lat=-33.86&lon=151.21&nm=15

const ALLOWED_ORIGINS = ['https://8zz29tvzck-spec.github.io'];

const FEEDS = [
  (la, lo, nm) => `https://api.adsb.one/v2/point/${la}/${lo}/${nm}`,              // 1 request/s
  (la, lo, nm) => `https://opendata.adsb.fi/api/v2/lat/${la}/lon/${lo}/dist/${nm}`, // no daily cap
  (la, lo, nm) => `https://api.adsb.lol/v2/point/${la}/${lo}/${nm}`,              // 500 requests/day
];

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Vary': 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (origin && !ALLOWED_ORIGINS.includes(origin)) return new Response('Forbidden', { status: 403, headers: cors });

    const u = new URL(request.url);
    const lat = Number(u.searchParams.get('lat')), lon = Number(u.searchParams.get('lon'));
    const nm = Math.min(Math.max(Number(u.searchParams.get('nm')) || 15, 1), 50);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
      return new Response('Bad location', { status: 400, headers: cors });
    }
    const la = lat.toFixed(4), lo = lon.toFixed(4);

    // Share one upstream call between viewers for 5 seconds.
    const cache = caches.default;
    const key = new Request(`https://cache.local/${la}/${lo}/${nm}`);
    const hit = await cache.match(key);
    if (hit) return new Response(hit.body, { headers: { ...cors, 'Content-Type': 'application/json', 'X-Feed': hit.headers.get('X-Feed') || '' } });

    const problems = [];
    for (let i = 0; i < FEEDS.length; i++) {
      try {
        const r = await fetch(FEEDS[i](la, lo, nm), { headers: { 'User-Agent': 'sky-overhead display (personal)' } });
        if (!r.ok) { problems.push(`feed ${i}: HTTP ${r.status}`); continue; }
        const j = await r.json();
        const body = JSON.stringify({ ac: j.ac || j.aircraft || [], feed: i });
        ctx.waitUntil(cache.put(key, new Response(body, { headers: { 'Cache-Control': 'max-age=5', 'X-Feed': String(i) } })));
        return new Response(body, { headers: { ...cors, 'Content-Type': 'application/json', 'X-Feed': String(i) } });
      } catch (e) { problems.push(`feed ${i}: ${e.message}`); }
    }
    return new Response(JSON.stringify({ error: 'All flight feeds are unavailable', problems }), { status: 502, headers: { ...cors, 'Content-Type': 'application/json' } });
  },
};
