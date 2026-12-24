// Cloudflare Worker: a tiny relay so the display page can read live flight data.
// The free flight feeds don't let web pages read them directly (no CORS headers), so this
// fetches the feed server-side and adds the header. Only the page's own site may use it.
//
// Request: https://<your-worker>.workers.dev/?lat=-33.86&lon=151.21&nm=15

const ALLOWED_ORIGINS = ['https://8zz29tvzck-spec.github.io'];

// OpenSky Network: free account, OAuth client credentials kept as Worker secrets
// (OPENSKY_CLIENT_ID and OPENSKY_CLIENT_SECRET). Without them it works anonymously, with fewer requests.
const OPENSKY_TOKEN = 'https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token';
let osToken = null, osTokenExp = 0;
async function openskyToken(env) {
  if (!env.OPENSKY_CLIENT_ID || !env.OPENSKY_CLIENT_SECRET) return null;
  if (osToken && Date.now() < osTokenExp) return osToken;
  const r = await fetch(OPENSKY_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.OPENSKY_CLIENT_ID, client_secret: env.OPENSKY_CLIENT_SECRET }),
  });
  if (!r.ok) throw new Error('OpenSky token: HTTP ' + r.status);
  const j = await r.json();
  osToken = j.access_token;
  osTokenExp = Date.now() + (j.expires_in - 300) * 1000;   // refresh 5 minutes early
  return osToken;
}
// Convert OpenSky state vectors to the same shape as adsb.lol / adsb.fi ("ac" list).
function fromOpenSky(states) {
  return (states || []).filter(s => s[6] != null && s[5] != null && !s[8]).map(s => ({
    hex: s[0], flight: (s[1] || '').trim(), t: '', r: '',
    alt_baro: s[7] != null ? Math.round(s[7] * 3.28084) : null,   // metres to feet
    gs: s[9] != null ? s[9] / 0.514444 : 0,                        // m/s to knots
    track: s[10] ?? 0, lat: s[6], lon: s[5],
  })).filter(a => a.alt_baro != null);
}

const FEEDS = [
  'opensky',                                                                      // handled below
  (la, lo, nm) => `https://opendata.adsb.fi/api/v2/lat/${la}/lon/${lo}/dist/${nm}`, // no daily cap
  (la, lo, nm) => `https://api.adsb.lol/v2/point/${la}/${lo}/${nm}`,              // 500 requests/day
];

function boxAround(lat, lon, nm) {
  const dLat = nm * 1.852 / 111.32, dLon = dLat / Math.cos(lat * Math.PI / 180);
  return { la0: (lat - dLat).toFixed(4), la1: (lat + dLat).toFixed(4), lo0: (lon - dLon).toFixed(4), lo1: (lon + dLon).toFixed(4) };
}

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
    const la = lat.toFixed(2), lo = lon.toFixed(2);   // about 1 km: nearby viewers share answers

    // Share one upstream call between viewers for 30 seconds. Keep the last answer for 5 minutes in case every feed fails.
    const cache = caches.default;
    const key = new Request(`https://cache.local/v2/${la}/${lo}/${nm}`);
    const send = (saved, extra = {}) => new Response(
      JSON.stringify({ ...saved, ...extra, age: Math.round((Date.now() - saved.at) / 1000) }),
      { headers: { ...cors, 'Content-Type': 'application/json', 'X-Feed': String(saved.feed) } });
    const hit = await cache.match(key);
    const saved = hit ? await hit.json() : null;
    if (saved && Date.now() - saved.at < 30e3) return send(saved);

    // A feed that just refused is left alone for a while, so it doesn't slow every answer or use up its allowance.
    const restKey = i => new Request('https://cache.local/v2/rest/' + i);
    const rest = (i, seconds) => ctx.waitUntil(cache.put(restKey(i), new Response('1', { headers: { 'Cache-Control': 'max-age=' + seconds } })));

    const problems = [];
    for (let i = 0; i < FEEDS.length; i++) {
      if (await cache.match(restKey(i))) { problems.push(`feed ${i}: resting`); continue; }
      try {
        let ac;
        if (FEEDS[i] === 'opensky') {
          const bbox = boxAround(lat, lon, nm);
          const headers = { 'User-Agent': 'sky-overhead display (personal)' };
          const tok = await openskyToken(env);
          if (tok) headers.Authorization = 'Bearer ' + tok;
          const r = await fetch(`https://opensky-network.org/api/states/all?lamin=${bbox.la0}&lomin=${bbox.lo0}&lamax=${bbox.la1}&lomax=${bbox.lo1}`, { headers });
          if (!r.ok) { problems.push(`opensky: HTTP ${r.status}`); rest(i, 600); continue; }
          ac = fromOpenSky((await r.json()).states);
        } else {
          const r = await fetch(FEEDS[i](la, lo, nm), { headers: { 'User-Agent': 'sky-overhead display (personal)' } });
          if (!r.ok) { problems.push(`feed ${i}: HTTP ${r.status}`); rest(i, r.status === 403 ? 3600 : 120); continue; }
          const j = await r.json();
          ac = j.ac || j.aircraft || [];
        }
        const fresh = { ac, feed: i, problems, at: Date.now() };
        ctx.waitUntil(cache.put(key, new Response(JSON.stringify(fresh), { headers: { 'Cache-Control': 'max-age=300' } })));
        return send(fresh);
      } catch (e) { problems.push(`feed ${i}: ${e.message}`); rest(i, 600); }
    }
    if (saved) return send(saved, { problems });
    return new Response(JSON.stringify({ error: 'All flight feeds are unavailable', problems }), { status: 502, headers: { ...cors, 'Content-Type': 'application/json' } });
  },
};
