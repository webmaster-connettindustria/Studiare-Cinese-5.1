/* 字帖 · Worker delle statistiche di famiglia — Cloudflare Workers + KV
 *
 * Cosa serve nel pannello Cloudflare:
 *   - Binding KV con nome  STATS        (namespace: "statistiche")
 *   - Variabile segreta     FAMILY_KEY  (la frase che scegli tu)
 *   - Variabile normale     ORIGIN      (es. https://tuonome.github.io) — opzionale ma consigliata
 *
 * Modello dei dati (una riga per utente e per giorno: due dispositivi non si sovrascrivono)
 *   u:<userId>              -> { id, name, sub, emoji, seen }
 *   d:<userId>:<YYYY-MM-DD> -> { done, clean, ok, bad, items }
 *
 * Fusione: per ogni campo numerico il server tiene il MASSIMO fra quello che ha
 * e quello che riceve. I contatori giornalieri solo crescono, quindi se lo stesso
 * utente scrive dall'iPad e dall'iPhone nello stesso giorno non si perde nulla.
 *
 * Rotte
 *   GET  /ping                      -> stato e versione
 *   POST /sync    {user, day, stats}-> salva e restituisce la famiglia
 *   GET  /family?days=30            -> solo lettura
 *   POST /forget  {userId}          -> cancella un utente e i suoi giorni
 */

const VERSION = 'worker-1.0';
const MAXDAYS = 120;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = corsHeaders(req, env);

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    if (url.pathname === '/ping')
      return json({ ok: true, version: VERSION, keyRequired: true }, 200, cors);

    // --- da qui serve la chiave di famiglia ---
    const given = req.headers.get('x-family-key') || url.searchParams.get('k') || '';
    if (!env.FAMILY_KEY || given !== env.FAMILY_KEY)
      return json({ error: 'chiave di famiglia non valida' }, 401, cors);

    try {
      if (url.pathname === '/family' && req.method === 'GET') {
        const days = clamp(parseInt(url.searchParams.get('days') || '30', 10), 1, MAXDAYS);
        return json(await family(env, days), 200, cors);
      }

      if (url.pathname === '/sync' && req.method === 'POST') {
        const body = await req.json();
        const user = sanitizeUser(body.user);
        const day = sanitizeDay(body.day);
        const stats = sanitizeStats(body.stats);
        if (!user || !day) return json({ error: 'utente o giorno non validi' }, 400, cors);

        const prevU = await env.STATS.get('u:' + user.id, 'json');
        await env.STATS.put('u:' + user.id, JSON.stringify({
          id: user.id,
          name: user.name || (prevU && prevU.name) || user.id,
          sub: user.sub || (prevU && prevU.sub) || '',
          emoji: user.emoji || (prevU && prevU.emoji) || '',
          seen: new Date().toISOString()
        }));

        const dk = 'd:' + user.id + ':' + day;
        const prev = (await env.STATS.get(dk, 'json')) || {};
        await env.STATS.put(dk, JSON.stringify(mergeMax(prev, stats)));

        const days = clamp(parseInt(body.days || 30, 10), 1, MAXDAYS);
        return json(await family(env, days), 200, cors);
      }

      if (url.pathname === '/forget' && req.method === 'POST') {
        const body = await req.json();
        const id = safeId(body.userId);
        if (!id) return json({ error: 'userId non valido' }, 400, cors);
        const list = await env.STATS.list({ prefix: 'd:' + id + ':' });
        await Promise.all(list.keys.map(k => env.STATS.delete(k.name)));
        await env.STATS.delete('u:' + id);
        return json({ ok: true, removed: id, days: list.keys.length }, 200, cors);
      }

      return json({ error: 'rotta sconosciuta' }, 404, cors);
    } catch (e) {
      return json({ error: 'errore interno', detail: String(e).slice(0, 120) }, 500, cors);
    }
  }
};

/* ------------------------------------------------------------------ helpers */
function corsHeaders(req, env) {
  const allowed = (env.ORIGIN || '').trim();
  const origin = req.headers.get('Origin') || '';
  const ok = !allowed || allowed.split(/[,\s]+/).filter(Boolean).indexOf(origin) !== -1;
  return {
    'Access-Control-Allow-Origin': ok && origin ? origin : (allowed.split(/[,\s]+/)[0] || '*'),
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,x-family-key',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}
const json = (obj, status, headers) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, headers)
  });
const clamp = (n, a, b) => Math.max(a, Math.min(b, isNaN(n) ? a : n));
const safeId = s => (typeof s === 'string' && /^[a-z0-9_-]{1,24}$/i.test(s) ? s.toLowerCase() : null);
function sanitizeDay(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(s + 'T00:00:00Z');
  if (isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) return null;   // scarta 2026-13-99
  const skew = (d.getTime() - Date.now()) / 86400000;
  if (skew > 2 || skew < -400) return null;                                     // orologio del dispositivo assurdo
  return s;
}
function sanitizeUser(u) {
  if (!u || typeof u !== 'object') return null;
  const id = safeId(u.id);
  if (!id) return null;
  const cut = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  return { id, name: cut(u.name, 24), sub: cut(u.sub, 24), emoji: cut(u.emoji, 8) };
}
const FIELDS = ['done', 'clean', 'ok', 'bad', 'items'];
function sanitizeStats(s) {
  const out = {};
  for (const f of FIELDS) {
    const v = s && Number(s[f]);
    out[f] = Number.isFinite(v) && v >= 0 ? Math.min(Math.round(v), 1e6) : 0;
  }
  return out;
}
function mergeMax(a, b) {
  const out = {};
  for (const f of FIELDS) out[f] = Math.max(Number(a[f]) || 0, Number(b[f]) || 0);
  return out;
}
function daysBack(n) {
  const out = [], t = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() - i));
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}
async function family(env, days) {
  const ul = await env.STATS.list({ prefix: 'u:' });
  const users = [];
  for (const k of ul.keys) {
    const u = await env.STATS.get(k.name, 'json');
    if (u) users.push(u);
  }
  const window = daysBack(days);
  const out = [];
  for (const u of users) {
    const byDay = {};
    const tot = { done: 0, clean: 0, ok: 0, bad: 0, items: 0 };
    const rows = await Promise.all(window.map(d => env.STATS.get('d:' + u.id + ':' + d, 'json')));
    rows.forEach((r, i) => {
      if (!r) return;
      byDay[window[i]] = r;
      for (const f of FIELDS) tot[f] += Number(r[f]) || 0;
    });
    let streak = 0;
    for (const d of window) { if (byDay[d] && byDay[d].done > 0) streak++; else break; }
    out.push({ user: u, today: byDay[window[0]] || null, byDay, tot, streak });
  }
  out.sort((a, b) => b.tot.done - a.tot.done);
  return { version: VERSION, days, generated: new Date().toISOString(), family: out };
}
