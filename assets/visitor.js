(() => {
  const isId = document.documentElement.lang === 'id';
  const copy = isId
    ? {
        title: 'Pengunjung Portofolio',
        close: 'Tutup',
        refresh: 'Segarkan',
        modeLocal: 'Preview Lokal (/api/visits)',
        modeCloud: 'Endpoint Online Aktif',
        modeFallback: 'Mode Browser Lokal (Butuh Endpoint Online)',
        notice:
          'Kunjungan termasuk dari Tab Samaran (Incognito) tetap tercatat (waktu, perangkat, browser, asal link, aktivitas, & lokasi bila memakai Cloudflare Worker). Browser tidak membocorkan nama asli pengunjung secara otomatis — gunakan Buat Link Khusus di bawah agar nama penerima langsung muncul.',
        genTitle: 'Buat Link Khusus (?ref=...) untuk Melacak Penerima',
        genPlaceholder: 'Contoh: HRD Bank Syariah Indonesia',
        genBtn: 'Buat & Salin Link',
        genCopied: 'Link Disalin!',
        statTotal: 'Total Kunjungan',
        statTagged: 'Via Link Khusus',
        statToday: 'Hari Ini',
        empty: 'Belum ada catatan kunjungan.',
        direct: 'Langsung (Tanpa Tag)',
        viaRef: 'Tag Penerima',
        fromSite: 'Dari',
        device: 'Perangkat',
        location: 'Lokasi',
        activity: 'Aktivitas',
        viewedOnly: 'Membaca halaman',
        settingsSummary: 'Pengaturan Pemilik & Endpoint GitHub Pages',
        ignoreLabel: 'Abaikan kunjungan dari browser ini (Mode Pemilik)',
        endpointLabel: 'URL Endpoint Online (Cloudflare Worker / Google Apps Script)',
        endpointPlaceholder: 'https://portfolio-tracker.akun-anda.workers.dev',
        saveEndpoint: 'Simpan',
        savedEndpoint: 'Tersimpan!',
        clearLogs: 'Hapus Log Tes',
        clearedLogs: 'Log Dihapus',
        fallbackHint:
          'Saat online di GitHub Pages, pasang endpoint gratis dari folder worker/ agar kunjungan dari HP/laptop orang lain masuk ke daftar ini.'
      }
    : {
        title: 'Portfolio Visitors',
        close: 'Close',
        refresh: 'Refresh',
        modeLocal: 'Local Preview (/api/visits)',
        modeCloud: 'Online Endpoint Active',
        modeFallback: 'Browser-Only Mode (Endpoint Required)',
        notice:
          'Visits from Incognito / Private tabs are still recorded (timestamp, device, browser, referrer, clicks, and approximate location when backed by a Cloudflare Worker). Browsers never expose personal names automatically — use the Custom Link generator below so a recipient label appears in this list.',
        genTitle: 'Create Tracked Link (?ref=...) for a Specific Recipient',
        genPlaceholder: 'e.g. HR Bank Mandiri Padang',
        genBtn: 'Create & Copy Link',
        genCopied: 'Link Copied!',
        statTotal: 'Total Visits',
        statTagged: 'Tagged Links',
        statToday: 'Today',
        empty: 'No visits recorded yet.',
        direct: 'Direct (No Tag)',
        viaRef: 'Recipient Tag',
        fromSite: 'Referrer',
        device: 'Device',
        location: 'Location',
        activity: 'Activity',
        viewedOnly: 'Browsed page',
        settingsSummary: 'Owner Settings & GitHub Pages Endpoint',
        ignoreLabel: 'Ignore visits from this browser (Owner Mode)',
        endpointLabel: 'Online Endpoint URL (Cloudflare Worker / Google Apps Script)',
        endpointPlaceholder: 'https://portfolio-tracker.your-account.workers.dev',
        saveEndpoint: 'Save',
        savedEndpoint: 'Saved!',
        clearLogs: 'Clear Test Logs',
        clearedLogs: 'Cleared',
        fallbackHint:
          'When deployed to GitHub Pages, connect a free endpoint from worker/ so visits from other devices sync here.'
      };

  const countBadges = [...document.querySelectorAll('[data-visitor-count]')];
  const openBtns = [...document.querySelectorAll('[data-visitor-open]')];
  if (!openBtns.length) return;

  const LS_ENDPOINT = 'mr_tracker_endpoint';
  const LS_IGNORE = 'mr_ignore_self';
  const LS_FALLBACK_VISITS = 'mr_fallback_visits_v1';
  const SS_SESSION = 'mr_visit_session_id';
  const SS_REF = 'mr_visit_ref';

  function getEndpointInfo() {
    const custom = (localStorage.getItem(LS_ENDPOINT) || '').trim();
    if (custom) return { url: custom, mode: 'cloud' };
    const configured = (window.VISITOR_TRACKER_CONFIG?.endpoint || '').trim();
    if (configured) return { url: configured, mode: 'cloud' };
    if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
      return { url: `${location.origin}/api/visits`, mode: 'local' };
    }
    return { url: '', mode: 'fallback' };
  }

  function getSessionId() {
    let id = sessionStorage.getItem(SS_SESSION);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SS_SESSION, id);
    }
    return id;
  }

  function getRefTag() {
    const params = new URLSearchParams(location.search);
    const raw = (
      params.get('ref') ||
      params.get('to') ||
      params.get('from') ||
      params.get('utm_source') ||
      ''
    ).trim();
    if (raw) {
      const clean = raw.slice(0, 80);
      sessionStorage.setItem(SS_REF, clean);
      return clean;
    }
    return (sessionStorage.getItem(SS_REF) || '').trim();
  }

  function parseDeviceAndBrowser() {
    const ua = navigator.userAgent || '';
    let device = 'Desktop';
    if (/iPhone|iPad|iPod/i.test(ua)) device = 'iPhone / iPad';
    else if (/Android/i.test(ua)) device = /Mobile/i.test(ua) ? 'Android Phone' : 'Android Tablet';
    else if (/Windows/i.test(ua)) device = 'Windows PC';
    else if (/Macintosh|Mac OS X/i.test(ua)) device = 'Mac';
    else if (/Linux/i.test(ua)) device = 'Linux';

    let browser = 'Browser';
    if (/Edg\//i.test(ua)) browser = 'Edge';
    else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browser = 'Opera';
    else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
    else if (/Firefox\//i.test(ua)) browser = 'Firefox';
    else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';

    return { device, browser };
  }

  function parseReferrer() {
    const refUrl = document.referrer || '';
    if (!refUrl) return 'Direct';
    try {
      const host = new URL(refUrl).hostname.toLowerCase();
      if (host === location.hostname.toLowerCase()) return 'Internal';
      if (host.includes('wa.me') || host.includes('whatsapp')) return 'WhatsApp';
      if (host.includes('linkedin')) return 'LinkedIn';
      if (host.includes('instagram')) return 'Instagram';
      if (host.includes('google')) return 'Google';
      if (host.includes('github')) return 'GitHub';
      return host;
    } catch {
      return 'Direct';
    }
  }

  function readFallbackVisits() {
    try {
      const parsed = JSON.parse(localStorage.getItem(LS_FALLBACK_VISITS) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeFallbackVisits(list) {
    try {
      localStorage.setItem(LS_FALLBACK_VISITS, JSON.stringify(list.slice(0, 100)));
    } catch {
      // Ignore storage errors
    }
  }

  function setBadgeCount(num) {
    const safeNum = Number.isFinite(num) ? num : 0;
    countBadges.forEach((el) => {
      el.textContent = String(safeNum);
    });
  }

  async function sendVisit(eventLabel = '') {
    if (localStorage.getItem(LS_IGNORE) === '1') return;

    const { device, browser } = parseDeviceAndBrowser();
    const payload = {
      sessionId: getSessionId(),
      ref: getRefTag(),
      lang: isId ? 'ID' : 'EN',
      page: location.pathname || '/',
      referrer: parseReferrer(),
      device,
      browser,
      screen: `${window.screen?.width || window.innerWidth}x${window.screen?.height || window.innerHeight}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      eventLabel
    };

    const ep = getEndpointInfo();
    if (ep.mode === 'fallback') {
      const items = readFallbackVisits();
      const idx = items.findIndex((item) => item.sessionId === payload.sessionId);
      const nowIso = new Date().toISOString();
      if (idx >= 0) {
        if (eventLabel && !items[idx].events.includes(eventLabel)) {
          items[idx].events.push(eventLabel);
        }
        items[idx].lastSeen = nowIso;
        items[idx].page = payload.page;
      } else {
        items.unshift({
          ...payload,
          timestamp: nowIso,
          lastSeen: nowIso,
          location: 'This Browser (Fallback)',
          events: eventLabel ? [eventLabel] : []
        });
      }
      writeFallbackVisits(items);
      setBadgeCount(items.length);
      return;
    }

    try {
      const res = await fetch(ep.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.total === 'number') setBadgeCount(data.total);
      }
    } catch {
      // Fail silently so portfolio UX is never disrupted
    }
  }

  async function fetchVisits() {
    const ep = getEndpointInfo();
    if (ep.mode === 'fallback') {
      const visits = readFallbackVisits();
      return { mode: 'fallback', total: visits.length, visits };
    }
    try {
      const res = await fetch(ep.url, { method: 'GET', cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const visits = Array.isArray(data.visits)
        ? data.visits
        : data.visits
          ? [data.visits]
          : [];
      return {
        mode: ep.mode,
        total: typeof data.total === 'number' ? data.total : visits.length,
        visits
      };
    } catch {
      const visits = readFallbackVisits();
      return { mode: 'fallback', total: visits.length, visits };
    }
  }

  // Build Visitor Drawer DOM safely
  const modal = document.createElement('div');
  modal.className = 'vmodal';
  modal.id = 'visitor-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-hidden', 'true');
  modal.setAttribute('aria-labelledby', 'vmodal-title');

  modal.innerHTML = `
    <div class="vmodal__dialog">
      <div class="vmodal__head">
        <div>
          <h2 class="vmodal__title" id="vmodal-title"></h2>
          <span class="vmodal__status" data-v-status></span>
        </div>
        <div class="vmodal__actions">
          <button class="btn btn--line btn--sm" type="button" data-v-refresh><span></span></button>
          <button class="btn btn--ink btn--sm" type="button" data-v-close><span></span></button>
        </div>
      </div>

      <p class="vmodal__notice" data-v-notice></p>

      <div class="vmodal__gen">
        <label class="vmodal__label" for="v-ref-input" data-v-gen-label></label>
        <div class="vmodal__gen-row">
          <input class="vmodal__input" id="v-ref-input" type="text" maxlength="60" autocomplete="off">
          <button class="btn btn--ink btn--sm" type="button" data-v-gen-btn><span></span></button>
        </div>
        <code class="vmodal__preview" data-v-gen-preview></code>
      </div>

      <div class="vmodal__stats">
        <div class="vstat">
          <span class="vstat__num" data-v-stat-total>0</span>
          <span class="vstat__lbl" data-v-lbl-total></span>
        </div>
        <div class="vstat">
          <span class="vstat__num" data-v-stat-tagged>0</span>
          <span class="vstat__lbl" data-v-lbl-tagged></span>
        </div>
        <div class="vstat">
          <span class="vstat__num" data-v-stat-today>0</span>
          <span class="vstat__lbl" data-v-lbl-today></span>
        </div>
      </div>

      <ul class="vlist" data-v-list></ul>

      <details class="vmodal__settings">
        <summary data-v-settings-summary></summary>
        <div class="vmodal__settings-body">
          <label class="vcheck">
            <input type="checkbox" data-v-ignore>
            <span data-v-ignore-label></span>
          </label>
          <div class="vmodal__ep">
            <label class="vmodal__label" for="v-ep-input" data-v-ep-label></label>
            <div class="vmodal__gen-row">
              <input class="vmodal__input" id="v-ep-input" type="url" autocomplete="off">
              <button class="btn btn--line btn--sm" type="button" data-v-ep-save><span></span></button>
              <button class="btn btn--line btn--sm" type="button" data-v-clear><span></span></button>
            </div>
            <p class="vmodal__hint" data-v-fallback-hint></p>
          </div>
        </div>
      </details>
    </div>
  `;
  document.body.appendChild(modal);

  // Hydrate localized strings
  modal.querySelector('#vmodal-title').textContent = copy.title;
  modal.querySelector('[data-v-refresh] span').textContent = copy.refresh;
  modal.querySelector('[data-v-close] span').textContent = copy.close;
  modal.querySelector('[data-v-notice]').textContent = copy.notice;
  modal.querySelector('[data-v-gen-label]').textContent = copy.genTitle;
  const refInput = modal.querySelector('#v-ref-input');
  refInput.placeholder = copy.genPlaceholder;
  const genBtn = modal.querySelector('[data-v-gen-btn]');
  genBtn.querySelector('span').textContent = copy.genBtn;
  modal.querySelector('[data-v-lbl-total]').textContent = copy.statTotal;
  modal.querySelector('[data-v-lbl-tagged]').textContent = copy.statTagged;
  modal.querySelector('[data-v-lbl-today]').textContent = copy.statToday;
  modal.querySelector('[data-v-settings-summary]').textContent = copy.settingsSummary;
  modal.querySelector('[data-v-ignore-label]').textContent = copy.ignoreLabel;
  modal.querySelector('[data-v-ep-label]').textContent = copy.endpointLabel;
  const epInput = modal.querySelector('#v-ep-input');
  epInput.placeholder = copy.endpointPlaceholder;
  epInput.value = localStorage.getItem(LS_ENDPOINT) || window.VISITOR_TRACKER_CONFIG?.endpoint || '';
  const epSaveBtn = modal.querySelector('[data-v-ep-save]');
  epSaveBtn.querySelector('span').textContent = copy.saveEndpoint;
  const clearBtn = modal.querySelector('[data-v-clear]');
  clearBtn.querySelector('span').textContent = copy.clearLogs;
  modal.querySelector('[data-v-fallback-hint]').textContent = copy.fallbackHint;

  const ignoreCheckbox = modal.querySelector('[data-v-ignore]');
  ignoreCheckbox.checked = localStorage.getItem(LS_IGNORE) === '1';

  const genPreview = modal.querySelector('[data-v-gen-preview]');
  function buildTrackedUrl(rawName) {
    const base = `${location.origin}${location.pathname}`;
    const slug = (rawName || '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-zA-Z0-9._-]/g, '');
    return slug ? `${base}?ref=${encodeURIComponent(slug)}` : `${base}?ref=Nama-Penerima`;
  }
  function updateGenPreview() {
    genPreview.textContent = buildTrackedUrl(refInput.value);
  }
  refInput.addEventListener('input', updateGenPreview);
  updateGenPreview();

  genBtn.addEventListener('click', async () => {
    const url = buildTrackedUrl(refInput.value || 'HR-Perusahaan');
    try {
      await navigator.clipboard.writeText(url);
      genBtn.querySelector('span').textContent = copy.genCopied;
      setTimeout(() => {
        genBtn.querySelector('span').textContent = copy.genBtn;
      }, 1800);
    } catch {
      genPreview.textContent = url;
    }
  });

  function formatTime(isoStr) {
    if (!isoStr) return '-';
    try {
      return new Intl.DateTimeFormat(isId ? 'id-ID' : 'en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(isoStr));
    } catch {
      return isoStr;
    }
  }

  function isToday(isoStr) {
    if (!isoStr) return false;
    const d = new Date(isoStr);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  }

  function renderVisits(data) {
    const statusEl = modal.querySelector('[data-v-status]');
    statusEl.textContent =
      data.mode === 'local'
        ? copy.modeLocal
        : data.mode === 'cloud'
          ? copy.modeCloud
          : copy.modeFallback;
    statusEl.dataset.mode = data.mode;

    const list = modal.querySelector('[data-v-list]');
    list.replaceChildren();

    const visits = data.visits || [];
    setBadgeCount(data.total ?? visits.length);

    modal.querySelector('[data-v-stat-total]').textContent = String(data.total ?? visits.length);
    modal.querySelector('[data-v-stat-tagged]').textContent = String(
      visits.filter((v) => v.ref && String(v.ref).trim() !== '').length
    );
    modal.querySelector('[data-v-stat-today]').textContent = String(
      visits.filter((v) => isToday(v.timestamp)).length
    );

    if (!visits.length) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'vlist__empty';
      emptyLi.textContent = copy.empty;
      list.appendChild(emptyLi);
      return;
    }

    for (const v of visits) {
      const li = document.createElement('li');
      li.className = 'vitem';

      const topRow = document.createElement('div');
      topRow.className = 'vitem__top';

      const who = document.createElement('div');
      who.className = 'vitem__who';

      const tag = document.createElement('span');
      tag.className = v.ref ? 'vtag vtag--ref' : 'vtag';
      tag.textContent = v.ref ? `${copy.viaRef}: ${v.ref}` : copy.direct;
      who.appendChild(tag);

      if (v.referrer && v.referrer !== 'Direct' && v.referrer !== 'Internal') {
        const refBadge = document.createElement('span');
        refBadge.className = 'vtag';
        refBadge.textContent = `${copy.fromSite}: ${v.referrer}`;
        who.appendChild(refBadge);
      }

      const langBadge = document.createElement('span');
      langBadge.className = 'vtag vtag--lang';
      langBadge.textContent = v.lang || 'EN';
      who.appendChild(langBadge);

      const timeEl = document.createElement('time');
      timeEl.className = 'vitem__time';
      timeEl.textContent = formatTime(v.timestamp);

      topRow.appendChild(who);
      topRow.appendChild(timeEl);
      li.appendChild(topRow);

      const metaRow = document.createElement('p');
      metaRow.className = 'vitem__meta';
      const devStr = [v.device, v.browser, v.screen].filter(Boolean).join(' · ');
      const locStr = v.location || v.timezone || '-';
      metaRow.textContent = `${copy.device}: ${devStr} | ${copy.location}: ${locStr}`;
      li.appendChild(metaRow);

      const evs = Array.isArray(v.events) ? v.events.filter(Boolean) : [];
      const actRow = document.createElement('p');
      actRow.className = 'vitem__act';
      actRow.textContent = `${copy.activity}: ${evs.length ? evs.join(', ') : copy.viewedOnly}`;
      li.appendChild(actRow);

      list.appendChild(li);
    }
  }

  let lastTrigger = null;

  async function refreshModal() {
    const data = await fetchVisits();
    renderVisits(data);
  }

  async function openModal(trigger) {
    lastTrigger = trigger || document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    await refreshModal();
    modal.querySelector('[data-v-close]').focus();
  }

  function closeModal() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastTrigger?.focus();
  }

  openBtns.forEach((btn) => btn.addEventListener('click', () => openModal(btn)));
  modal.querySelector('[data-v-refresh]').addEventListener('click', refreshModal);
  modal.querySelector('[data-v-close]').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  ignoreCheckbox.addEventListener('change', () => {
    if (ignoreCheckbox.checked) localStorage.setItem(LS_IGNORE, '1');
    else localStorage.removeItem(LS_IGNORE);
  });

  epSaveBtn.addEventListener('click', async () => {
    const val = epInput.value.trim();
    if (val) localStorage.setItem(LS_ENDPOINT, val);
    else localStorage.removeItem(LS_ENDPOINT);
    epSaveBtn.querySelector('span').textContent = copy.savedEndpoint;
    setTimeout(() => {
      epSaveBtn.querySelector('span').textContent = copy.saveEndpoint;
    }, 1500);
    await refreshModal();
  });

  clearBtn.addEventListener('click', async () => {
    const ep = getEndpointInfo();
    if (ep.mode === 'fallback') {
      localStorage.removeItem(LS_FALLBACK_VISITS);
    } else {
      try {
        await fetch(ep.url, { method: 'DELETE' });
      } catch {
        // Ignore if endpoint rejects DELETE
      }
    }
    clearBtn.querySelector('span').textContent = copy.clearedLogs;
    setTimeout(() => {
      clearBtn.querySelector('span').textContent = copy.clearLogs;
    }, 1500);
    await refreshModal();
  });

  // Track key recruiter interactions silently
  document.addEventListener('click', (e) => {
    const waLink = e.target.closest('a[href*="wa.me"]');
    if (waLink) {
      sendVisit('Clicked WhatsApp');
      return;
    }
    const mailLink = e.target.closest('a[href^="mailto:"]');
    if (mailLink) {
      sendVisit('Clicked Email');
      return;
    }
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      const val = copyBtn.dataset.copy || '';
      sendVisit(val.includes('@') ? 'Copied Email' : 'Copied WhatsApp');
      return;
    }
    const certBtn = e.target.closest('.cert__img');
    if (certBtn) {
      const title = certBtn.closest('.cert__card')?.querySelector('.cert__title')?.textContent?.trim();
      sendVisit(title ? `Viewed Certificate: ${title}` : 'Viewed Certificate');
    }
  });

  // Initial pageview log + badge update
  sendVisit('').then(() => {
    fetchVisits().then((data) => setBadgeCount(data.total ?? 0));
  });
})();
