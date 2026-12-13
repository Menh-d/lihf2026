/* ==========================================================================
   LIHF 2027 — PAGE CONTROLLER
   - Active Navigation Scrollspy synced 1-to-1 with all 10 chapters
   - Instant Single-Screen Tab Switcher (Regional, Guests/Lao Artists, Marketing)
   - Precision smooth-scroll framing each page cleanly below the 64px nav
   ========================================================================== */
(() => {
  'use strict';

  const NAV_HEIGHT = 64;
  const PAGE_IDS = [
    'hero', 'about', 'regional', 'battles', 'guests',
    'marketing', 'venue', 'packages', 'overview', 'organizer', 'contact'
  ];

  // ── 1. TAB SYSTEM FOR MULTI-VIEW SINGLE-SCREEN CHAPTERS ──
  function activateTab(group, tabName) {
    const buttons = document.querySelectorAll(`.page-tabs[data-tab-group="${group}"] [data-tab-btn]`);
    const panels = document.querySelectorAll(`.page-tab-panel[data-tab-group="${group}"]`);
    if (!buttons.length || !panels.length) return;

    buttons.forEach(btn => {
      const isMatch = btn.dataset.tabBtn === tabName;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    panels.forEach(panel => {
      const isMatch = panel.dataset.tabPanel === tabName;
      panel.classList.toggle('is-active', isMatch);
      panel.hidden = !isMatch;
    });

    // Recalculate layout-dependent galleries (Lao artists kinetic stage, journey row)
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
  }

  window.switchLihfTab = activateTab;

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.page-tab[data-tab-btn]');
    if (!btn) return;
    const groupEl = btn.closest('.page-tabs[data-tab-group]');
    if (!groupEl) return;
    activateTab(groupEl.dataset.tabGroup, btn.dataset.tabBtn);
  });

  // ── 2. PRECISION ANCHOR NAVIGATION + SUB-TAB ROUTING ──
  const SUB_TAB_ROUTES = {
    audience: { section: 'regional', group: 'regional', tab: 'audience' },
    market: { section: 'regional', group: 'regional', tab: 'audience' },
    kpi: { section: 'regional', group: 'regional', tab: 'audience' },
    'lao-artists': { section: 'guests', group: 'guests', tab: 'lao-artists' }
  };

  function scrollToPage(id) {
    const sub = SUB_TAB_ROUTES[id];
    const targetId = sub ? sub.section : id;
    if (sub) activateTab(sub.group, sub.tab);

    const el = document.getElementById(targetId);
    if (!el) return;

    const top = targetId === 'hero'
      ? 0
      : Math.max(0, el.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT);

    window.scrollTo({ top, behavior: 'smooth' });
    setActiveNav(targetId);

    // Close mobile nav drawer if open
    const menuToggle = document.getElementById('menu');
    if (menuToggle && menuToggle.checked) {
      menuToggle.checked = false;
      document.documentElement.style.setProperty('--active-nav', '0');
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    const raw = link.getAttribute('href');
    if (!raw || raw.length < 2) return;
    const id = raw.slice(1);
    if (!PAGE_IDS.includes(id) && !SUB_TAB_ROUTES[id]) return;

    link.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToPage(id);
    });
  });

  // ── 3. ACTIVE NAV SCROLLSPY ──
  const navLinks = [...document.querySelectorAll('#main-nav .nav__options a[data-nav-target]')];

  function setActiveNav(activeId) {
    navLinks.forEach(a => {
      a.classList.toggle('is-current', a.dataset.navTarget === activeId);
    });
  }

  let spyRaf = false;
  function updateActiveNav() {
    spyRaf = false;
    const probeY = window.scrollY + NAV_HEIGHT + Math.min(200, window.innerHeight * 0.28);
    let current = 'hero';

    for (const id of PAGE_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (top <= probeY) current = id;
    }

    // Highlight Contact when scrolled to the very bottom
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      current = 'contact';
    }
    setActiveNav(current);
  }

  function scheduleSpy() {
    if (spyRaf) return;
    spyRaf = true;
    requestAnimationFrame(updateActiveNav);
  }

  window.addEventListener('scroll', scheduleSpy, { passive: true });
  window.addEventListener('resize', scheduleSpy, { passive: true });
  window.addEventListener('load', updateActiveNav);
  updateActiveNav();
})();
