/**
 * Cloudflare Worker (Gratis) untuk Pencatat Pengunjung Portofolio Muhammad Rizki, S.E.
 *
 * Cara pasang (di akun Cloudflare milik Rizki):
 * 1. Buat Worker baru di dashboard Cloudflare (Workers & Pages -> Create Worker).
 * 2. Buat KV Namespace baru bernama `VISITS_KV`, lalu bind ke Worker dengan nama variabel `VISITS_KV`.
 * 3. Tempel kode ini lalu klik Deploy.
 * 4. Salin URL Worker (mis. https://rizki-visits.akun.workers.dev) ke `assets/visitor-config.js`.
 *
 * Catatan: Endpoint ini mencatat kunjungan dari browser normal maupun Tab Samaran (Incognito),
 * lengkap dengan kota/negara dari `request.cf`, tag penerima (`?ref=`), perangkat, browser, & klik.
 */

const MAX_VISITS = 250;
const KV_KEY = 'visits_log';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store'
  };
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders()
    }
  });
}

function maskIp(ip) {
  if (!ip) return '';
  if (ip.includes('.')) {
    const parts = ip.split('.');
    return parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}.x` : ip;
  }
  return ip.split(':').slice(0, 3).join(':') + ':x';
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if (!env.VISITS_KV) {
      return jsonResponse({ ok: false, error: 'Missing VISITS_KV binding' }, 500);
    }

    if (request.method === 'GET') {
      const raw = await env.VISITS_KV.get(KV_KEY);
      const visits = raw ? JSON.parse(raw) : [];
      return jsonResponse({ ok: true, mode: 'cloudflare-worker', total: visits.length, visits });
    }

    if (request.method === 'DELETE') {
      await env.VISITS_KV.put(KV_KEY, '[]');
      return jsonResponse({ ok: true, mode: 'cloudflare-worker', total: 0, visits: [] });
    }

    if (request.method === 'POST') {
      let payload = {};
      try {
        payload = await request.json();
      } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400);
      }

      const raw = await env.VISITS_KV.get(KV_KEY);
      const visits = raw ? JSON.parse(raw) : [];
      const nowIso = new Date().toISOString();
      const sessionId = String(payload.sessionId || '').slice(0, 80);
      const eventLabel = String(payload.eventLabel || '').slice(0, 120);

      const cf = request.cf || {};
      const city = cf.city || '';
      const country = cf.country || '';
      const region = cf.region || '';
      const ip = maskIp(request.headers.get('CF-Connecting-IP') || '');
      const locParts = [city, region, country].filter(Boolean);
      const location = locParts.length ? `${locParts.join(', ')}${ip ? ` (${ip})` : ''}` : ip || '-';

      const existing = sessionId ? visits.find((v) => v.sessionId === sessionId) : null;
      if (existing) {
        if (eventLabel && !existing.events.includes(eventLabel)) {
          existing.events.push(eventLabel);
        }
        existing.lastSeen = nowIso;
        if (payload.page) existing.page = String(payload.page).slice(0, 80);
      } else {
        visits.unshift({
          sessionId: sessionId || crypto.randomUUID(),
          timestamp: nowIso,
          lastSeen: nowIso,
          ref: String(payload.ref || '').slice(0, 80),
          lang: String(payload.lang || 'EN').slice(0, 8),
          page: String(payload.page || '/').slice(0, 80),
          referrer: String(payload.referrer || 'Direct').slice(0, 80),
          device: String(payload.device || '').slice(0, 40),
          browser: String(payload.browser || '').slice(0, 40),
          screen: String(payload.screen || '').slice(0, 30),
          timezone: String(payload.timezone || cf.timezone || '').slice(0, 60),
          location,
          events: eventLabel ? [eventLabel] : []
        });
      }

      const trimmed = visits.slice(0, MAX_VISITS);
      await env.VISITS_KV.put(KV_KEY, JSON.stringify(trimmed));
      return jsonResponse({ ok: true, mode: 'cloudflare-worker', total: trimmed.length });
    }

    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }
};
