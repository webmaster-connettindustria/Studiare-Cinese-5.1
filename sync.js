/* 字帖 · sincronizzazione con il Worker di famiglia.
 *
 * Regola non negoziabile: il locale è la fonte della verità durante la sessione.
 * Qui dentro non si legge né si scrive niente che serva a far funzionare la scrittura:
 * è solo un travaso che avviene all'apertura, alla chiusura e ogni tanto.
 * Se il Worker è spento, irraggiungibile o senza chiave, l'app non se ne accorge.
 */
'use strict';
window.SYNC = (function () {
  const CFG = 'zt3:sync';                 // { url, key, days }
  let cfg = { url: '', key: '', days: 30 };
  let last = { at: 0, ok: null, error: '', family: null };
  const listeners = [];

  const on = fn => listeners.push(fn);
  const emit = () => listeners.forEach(fn => { try { fn(last); } catch (e) {} });
  const configured = () => !!(cfg.url && cfg.key);
  const state = () => ({ configured: configured(), url: cfg.url, days: cfg.days,
                         at: last.at, ok: last.ok, error: last.error, family: last.family });

  async function load(DB) {
    try { const raw = await DB.get(CFG); if (raw) cfg = Object.assign(cfg, JSON.parse(raw)); } catch (e) {}
    return configured();
  }
  async function save(DB, next) {
    cfg = Object.assign(cfg, next || {});
    cfg.url = (cfg.url || '').trim().replace(/\/+$/, '');
    await DB.set(CFG, JSON.stringify(cfg));
    return configured();
  }
  async function clear(DB) { cfg = { url: '', key: '', days: 30 }; await DB.set(CFG, JSON.stringify(cfg)); emit(); }

  function req(path, opts) {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 9000);           // niente attese infinite
    return fetch(cfg.url + path, Object.assign({
      signal: c.signal, cache: 'no-store',
      headers: Object.assign({ 'x-family-key': cfg.key }, (opts && opts.body) ? { 'Content-Type': 'application/json' } : {})
    }, opts)).finally(() => clearTimeout(t));
  }

  async function ping(url) {
    const base = (url || cfg.url || '').trim().replace(/\/+$/, '');
    if (!base) return { ok: false, error: 'indirizzo mancante' };
    try {
      const r = await fetch(base + '/ping', { cache: 'no-store' });
      const d = await r.json();
      return { ok: !!d.ok, version: d.version };
    } catch (e) { return { ok: false, error: 'indirizzo non raggiungibile' }; }
  }

  /* push dei contatori di oggi + pull della famiglia. Non lancia mai: restituisce l'esito. */
  async function push(user, day, stats) {
    if (!configured()) return { ok: false, error: 'non configurato' };
    try {
      const r = await req('/sync', { method: 'POST', body: JSON.stringify({ user, day, stats, days: cfg.days }) });
      if (r.status === 401) throw new Error('chiave di famiglia rifiutata');
      if (!r.ok) throw new Error('errore ' + r.status);
      const d = await r.json();
      last = { at: Date.now(), ok: true, error: '', family: d.family || [] };
      emit(); return { ok: true, family: last.family };
    } catch (e) {
      last = { at: Date.now(), ok: false, error: msg(e), family: last.family };
      emit(); return { ok: false, error: last.error };
    }
  }
  async function pull() {
    if (!configured()) return { ok: false, error: 'non configurato' };
    try {
      const r = await req('/family?days=' + cfg.days);
      if (r.status === 401) throw new Error('chiave di famiglia rifiutata');
      if (!r.ok) throw new Error('errore ' + r.status);
      const d = await r.json();
      last = { at: Date.now(), ok: true, error: '', family: d.family || [] };
      emit(); return { ok: true, family: last.family };
    } catch (e) {
      last = { at: Date.now(), ok: false, error: msg(e), family: last.family };
      emit(); return { ok: false, error: last.error };
    }
  }
  async function forget(userId) {
    if (!configured()) return { ok: false, error: 'non configurato' };
    try {
      const r = await req('/forget', { method: 'POST', body: JSON.stringify({ userId }) });
      return { ok: r.ok };
    } catch (e) { return { ok: false, error: msg(e) }; }
  }
  function msg(e) {
    const s = String(e && e.message || e);
    if (/abort/i.test(s)) return 'il server non ha risposto in tempo';
    if (/Failed to fetch|NetworkError|Load failed/i.test(s)) return 'nessuna connessione al server';
    return s.slice(0, 80);
  }
  return { load, save, clear, ping, push, pull, forget, state, on, configured };
})();
