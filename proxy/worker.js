// Cloudflare Worker: a tiny relay so the display page can read live flight data.
// The free flight feeds don't let web pages read them directly (no CORS headers), or need a key that
// mustn't be public, so this fetches the feed server-side. Only the page's own site may use it.
//
// Request: https://<your-worker>.workers.dev/?lat=-33.86&lon=151.21&nm=15
// One flight anywhere: https://<your-worker>.workers.dev/?callsign=QFA1
// Check:   https://<your-worker>.workers.dev/?status   (version, and which keys are set)
//
// Keys go in the Worker's Settings > Variables and Secrets, never in this file. All are optional:
//   ADSB_LOL_KEY       free key from adsb.lol: its own daily allowance
//   FLYITALY_KEY       free key from flyitalyadsb.com: 300,000 requests a month
//   OPENSKY_CLIENT_ID, OPENSKY_CLIENT_SECRET

const VERSION = 6;
const ALLOWED_ORIGINS = ['https://8zz29tvzck-spec.github.io'];
const AGENT = 'sky-overhead display (personal, non-commercial)';
const FRESH = 25e3, KEEP = 300e3;   // share an answer for 25 s; repeat it for up to 5 minutes if every source fails

const get = (url, headers = {}, more = {}) => fetch(url, { ...more, headers: { 'User-Agent': AGENT, ...headers }, signal: AbortSignal.timeout(6000) });
class Refused extends Error { constructor(r) { super('HTTP ' + r.status); this.status = r.status; this.retry = Number(r.headers.get('Retry-After')) || 0; } }
const json = async r => { if (!r.ok) throw new Refused(r); return r.json(); };
const list = j => { const a = j.ac || j.aircraft; if (!Array.isArray(a)) throw new Error('unexpected answer: ' + Object.keys(j).slice(0, 8)); return a; };

// Sources in the order they are tried. `flight` finds one callsign anywhere in the world. `daily` tells the page how many requests a day it may plan for.
const SOURCES = [
  { name: 'adsb.lol (key)', needs: ['ADSB_LOL_KEY'], daily: 1000,
    load: async (e, la, lo, nm) => list(await json(await get(`https://api.adsb.lol/v2/point/${la}/${lo}/${nm}`, { 'x-api-key': e.ADSB_LOL_KEY }))),
    flight: async (e, cs) => list(await json(await get(`https://api.adsb.lol/v2/callsign/${cs}`, { 'x-api-key': e.ADSB_LOL_KEY }))) },
  { name: 'FlyItalyADSB', needs: ['FLYITALY_KEY'], daily: 9000,
    load: async (e, la, lo, nm) => list(await json(await get(`https://api.flyitalyadsb.com/v2/lat/${la}/lon/${lo}/dist/${Math.ceil(nm * 1.852)}`, { 'X-Api-Key': e.FLYITALY_KEY }))),
    flight: async (e, cs) => {   // this one answers with the plane itself, or 404 when it isn't in the air
      const r = await get(`https://api.flyitalyadsb.com/v2/callsign/${cs}`, { 'X-Api-Key': e.FLYITALY_KEY });
      if (r.status === 404) return [];
      const j = await json(r); return j.hex ? [j] : list(j);
    } },
  { name: 'adsb.fi', needs: [], daily: 5000,
    load: async (e, la, lo, nm) => list(await json(await get(`https://opendata.adsb.fi/api/v3/lat/${la}/lon/${lo}/dist/${nm}`))),
    flight: async (e, cs) => list(await json(await get(`https://opendata.adsb.fi/api/v2/callsign/${cs}`))) },
  { name: 'adsb.lol', needs: [], daily: 500,
    load: async (e, la, lo, nm) => list(await json(await get(`https://api.adsb.lol/v2/point/${la}/${lo}/${nm}`))),
    flight: async (e, cs) => list(await json(await get(`https://api.adsb.lol/v2/callsign/${cs}`))) },
  { name: 'AvioADSB', needs: [], daily: 100,
    load: async (e, la, lo, nm) => list(await json(await get(`https://avioadsb.org/v1/point/${la}/${lo}/${Math.min(nm, 100)}`))),
    flight: async (e, cs) => list(await json(await get(`https://avioadsb.org/v1/callsign/${cs}`))) },
  { name: 'OpenSky', needs: ['OPENSKY_CLIENT_ID', 'OPENSKY_CLIENT_SECRET'], daily: 3800, load: openSky },
];

let osToken = null, osTokenExp = 0;
async function openSky(env, lat, lon, nm) {
  if (!osToken || Date.now() > osTokenExp) {
    const j = await json(await get('https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token',
      { 'Content-Type': 'application/x-www-form-urlencoded' },
      { method: 'POST', body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.OPENSKY_CLIENT_ID, client_secret: env.OPENSKY_CLIENT_SECRET }) }));
    osToken = j.access_token; osTokenExp = Date.now() + (j.expires_in - 300) * 1000;
  }
  const la = Number(lat), lo = Number(lon), dLat = nm * 1.852 / 111.32, dLon = dLat / Math.cos(la * Math.PI / 180);
  const j = await json(await get(`https://opensky-network.org/api/states/all?lamin=${(la - dLat).toFixed(4)}&lomin=${(lo - dLon).toFixed(4)}&lamax=${(la + dLat).toFixed(4)}&lomax=${(lo + dLon).toFixed(4)}`, { Authorization: 'Bearer ' + osToken }));
  // Convert to the shape the other sources share.
  return (j.states || []).filter(s => s[6] != null && s[5] != null && !s[8] && s[7] != null).map(s => ({
    hex: s[0], flight: (s[1] || '').trim(), t: '', r: '', alt_baro: Math.round(s[7] * 3.28084), gs: (s[9] || 0) / 0.514444,
    baro_rate: Math.round((s[11] || 0) * 196.85), track: s[10] ?? 0, squawk: s[14] || '', lat: s[6], lon: s[5],
  }));
}

// Remember answers and refusals in this Worker's memory, and in Cloudflare's cache for its other copies.
const memory = new Map();
async function recall(key) {
  const m = memory.get(key);
  if (m && m.until > Date.now()) return m.value;
  try { const r = await caches.default.match(new Request('https://cache.local/v4/' + key)); if (r) return await r.json(); } catch {}
  return null;
}
async function remember(key, value, ms) {
  if (memory.size > 200) memory.clear();
  memory.set(key, { value, until: Date.now() + ms });
  try { await caches.default.put(new Request('https://cache.local/v4/' + key), new Response(JSON.stringify(value), { headers: { 'Cache-Control': 'max-age=' + Math.ceil(ms / 1000) } })); } catch {}
}

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    const headers = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
      'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Vary': 'Origin', 'Content-Type': 'application/json', 'Cache-Control': 'no-store',
    };
    const reply = (body, status = 200) => new Response(JSON.stringify({ ...body, version: VERSION }), { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    if (origin && !ALLOWED_ORIGINS.includes(origin)) return reply({ error: 'Forbidden' }, 403);

    const ready = SOURCES.filter(s => s.needs.every(k => env[k]));
    const q = new URL(request.url).searchParams;
    if (q.has('status')) return reply({ sources: ready.map(s => s.name) });

    const callsign = (q.get('callsign') || '').toUpperCase();
    if (q.has('callsign') && !/^[A-Z0-9]{3,8}$/.test(callsign)) return reply({ error: 'Bad callsign' }, 400);
    const lat = parseFloat(q.get('lat')), lon = parseFloat(q.get('lon')), nm = Math.min(Math.max(Math.round(Number(q.get('nm'))) || 15, 1), 150);
    if (!callsign && !(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return reply({ error: 'Bad location' }, 400);
    const la = lat.toFixed(2), lo = lon.toFixed(2);   // about 1 km: nearby viewers share answers
    const key = callsign ? 'flight/' + callsign : `${la}/${lo}/${nm}`;
    const send = s => reply({ ...s, age: Math.round((Date.now() - s.at) / 1000) });

    const saved = await recall(key);
    if (saved && Date.now() - saved.at < FRESH) return send(saved);

    const problems = [];
    for (const s of ready) {
      if (callsign && !s.flight) continue;
      const restKey = 'rest/' + encodeURIComponent(s.name);
      const resting = await recall(restKey);
      if (resting) { problems.push(`${s.name}: ${resting}, resting`); continue; }
      try {
        const answer = { ac: await (callsign ? s.flight(env, callsign) : s.load(env, la, lo, nm)), source: s.name, daily: s.daily, at: Date.now(), problems };
        ctx.waitUntil(remember(key, answer, KEEP));
        return send(answer);
      } catch (e) {
        problems.push(`${s.name}: ${e.message}`);
        if (callsign && ![401, 403, 429].includes(e.status)) continue;   // a failed search says nothing about the source's main feed
        // Leave a source that refused alone for a while: that saves its allowance and keeps every answer quick.
        const seconds = e.status === 429 ? Math.min(Math.max(e.retry, 60), 1800) : e.status === 401 || e.status === 403 ? 1800 : 300;
        await remember(restKey, e.message, seconds * 1000);
      }
    }
    if (saved) return send({ ...saved, problems });
    return reply({ error: 'All flight feeds are unavailable', problems }, 502);
  },
};
