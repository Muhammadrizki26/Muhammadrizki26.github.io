(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Reveal hero text smoothly once fonts settle
  const markReady = () => requestAnimationFrame(() => root.classList.add('is-ready'));
  if (document.fonts && document.fonts.ready) {
    Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 900)),
    ]).then(markReady);
  } else {
    markReady();
  }

  // Sticky top bar scroll state
  const topBar = document.querySelector('[data-top]');
  const updateScrolled = () => topBar?.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', updateScrolled, { passive: true });
  updateScrolled();

  // Active section highlight in navigation
  const navLinks = [...document.querySelectorAll('[data-nav]')];
  const trackedSections = [...document.querySelectorAll('main > section[id]')].filter((sec) =>
    navLinks.some((link) => link.dataset.nav === sec.id)
  );

  function setCurrentNav(id) {
    navLinks.forEach((link) => {
      link.classList.toggle('is-current', link.dataset.nav === id);
    });
  }

  function updateActiveNav() {
    if (!trackedSections.length) return;
    if (window.scrollY < 80) {
      setCurrentNav('');
      return;
    }
    const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
    if (nearBottom) {
      setCurrentNav(trackedSections[trackedSections.length - 1].id);
      return;
    }
    let currentId = '';
    for (const sec of trackedSections) {
      if (sec.getBoundingClientRect().top <= 160) {
        currentId = sec.id;
      }
    }
    setCurrentNav(currentId);
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  window.addEventListener('resize', updateActiveNav);
  updateActiveNav();

  // Mobile menu toggle
  const menuBtn = document.querySelector('[data-menu]');
  const siteNav = document.getElementById('site-nav');

  function closeMenu() {
    if (!menuBtn || menuBtn.getAttribute('aria-expanded') !== 'true') return;
    menuBtn.setAttribute('aria-expanded', 'false');
    siteNav?.classList.remove('is-open');
  }

  menuBtn?.addEventListener('click', () => {
    const opening = menuBtn.getAttribute('aria-expanded') !== 'true';
    menuBtn.setAttribute('aria-expanded', String(opening));
    siteNav?.classList.toggle('is-open', opening);
  });

  // Smooth anchor scroll + close menu
  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;
    const targetId = anchor.getAttribute('href').slice(1);
    const targetEl = targetId === 'top' ? null : document.getElementById(targetId);
    if (targetId !== 'top' && !targetEl) return;

    event.preventDefault();
    closeMenu();

    if (targetEl) {
      if (navLinks.some((link) => link.dataset.nav === targetId)) {
        setCurrentNav(targetId);
      }
      const topOffset = targetEl.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, topOffset), behavior: reducedMotion ? 'auto' : 'smooth' });
      targetEl.setAttribute('tabindex', '-1');
      targetEl.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
    history.replaceState(null, '', targetId === 'top' ? location.pathname : `#${targetId}`);
  });

  // Magnetic pill button micro-interaction
  if (finePointer && !reducedMotion) {
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.2;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.28;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1), color .3s';
        btn.style.transform = '';
        setTimeout(() => {
          btn.style.transition = '';
        }, 500);
      });
    });
  }

  // Copy email / WhatsApp buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const labelSpan = btn.querySelector('span');
    const originalText = labelSpan ? labelSpan.textContent : '';
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy ?? '';
      try {
        await navigator.clipboard.writeText(value);
        if (labelSpan) labelSpan.textContent = btn.dataset.copied ?? 'Copied';
      } catch {
        if (value.includes('@')) {
          location.href = `mailto:${value}`;
        }
        return;
      }
      setTimeout(() => {
        if (labelSpan) labelSpan.textContent = originalText;
      }, 1800);
    });
  });

  // Variable-font stretch animation on headings
  const stretchHeadings = [...document.querySelectorAll('[data-stretch]')];
  if (!reducedMotion && stretchHeadings.length) {
    let ticking = false;
    const updateStretch = () => {
      ticking = false;
      const vh = window.innerHeight;
      for (const el of stretchHeadings) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) continue;
        const ratio = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.45)));
        el.style.setProperty('--stretch', `${62 + ratio * 14}%`);
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateStretch);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateStretch();
  }

  // Lightbox viewer for Certificates, Education gallery, and Documentation photos
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const prevBtn = document.querySelector('[data-lb-prev]');
  const nextBtn = document.querySelector('[data-lb-next]');
  const closeBtn = document.querySelector('[data-lb-close]');
  const triggers = [...document.querySelectorAll('[data-lightbox-src]')];
  let activeIndex = -1;
  let lastFocused = null;

  function renderLightbox(index) {
    if (!lightbox || !lightboxImg || !triggers.length) return;
    activeIndex = (index + triggers.length) % triggers.length;
    const item = triggers[activeIndex];
    lightboxImg.src = item.dataset.lightboxSrc;
    lightboxImg.alt = item.dataset.lightboxAlt || '';
    if (lightboxCaption) {
      lightboxCaption.textContent = item.dataset.lightboxCaption || item.dataset.lightboxAlt || '';
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    renderLightbox(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lightboxImg) lightboxImg.src = '';
    lastFocused?.focus();
  }

  triggers.forEach((trigger, idx) => {
    trigger.addEventListener('click', () => openLightbox(idx));
  });

  prevBtn?.addEventListener('click', () => renderLightbox(activeIndex - 1));
  nextBtn?.addEventListener('click', () => renderLightbox(activeIndex + 1));
  closeBtn?.addEventListener('click', closeLightbox);

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      closeLightbox();
    } else if (lightbox?.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') renderLightbox(activeIndex - 1);
      if (e.key === 'ArrowRight') renderLightbox(activeIndex + 1);
    }
  });
})();
