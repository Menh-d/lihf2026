/* ==========================================================================
   LIHF 2027 — DUAL-MODE PDF EXPORT ENGINE
   Mode 1: Presentation Deck (16:9 Widescreen, 17 visual slides matching web UI)
   Mode 2: Full Proposal Document (A4 Portrait, complete structured details)
   Zero CORS issues (works on http://, https://, and file://), 100% vector text.
   ========================================================================== */
(() => {
  'use strict';

  const CHAPTER_META = [
    { key: 'cover', num: '00', label: 'Cover / Hero' },
    { key: 'about', num: '01', label: 'About LIHF 2027' },
    { key: 'regional', num: '02', label: 'Regional & Audience' },
    { key: 'activities', num: '03', label: '8 Activities & Battles' },
    { key: 'guests', num: '04', label: 'Guests (16) & Lao Artists (5)' },
    { key: 'marketing', num: '05', label: 'Marketing & Master KV' },
    { key: 'floorplan', num: '06', label: 'Floorplan & Blueprint' },
    { key: 'packages', num: '07', label: 'Packages & Benefits Matrix' },
    { key: 'overview', num: '08', label: '360° Executive Overview' },
    { key: 'organizer', num: '09', label: 'Organizer (Fanglao)' },
    { key: 'contact', num: '10', label: 'Contact & Partnership' }
  ];

  const FONT_LINK = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Rajdhani:wght@600;700&family=Noto+Sans+Lao:wght@400;500;600;700;800&display=swap';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const cleanText = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  const absUrl = (src) => {
    if (!src) return '';
    try {
      return new URL(src, window.location.href).href;
    } catch {
      return src;
    }
  };

  // ── 1. LIVE DATA COLLECTOR (Extracts 100% of Website + Modal Data) ──
  function collectProposalData() {
    // About 4 pillars
    const aboutPillars = [...document.querySelectorAll('#about .about-line-col')].map((col, idx) => ({
      num: String(idx + 1).padStart(2, '0'),
      tag: cleanText(col.querySelector('.alc-tag')),
      title: cleanText(col.querySelector('.alc-title')),
      descEn: cleanText(col.querySelector('.alc-desc')),
      descLao: cleanText(col.querySelector('.alc-lao-desc')),
      img: absUrl(col.querySelector('.alc-slide img')?.getAttribute('src'))
    }));

    // Regional Benchmarks (5)
    const benchmarks = [...document.querySelectorAll('#regional .cf-bm-card')].map((card) => ({
      badge: cleanText(card.querySelector('.cf-bm-badge')),
      title: cleanText(card.querySelector('.cf-bm-title')),
      stat: cleanText(card.querySelector('.cf-bm-stat')),
      laoHead: cleanText(card.querySelector('.cf-bm-lao-headline')),
      laoDesc: cleanText(card.querySelector('.cf-bm-lao-desc')),
      enSub: cleanText(card.querySelector('.cf-bm-en-sub')),
      img: absUrl(card.querySelector('.cf-bm-img-wrap img')?.getAttribute('src')),
      featured: card.classList.contains('featured-laos')
    }));

    // Scale KPIs (6 from HUD petals)
    const scaleMetrics = [...document.querySelectorAll('#regional .hud-petal-item')].map((item, idx) => ({
      index: String(idx + 1).padStart(2, '0'),
      num: item.dataset.num || '',
      en: item.dataset.en || '',
      lao: item.dataset.lao || '',
      detail: item.dataset.detail || ''
    }));

    // Audience Demographics (4)
    const audienceSegments = [...document.querySelectorAll('#regional .aud-glow-card')].map((card) => ({
      stat: cleanText(card.querySelector('.aud-card-stat')),
      title: cleanText(card.querySelector('.aud-card-title')),
      desc: cleanText(card.querySelector('.aud-card-desc')),
      pill: cleanText(card.querySelector('.aud-card-pill')),
      img: absUrl(card.querySelector('.aud-card-visual img')?.getAttribute('src'))
    }));

    // Brand Value Pillars (4)
    const brandPillars = [...document.querySelectorAll('#regional .srv-card')].map((card) => ({
      idx: cleanText(card.querySelector('.srv-card-idx')),
      tag: cleanText(card.querySelector('.srv-card-tag')),
      title: cleanText(card.querySelector('.srv-card-title')),
      lao: cleanText(card.querySelector('.srv-lao-headline')),
      desc: cleanText(card.querySelector('.srv-card-subline'))
    }));

    // 8 Activities (full modal dossier from window.lihfActivities + fallback cards)
    const cardTagsMap = [...document.querySelectorAll('#battles .notched-card')].map((card) => ({
      title: cleanText(card.querySelector('.notched-card-title')),
      desc: cleanText(card.querySelector('.notched-card-desc')),
      badge: cleanText(card.querySelector('.notched-badge')),
      img: absUrl(card.querySelector('.notched-cover-bg')?.getAttribute('src')),
      tags: [...card.querySelectorAll('.notched-card-tag')].map((t) => cleanText(t))
    }));
    const activities = (window.lihfActivities || []).map((a, idx) => ({
      ...a,
      imgAbs: absUrl(a.img),
      card: cardTagsMap[idx] || {}
    }));

    // 16 International Guests
    const guests = (window.lihfGuests || []).map((g) => ({
      ...g,
      imgAbs: absUrl(g.img)
    }));

    // 5 Lao Hip-Hop Artists
    const laoArtists = (window.lihfArtists || []).map((a) => ({
      ...a,
      imgAbs: absUrl(a.img)
    }));

    // Marketing 4 Phases (including hidden collapsed details!)
    const marketingPhases = [...document.querySelectorAll('#marketing .timeline-events > li')].map((li) => ({
      tag: cleanText(li.querySelector('.timeline-phase-tag')),
      date: cleanText(li.querySelector('.timeline-phase-date')),
      titleEn: cleanText(li.querySelector('.phase-title-en')),
      titleLa: cleanText(li.querySelector('.phase-title-la')),
      desc: cleanText(li.querySelector('.timeline-event-desc')),
      kpi: cleanText(li.querySelector('.timeline-event-kpi')),
      actions: [...li.querySelectorAll('.phase-action-list li')].map((item) => cleanText(item)),
      highlight: li.classList.contains('timeline-event-highlight')
    }));

    // Marketing 4 Key Activations
    const activations = [...document.querySelectorAll('#marketing .mkt-activations-grid .card.dark')].map((card) => ({
      title: cleanText(card.querySelector('h2')),
      lao: cleanText(card.querySelector('.crawl-lao')),
      stat: cleanText(card.querySelector('.crawl-stat')),
      tag: cleanText(card.querySelector('.tag')),
      img: absUrl(card.querySelector('img')?.getAttribute('src'))
    }));

    // Marketing Colors
    const brandColors = [...document.querySelectorAll('#marketing .mkt-color-card')].map((c) => ({
      hex: cleanText(c.querySelector('.mkt-color-hex')),
      name: cleanText(c.querySelector('.mkt-color-name')),
      lao: cleanText(c.querySelector('.mkt-color-la-role')),
      en: cleanText(c.querySelector('.mkt-color-desc-en'))
    }));

    // Floorplan 5 Zones
    const venueZones = [...document.querySelectorAll('#venue .fp-details-item')].map((d) => ({
      num: cleanText(d.querySelector('.fp-summary-num')),
      label: cleanText(d.querySelector('.fp-summary-label')),
      titleEn: cleanText(d.querySelector('.fp-card-title-en')),
      titleLao: cleanText(d.querySelector('.fp-card-title-lao')),
      descEn: cleanText(d.querySelector('.fp-card-desc-en')),
      descLao: cleanText(d.querySelector('.fp-card-desc-lao')),
      chips: [...d.querySelectorAll('.fp-chip')].map((c) => cleanText(c))
    }));

    // Blueprint 10 Hotspots
    const blueprintPoints = Object.values(window.lihfBlueprintPoints || {});

    // Sponsorship 5 Packages (core + expanded drawer perks!)
    const packages = [...document.querySelectorAll('#packages .sp-card')].map((card) => {
      const perks = [...card.querySelectorAll('.sp-perks li')].map((li) => {
        const clone = li.cloneNode(true);
        const laoEl = clone.querySelector('.sp-perk-lao');
        const lao = cleanText(laoEl);
        if (laoEl) laoEl.remove();
        return { en: cleanText(clone), lao };
      });
      return {
        badge: cleanText(card.querySelector('.sp-badge')),
        name: cleanText(card.querySelector('.sp-tier-name')),
        nameLao: cleanText(card.querySelector('.sp-tier-name-lao')),
        price: cleanText(card.querySelector('.sp-price-val')),
        curr: cleanText(card.querySelector('.sp-price-curr')),
        roleEn: cleanText(card.querySelector('.sp-tier-role')).replace(cleanText(card.querySelector('.sp-tier-role-lao')), '').trim(),
        roleLao: cleanText(card.querySelector('.sp-tier-role-lao')),
        img: absUrl(card.querySelector('.sp-speaker-img')?.getAttribute('src')),
        perks,
        isTitle: card.classList.contains('sp-card-title-tier')
      };
    });

    // Benefits Matrix Table (8 rows x 5 tiers)
    const matrixRows = [...document.querySelectorAll('#benefits-matrix-modal .bmm-table tbody tr')].map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => cleanText(td))
    );

    // Organizer (Fanglao)
    const organizer = {
      title: 'FANGLAO DANCE STUDIO',
      titleLao: 'ຟັງລາວ ແດນສ໌ ສະຕູດິໂອ • ຜູ້ຈັດງານຫຼັກ LIHF ຕັ້ງແຕ່ປີ 2017',
      descEn: cleanText(document.querySelector('#organizer .fl-desc')),
      descLao: cleanText(document.querySelector('#organizer .fl-desc-lao')),
      logo: absUrl('assets/fanglao_logo_transparent.png'),
      photos: [
        absUrl('assets/organizer/fanglao-studio-1.jpg'),
        absUrl('assets/organizer/fanglao-event-1.jpg'),
        absUrl('assets/organizer/fanglao-performance-1.jpg')
      ],
      stats: [...document.querySelectorAll('#organizer .fl-stat-item')].map((s) => ({
        val: cleanText(s.querySelector('.fl-stat-val')),
        lbl: cleanText(s.querySelector('.fl-stat-lbl')),
        lao: cleanText(s.querySelector('.fl-stat-lbl-lao'))
      })),
      creds: [...document.querySelectorAll('#organizer .fl-cred-item')].map((c) => ({
        icon: cleanText(c.querySelector('.fl-cred-icon')),
        title: cleanText(c.querySelector('.fl-cred-title')),
        lao: cleanText(c.querySelector('.fl-cred-title-lao')),
        desc: cleanText(c.querySelector('.fl-cred-desc'))
      }))
    };

    // Contact Details
    const contacts = [...document.querySelectorAll('#contact .fl-contact-item')].map((item) => ({
      label: cleanText(item.querySelector('.fl-contact-label')),
      value: cleanText(item.querySelector('.fl-contact-value'))
    }));

    return {
      assets: {
        heroPhoto: absUrl('assets/hero/hero_bg_1.jpg'),
        emblem: absUrl('assets/lihf-master-logo-final.png?v=2027'),
        ribbonLogo: absUrl('assets/lihf-ribbon-logo-final.png'),
        navLogo: absUrl('assets/logo-nav-final.png'),
        masterKv: absUrl('assets/lihf26_master_kv.png?v=20270123'),
        officialLogo: absUrl('assets/lihf_official_logo.png?v=2027'),
        pattern: absUrl('assets/pattern_element.png'),
        mascotMc: absUrl('assets/mascot/mascot_web_05.png'),
        mascotFront: absUrl('assets/mascot/mascot_01.png'),
        fpAerial: absUrl('assets/floorplan_render_aerial.jpg?v=20270123'),
        fpEntrance: absUrl('assets/floorplan_render_entrance.jpg?v=20270123'),
        fpStage: absUrl('assets/floorplan_render_stage.jpg?v=20270123'),
        fpSeating: absUrl('assets/floorplan_render_seating.jpg?v=20270123'),
        fpBeerlao: absUrl('assets/beerlao/venue_setup.jpg'),
        fpBlueprint: absUrl('assets/event_map_layout.jpg?v=20270123'),
        bentoHero: absUrl('assets/activities/act_concert.webp'),
        footerBadge: absUrl('assets/lihf-footer-2027-monochrome.svg')
      },
      aboutPillars,
      benchmarks,
      scaleMetrics,
      audienceSegments,
      brandPillars,
      activities,
      guests,
      laoArtists,
      marketingPhases,
      activations,
      brandColors,
      venueZones,
      blueprintPoints,
      packages,
      matrixRows,
      organizer,
      contacts
    };
  }

  // ── 2. BUILD PRESENTATION DECK HTML (16:9 WIDESCREEN — MATCHES WEBSITE) ──
  function buildPresentationHTML(data, enabledSet) {
    const has = (k) => !enabledSet || enabledSet.has(k);
    const slides = [];
    const baseHref = window.location.href.replace(/[^/]*$/, '');

    const slideHeader = (num, titleHtml, sub, theme = '') => `
      <header class="s-head ${theme}">
        <div class="s-head-l">
          <span class="s-num">${esc(num)}</span>
          <div>
            <h2>${titleHtml}</h2>
            <p>${esc(sub)}</p>
          </div>
        </div>
        <div class="s-head-r">
          <img src="${data.assets.navLogo}" alt="LIHF">
          <span>LIHF 2027 · KHUA DIN MARKET · VIENTIANE</span>
        </div>
      </header>
    `;

    // SLIDE 01: COVER (Exact visual match to Website Hero)
    if (has('cover')) {
      slides.push(`
        <section class="slide slide-cover">
          <img class="cover-bg" src="${data.assets.heroPhoto}" alt="">
          <div class="cover-scrim"></div>
          <div class="cover-inner">
            <div class="cover-top">
              <span><i class="dot-red"></i> OFFICIAL FESTIVAL PROPOSAL</span>
              <span>VIENTIANE, LAOS / EST. 2017</span>
              <span>09TH EDITION ↗</span>
            </div>
            <div class="cover-mast">
              <h1><span>LAO INTERNATIONAL</span><span>HIP-HOP FESTIVAL</span></h1>
              <div class="cover-emblem"><img src="${data.assets.emblem}" alt="LIHF 2027"></div>
              <div class="cover-year"><span>THE NEXT CHAPTER</span><b>2027</b></div>
            </div>
            <div class="cover-ribbons">
              <div class="rib rib-y">
                <img src="${data.assets.ribbonLogo}" alt="">
                <b>23–24 JANUARY 2027</b>
                <span>TWO DAYS / ONE MOVEMENT</span>
                <img src="${data.assets.ribbonLogo}" alt="">
                <b>23–24 JANUARY 2027</b>
              </div>
              <div class="rib rib-r">
                <img src="${data.assets.ribbonLogo}" alt="">
                <b>KHUA DIN MARKET</b>
                <span>ຕະຫຼາດຂວາດິນ · VIENTIANE / LAO PDR</span>
                <img src="${data.assets.ribbonLogo}" alt="">
                <b>KHUA DIN MARKET</b>
              </div>
            </div>
            <div class="cover-mid">
              <div>
                <div class="k-lbl">ROOTED IN LAOS. CONNECTED BY CULTURE.</div>
                <p>Nine years of bringing Breaking, Rap, DJing, Graffiti and community together across Southeast Asia.</p>
              </div>
              <div class="cover-date-box">
                <div class="k-lbl">FESTIVAL DATES</div>
                <strong>23–24 JAN 2027</strong>
                <span>SATURDAY – SUNDAY · 23–24 ມັງກອນ 2027 (2 ມື້ເຕັມ)</span>
              </div>
              <div class="cover-venue-box">
                <div class="k-lbl">OFFICIAL VENUE</div>
                <strong>KHUA DIN MARKET</strong>
                <span>ຕະຫຼາດຂວາດິນ · ZONE D-E (798 m²) · 24 BOOTHS</span>
              </div>
            </div>
            <div class="cover-kpis">
              <div><b>10,000+</b><span>EXPECTED ATTENDEES</span></div>
              <div><b>10M+</b><span>MEDIA REACH TARGET</span></div>
              <div><b>500+</b><span>ARTISTS &amp; COMPETITORS</span></div>
              <div><b>159M <small>LAK</small></b><span>PRIZE POOL</span></div>
            </div>
            <div class="cover-foot">
              <span>BREAKING / MC / DJ / GRAFFITI</span>
              <span>COME FOR THE BEATS. STAY FOR THE CULTURE.</span>
              <span>PRESENTED BY FANGLAO DANCE STUDIO</span>
            </div>
          </div>
        </section>
      `);
    }

    // SLIDE 02: 01 ABOUT LIHF 2027
    if (has('about')) {
      slides.push(`
        <section class="slide">
          ${slideHeader('01', 'ABOUT <span class="hl">LIHF 2027</span>', 'ກ່ຽວກັບເທສະການ • 4 ແກນຫຼັກແຫ່ງວັດທະນະທຳຮິບຮອບລາວ ຕັ້ງແຕ່ປີ 2017')}
          <div class="s-body">
            <div class="grid-4 about-cards">
              ${data.aboutPillars.map((p) => `
                <article class="photo-card">
                  <div class="pc-img"><img src="${p.img}" alt="${esc(p.title)}"><span class="pc-tag">${esc(p.tag)}</span></div>
                  <div class="pc-body">
                    <h3>${esc(p.title)}</h3>
                    <p class="en">${esc(p.descEn)}</p>
                    <p class="lao">${esc(p.descLao)}</p>
                  </div>
                </article>
              `).join('')}
            </div>
            <div class="strip-4">
              <div><strong>2017 – 2027</strong><span>9 Years Cultural Heritage</span></div>
              <div><strong>10+ Nations</strong><span>ASEAN &amp; Global Competitors</span></div>
              <div><strong>10,000+ Youth</strong><span>On-Ground Festival Community</span></div>
              <div><strong>4 Elements</strong><span>Breaking · Rap · DJ · Graffiti</span></div>
            </div>
          </div>
        </section>
      `);
    }

    // SLIDES 03–05: 02 REGIONAL & AUDIENCE (All 3 Tabs as dedicated clean slides!)
    if (has('regional')) {
      slides.push(`
        <section class="slide">
          ${slideHeader('02A', 'REGIONAL <span class="hl">BENCHMARKS</span>', 'ປັກໝຸດປະເທດລາວເທິງແຜນທີ່ວັດທະນະທຳຮິບຮອບອາຊຽນ • ທຽບຊັ້ນເວທີລະດັບສາກົນ')}
          <div class="s-body">
            <div class="grid-5 bm-cards">
              ${data.benchmarks.map((b) => `
                <article class="bm-card ${b.featured ? 'is-featured' : ''}">
                  <div class="bm-img"><img src="${b.img}" alt="${esc(b.title)}"><span class="bm-badge">${esc(b.badge)}</span></div>
                  <div class="bm-body">
                    <h3>${esc(b.title)}</h3>
                    <div class="bm-stat">${esc(b.stat)}</div>
                    <div class="bm-lao-h">${esc(b.laoHead)}</div>
                    <p class="lao">${esc(b.laoDesc)}</p>
                    <p class="en">${esc(b.enSub)}</p>
                  </div>
                </article>
              `).join('')}
            </div>
            <div class="strip-5">
              <div><strong>50%</strong><span>Young Adults (19–35)</span></div>
              <div><strong>35%</strong><span>Youth &amp; Teens (13–18)</span></div>
              <div><strong>15%</strong><span>Industry &amp; VIP (36–45+)</span></div>
              <div><strong>10%</strong><span>Regional ASEAN Visitors</span></div>
              <div><strong>10M+</strong><span>Multi-Channel Impressions</span></div>
            </div>
          </div>
        </section>
      `);

      slides.push(`
        <section class="slide">
          ${slideHeader('02B', 'AUDIENCE <span class="hl">&amp; SCALE</span>', 'ຂະໜາດຕະຫຼາດໄວໜຸ່ມ ແລະ ໂຄງສ້າງປະຊາກອນຜູ້ຊົມ LIHF 2027')}
          <div class="s-body">
            <div class="split-2">
              <div class="metrics-6">
                ${data.scaleMetrics.map((m) => `
                  <div class="m-box">
                    <span class="m-idx">${esc(m.index)}</span>
                    <strong>${esc(m.num)}</strong>
                    <h4>${esc(m.en)}</h4>
                    <div class="lao">${esc(m.lao)}</div>
                    <p>${esc(m.detail)}</p>
                  </div>
                `).join('')}
              </div>
              <div class="aud-4">
                ${data.audienceSegments.map((a, idx) => `
                  <div class="aud-box ${idx === 0 ? 'is-lead' : ''}">
                    <img src="${a.img}" alt="${esc(a.title)}">
                    <div class="aud-info">
                      <div class="aud-top"><strong>${esc(a.stat)}</strong><span>${esc(a.pill)}</span></div>
                      <h4>${esc(a.title)}</h4>
                      <p class="lao">${esc(a.desc)}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </section>
      `);

      slides.push(`
        <section class="slide">
          ${slideHeader('02C', 'WHY BRANDS <span class="hl">SUCCEED</span>', '4 ເສົາຄ້ຳຫຼັກ • ປ່ຽນການສະໜັບສະໜູນສູ່ຄວາມຜູກພັນ, ການທົດລອງສິນຄ້າ ແລະ ຍອດຂາຍ')}
          <div class="s-body">
            <div class="grid-4 val-cards">
              ${data.brandPillars.map((v) => `
                <div class="val-card">
                  <div class="val-top"><b>${esc(v.idx)}</b><span>${esc(v.tag)}</span></div>
                  <h3>${esc(v.title)}</h3>
                  <div class="lao">${esc(v.lao)}</div>
                  <p>${esc(v.desc)}</p>
                </div>
              `).join('')}
            </div>
            <div class="journey-bar">
              <div class="j-flow"><span>TRY</span><i>➔</i><span>CREATE</span><i>➔</i><span>SHARE</span><i>➔</i><span>REMEMBER</span></div>
              <p>Inviting active consumer participation rather than passive logo exposure.</p>
            </div>
          </div>
        </section>
      `);
    }

    // SLIDE 06: 03 ACTIVITIES & BATTLES (8 Cards 4x2)
    if (has('activities')) {
      slides.push(`
        <section class="slide">
          ${slideHeader('03', 'ACTIVITIES <span class="hl">&amp; BATTLES</span>', '8 ກິດຈະກຳຫຼັກ &amp; ການແຂ່ງຂັນຊິງແຊັມ • ເງິນລາງວັນລວມ 159,000,000 LAK')}
          <div class="s-body">
            <div class="grid-4 act-grid">
              ${data.activities.map((a) => `
                <article class="act-card">
                  <div class="act-img"><img src="${a.imgAbs}" alt="${esc(a.title)}"><span>${esc(a.card.badge || a.badge)}</span></div>
                  <div class="act-body">
                    <h3>${esc(a.title)}</h3>
                    <p>${esc(a.card.desc || a.tagline)}</p>
                    <div class="act-tags">${(a.card.tags || [a.prize, a.statComp]).slice(0, 3).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
                  </div>
                </article>
              `).join('')}
            </div>
          </div>
        </section>
      `);
    }

    // SLIDES 07–08: 04 GUESTS (16) & LAO ARTISTS (5)
    if (has('guests')) {
      slides.push(`
        <section class="slide">
          ${slideHeader('04A', 'INTERNATIONAL <span class="hl">GUESTS &amp; JUDGES</span>', 'ກຳມະການສາກົນ ແລະ ສິລະປິນຮັບເຊີນ 16 ທ່ານ ຈາກ 8 ປະເທດ (JP, CA, CN, VN, PH, TH, US, LA)')}
          <div class="s-body">
            <div class="grid-8 guest-grid">
              ${data.guests.map((g) => `
                <article class="g-card">
                  <div class="g-top"><span>${esc(g.cat_tag)}</span><span>${esc(g.flag)}</span></div>
                  <div class="g-img"><img src="${g.imgAbs}" alt="${esc(g.name)}"></div>
                  <div class="g-info">
                    <strong>${esc(g.name)}</strong>
                    <span>${esc(g.cat_label)}</span>
                  </div>
                </article>
              `).join('')}
            </div>
          </div>
        </section>
      `);

      slides.push(`
        <section class="slide">
          ${slideHeader('04B', '5 TOP <span class="hl">LAO HIP-HOP</span> ARTISTS', '5 ສິລະປິນ ແລະ ກຸ່ມຮິບຮອບແຖວໜ້າຂອງລາວ ພ້ອມຜົນງານເພງດັງ')}
          <div class="s-body">
            <div class="grid-5 artist-grid">
              ${data.laoArtists.map((a) => `
                <article class="art-card">
                  <div class="art-img"><img src="${a.imgAbs}" alt="${esc(a.name)}"><span>${esc(a.badge)}</span></div>
                  <div class="art-body">
                    <h3>${esc(a.name)}</h3>
                    <div class="art-genre">${esc(a.genre)}</div>
                    <p class="lao">${esc(a.style)}</p>
                    <div class="art-hits">
                      ${(a.hits || []).map((h) => `<div>♪ ${esc(h.title)}</div>`).join('')}
                    </div>
                  </div>
                </article>
              `).join('')}
            </div>
          </div>
        </section>
      `);
    }

    // SLIDES 09–10: 05 MARKETING PLAN & MASTER KV
    if (has('marketing')) {
      slides.push(`
        <section class="slide">
          ${slideHeader('05A', 'MARKETING <span class="hl">ROADMAP &amp; ACTIVATIONS</span>', 'ແຜນສື່ສານ 360° 4 ໄລຍະ &amp; 4 ກິດຈະກຳສ້າງປະສົບການແບຣນ • ເປົ້າໝາຍ 10M+ Impressions')}
          <div class="s-body">
            <div class="grid-4 phase-grid">
              ${data.marketingPhases.map((p) => `
                <article class="p-card ${p.highlight ? 'is-hi' : ''}">
                  <div class="p-head"><span>${esc(p.tag)}</span><small>${esc(p.date)}</small></div>
                  <h3>${esc(p.titleEn)}</h3>
                  <div class="p-la">${esc(p.titleLa)}</div>
                  <p class="lao">${esc(p.desc)}</p>
                  <div class="p-kpi">${esc(p.kpi)}</div>
                </article>
              `).join('')}
            </div>
            <div class="grid-4 actv-grid">
              ${data.activations.map((a) => `
                <article class="actv-card">
                  <img src="${a.img}" alt="${esc(a.title)}">
                  <div class="actv-ov">
                    <span class="actv-tag">${esc(a.tag)}</span>
                    <h4>${esc(a.title)}</h4>
                    <p class="lao">${esc(a.lao)}</p>
                    <div class="actv-stat">${esc(a.stat)}</div>
                  </div>
                </article>
              `).join('')}
            </div>
          </div>
        </section>
      `);

      slides.push(`
        <section class="slide">
          ${slideHeader('05B', 'MASTER <span class="hl">KEY VISUAL</span> &amp; BRAND SYSTEM', 'ພາບຫຼັກທາງການ, ໂລໂກ້ວົງມົນ 360°, ລວດລາຍກຣາຟິກ, ຕົວລະຄອນ 3D Mascot &amp; ໂທນສີຫຼັກ')}
          <div class="s-body">
            <div class="kv-layout">
              <div class="kv-poster">
                <img src="${data.assets.masterKv}" alt="Master KV">
                <div class="kv-cap">OFFICIAL MASTER KEY VISUAL • 1575 × 1969 PX</div>
              </div>
              <div class="kv-right">
                <div class="kv-assets-4">
                  <div class="kv-box"><img src="${data.assets.officialLogo}" alt="Crest Logo"><strong>360° Circular Crest Logo</strong><span>2775 × 3198 PX</span></div>
                  <div class="kv-box"><img src="${data.assets.pattern}" alt="Pattern"><strong>Urban Culture Pattern</strong><span>4030 × 2268 PX</span></div>
                  <div class="kv-box"><img src="${data.assets.mascotMc}" alt="Mascot"><strong>4 Elements Mascot</strong><span>MC · DJ · Break · Graffiti</span></div>
                  <div class="kv-box"><img src="${data.assets.mascotFront}" alt="3D Anatomy"><strong>3D Character Anatomy</strong><span>360° Turnaround Sheet</span></div>
                </div>
                <div class="kv-colors-4">
                  ${data.brandColors.map((c) => `
                    <div class="c-chip">
                      <span class="c-swatch" style="background:${esc(c.hex)}"></span>
                      <div><strong>${esc(c.name)}</strong><small>${esc(c.hex)}</small></div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        </section>
      `);
    }

    // SLIDES 11–12: 06 EVENT FLOORPLAN & BLUEPRINT
    if (has('floorplan')) {
      slides.push(`
        <section class="slide">
          ${slideHeader('06A', 'EVENT <span class="hl">FLOORPLAN</span> &amp; 3D ZONES', 'ແຜນຜັງພື້ນທີ່ ຕະຫຼາດຂວາດິນ (Khua Din Market · Zone D-E) • 798 m² &amp; 24 ບູທ (2×2m)')}
          <div class="s-body">
            <div class="fp-slide-layout">
              <div class="fp-zones-col">
                ${data.venueZones.map((z) => `
                  <div class="z-item">
                    <div class="z-top"><b>${esc(z.num)}</b><strong>${esc(z.titleEn)}</strong></div>
                    <div class="z-lao">${esc(z.titleLao)}</div>
                    <p>${esc(z.descEn)}</p>
                  </div>
                `).join('')}
              </div>
              <div class="fp-renders-col">
                <figure><img src="${data.assets.fpAerial}" alt="Aerial"><figcaption>ZONE D-E AERIAL 3D (798 m²)</figcaption></figure>
                <figure><img src="${data.assets.fpStage}" alt="Main Stage"><figcaption>MAIN STAGE (9.4×6m) &amp; BATTLE ARENA</figcaption></figure>
                <figure><img src="${data.assets.fpSeating}" alt="Booth Corridor"><figcaption>24-BOOTH STREET CORRIDOR (B01–B24)</figcaption></figure>
                <figure><img src="${data.assets.fpEntrance}" alt="Entrance"><figcaption>ENTRANCE ARCH &amp; 2F SKYBRIDGE</figcaption></figure>
              </div>
            </div>
          </div>
        </section>
      `);

      slides.push(`
        <section class="slide">
          ${slideHeader('06B', '2D BOOTH &amp; <span class="hl">ZONE BLUEPRINT</span>', 'ແຜນຜັງ 2D ຕະຫຼາດຂວາດິນ (70m × 11.4m = 798 m²) • ຜັງຈອງ 24 ບູທ (B01–B24) &amp; 8 ໂຊນຫຼັກ')}
          <div class="s-body">
            <div class="bp-slide-layout">
              <div class="bp-map-box">
                <img src="${data.assets.fpBlueprint}" alt="Blueprint Map">
              </div>
              <div class="bp-points-col">
                ${data.blueprintPoints.map((pt) => `
                  <div class="bp-pt">
                    <span class="bp-num">${esc(pt.number)}</span>
                    <div>
                      <strong>${esc(pt.title)}</strong>
                      <p class="lao">${esc(pt.lao)}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </section>
      `);
    }

    // SLIDES 13–14: 07 SPONSORSHIP PACKAGES & MATRIX
    if (has('packages')) {
      slides.push(`
        <section class="slide">
          ${slideHeader('07A', 'SPONSORSHIP <span class="hl">PACKAGES</span>', 'ແພັກເກດຜູ້ສະໜັບສະໜູນ 5 ລະດັບ • 20M – 500M LAK')}
          <div class="s-body">
            <div class="grid-5 pkg-grid">
              ${data.packages.map((p) => `
                <article class="pkg-card ${p.isTitle ? 'is-title' : ''}">
                  <div class="pkg-img"><img src="${p.img}" alt="${esc(p.name)}"></div>
                  <div class="pkg-head">
                    <span class="pkg-badge">${esc(p.badge)}</span>
                    <h3>${esc(p.name)}</h3>
                    <div class="pkg-lao">${esc(p.nameLao)}</div>
                    <div class="pkg-price"><b>${esc(p.price)}</b> <small>${esc(p.curr)}</small></div>
                    <div class="pkg-role">${esc(p.roleEn)}</div>
                  </div>
                  <ul class="pkg-list">
                    ${p.perks.map((pk) => `<li>${esc(pk.en)}</li>`).join('')}
                  </ul>
                </article>
              `).join('')}
            </div>
          </div>
        </section>
      `);

      slides.push(`
        <section class="slide">
          ${slideHeader('07B', 'CROSS-TIER <span class="hl">BENEFITS MATRIX</span>', 'ຕາຕະລາງປຽບທຽບສິດທິປະໂຫຍດສະປອນເຊີຄົບທັງ 5 ລະດັບ')}
          <div class="s-body">
            <table class="mx-table">
              <thead>
                <tr>
                  <th>Entitlements / Deliverables</th>
                  <th class="th-hi">Title Partner<br><small>500M LAK</small></th>
                  <th>Platinum<br><small>250M LAK</small></th>
                  <th>Gold<br><small>100M LAK</small></th>
                  <th>Silver<br><small>50M LAK</small></th>
                  <th>In-Kind<br><small>20M+ EQUIV</small></th>
                </tr>
              </thead>
              <tbody>
                ${data.matrixRows.map((row) => `
                  <tr>${row.map((cell, i) => `<td class="${i === 0 ? 'td-feat' : i === 1 ? 'td-hi' : ''}">${esc(cell)}</td>`).join('')}</tr>
                `).join('')}
              </tbody>
            </table>
            <div class="mx-foot">All tiers include post-event media validation report, high-resolution photo pack, and priority renewal rights for the next LIHF edition.</div>
          </div>
        </section>
      `);
    }

    // SLIDE 15: 08 EXECUTIVE OVERVIEW (Yellow Bento Match)
    if (has('overview')) {
      slides.push(`
        <section class="slide slide-yellow">
          ${slideHeader('08', 'EXECUTIVE <span class="hl">OVERVIEW</span>', 'ສະຫຼຸບພາບລວມເທສະການ 360° • ຂະໜາດງານ, 8 ກິດຈະກຳ, ເຄືອຂ່າຍອາຊຽນ &amp; 5 ແພັກເກດ', 'on-yellow')}
          <div class="s-body">
            <div class="ov-bento">
              <div class="ov-tall">
                <img src="${data.assets.bentoHero}" alt="Flagship">
                <div class="ov-tall-body">
                  <div class="ov-meta">23–24 JANUARY 2027 · KHUA DIN MARKET · ZONE D-E</div>
                  <h3>LAO INTERNATIONAL HIP-HOP FESTIVAL 2027</h3>
                  <p>Uniting 10,000+ passionate attendees, Olympic-tier breakers from 10+ nations, live concert headliners, graffiti artists, and high-impact brand activations.</p>
                  <div class="ov-4">
                    <div><b>2 DAYS</b><span>23–24 Jan Nights</span></div>
                    <div><b>10,000+</b><span>Expected Fans</span></div>
                    <div><b>10+</b><span>ASEAN Nations</span></div>
                    <div><b>159M</b><span>LAK Prize Pool</span></div>
                  </div>
                </div>
              </div>
              <div class="ov-card">
                <span class="ov-badge">COMMUNITY POWER</span>
                <h4>10,000+ On-Ground Fans</h4>
                <div class="ov-red">78% Gen-Z &amp; Young Urbanites</div>
                <p>High-energy youth demographic (ages 16–28) spanning students, creators, and trendsetters across 18 Lao provinces.</p>
              </div>
              <div class="ov-card ov-dark">
                <span class="ov-badge-y">MEDIA MULTIPLIER</span>
                <div class="ov-hero-num">10M+</div>
                <div class="ov-sub">Projected Multi-Channel Reach</div>
                <p>Official 4K livestreams, TikTok challenges, viral Reels, TV coverage, and regional ASEAN PR syndication.</p>
              </div>
              <div class="ov-card">
                <span class="ov-badge">159M LAK POOL</span>
                <h4>8 Main Culture Pillars</h4>
                <div class="ov-pills">
                  <span>Breaking 2v2</span><span>Open Style</span><span>Duo Showcase</span><span>Rap Cypher</span>
                  <span>DJ Scratch</span><span>Live Graffiti</span><span>Concert</span><span>Workshops</span>
                </div>
              </div>
              <div class="ov-card">
                <span class="ov-badge">REGIONAL DRAW</span>
                <h4>10+ Competing Nations</h4>
                <div class="ov-pills">
                  <span>🇱🇦 Laos</span><span>🇹🇭 Thailand</span><span>🇻🇳 Vietnam</span><span>🇰🇭 Cambodia</span>
                  <span>🇸🇬 Singapore</span><span>🇲🇾 Malaysia</span><span>🇯🇵 Japan</span><span>🇰🇷 Korea</span>
                </div>
              </div>
              <div class="ov-card ov-dark ov-wide">
                <span class="ov-badge-y">COMMERCIAL PLATFORM</span>
                <h4>5 Custom Tier Structures &amp; Turnkey Activations</h4>
                <div class="ov-tiers">
                  <span>🏆 Title (500M)</span><span>💎 Platinum (250M)</span><span>🥇 Gold (100M)</span><span>🥈 Silver (50M)</span><span>🎁 In-Kind (20M+)</span>
                </div>
                <div class="ov-checks">
                  <span>✓ 100% Category Lockdown</span><span>✓ 100 sq.m Mega Booth</span><span>✓ Main Stage LED Frequency</span>
                  <span>✓ 20 VIP Passes &amp; Lounge</span><span>✓ Live Stream Watermark</span><span>✓ Trophy Keynote</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      `);
    }

    // SLIDE 16: 09 OFFICIAL ORGANIZER (Red Fanglao Pop Poster Match)
    if (has('organizer')) {
      slides.push(`
        <section class="slide slide-red">
          ${slideHeader('09', 'OFFICIAL ORGANIZER — FANGLAO DANCE STUDIO', 'ຜູ້ຈັດງານຫຼັກ • 11+ ປີ ແຫ່ງການບຸກເບີກວັດທະນະທຳສະຕຣີທ ແລະ ຮິບຮອບໃນລາວ (Est. 2013)', 'on-red')}
          <div class="s-body org-body">
            <div class="org-top">
              <div class="org-bio">
                <div class="org-lockup">
                  <img src="${data.organizer.logo}" alt="Fanglao">
                  <div><h3>FANGLAO DANCE STUDIO</h3><span>ROOTED IN LAOS. OPEN TO THE WORLD.</span></div>
                </div>
                <p class="en">${esc(data.organizer.descEn)}</p>
                <p class="lao">${esc(data.organizer.descLao)}</p>
              </div>
              <div class="org-photos">
                ${data.organizer.photos.map((src) => `<img src="${src}" alt="Fanglao">`).join('')}
              </div>
            </div>
            <div class="org-stats">
              ${data.organizer.stats.map((s) => `
                <div><b>${esc(s.val)}</b><strong>${esc(s.lbl)}</strong><span class="lao">${esc(s.lao)}</span></div>
              `).join('')}
            </div>
            <div class="org-creds">
              ${data.organizer.creds.map((c) => `
                <div>
                  <h4>${esc(c.icon)} ${esc(c.title)}</h4>
                  <div class="lao">${esc(c.lao)}</div>
                  <p>${esc(c.desc)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      `);
    }

    // SLIDE 17: 10 CONTACT & PARTNERSHIP
    if (has('contact')) {
      slides.push(`
        <section class="slide">
          ${slideHeader('10', 'CONTACT <span class="hl">&amp; PARTNERSHIP</span>', 'ຕິດຕໍ່ຮ່ວມງານ &amp; ສະໜັບສະໜູນ • ຮ່ວມສ້າງເທສະການຮິບຮອບທີ່ໃຫຍ່ທີ່ສຸດໃນລາວ')}
          <div class="s-body ct-body">
            <div class="ct-banner">
              <div>
                <div class="ct-kicker">FANGLAO × LIHF 2027 · OFFICIAL PARTNERSHIP DESK</div>
                <h3>LET’S BUILD<br>TOGETHER <span>↗</span></h3>
                <p class="lao">ເປີດຮັບການຮ່ວມມືສະໜັບສະໜູນແບຣນ, ພື້ນທີ່ບູທກິດຈະກຳ ແລະ ການຮ່ວມສ້າງປະສົບການພິເສດໃນງານ LIHF 2027 ທີ່ ຕະຫຼາດຂວາດິນ, ນະຄອນຫຼວງວຽງຈັນ.</p>
              </div>
              <div class="ct-emblem"><img src="${data.assets.emblem}" alt="LIHF 2027"></div>
            </div>
            <div class="ct-grid">
              ${data.contacts.map((c) => `
                <div class="ct-card">
                  <span>${esc(c.label)}</span>
                  <strong>${esc(c.value)}</strong>
                </div>
              `).join('')}
            </div>
            <footer class="ct-foot">
              <div class="ct-foot-l">
                <img src="${data.assets.footerBadge}" alt="LIHF">
                <div><strong>LAO INTERNATIONAL HIP-HOP FESTIVAL 2027</strong><span>© 2027 Fanglao Dance Studio • Vientiane, Lao PDR</span></div>
              </div>
              <div class="ct-foot-r">ONE CULTURE • ONE MOVEMENT • ONE REGION</div>
            </footer>
          </div>
        </section>
      `);
    }

    const total = slides.length;
    const numberedSlides = slides.map((html, idx) =>
      html.replace(/<\/section>\s*$/, `<div class="slide-pg">${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</div></section>`)
    ).join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<base href="${esc(baseHref)}">
<title>LIHF_2027_Presentation_Deck</title>
<link href="${FONT_LINK}" rel="stylesheet">
<style>
  @page { size: 13.333in 7.5in; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body { margin: 0; padding: 0; background: #2b2c27; font-family: Inter, "Noto Sans Lao", sans-serif; color: #171813; }
  .deck { display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 24px 0; }
  .slide {
    position: relative;
    width: 1280px;
    height: 720px;
    background: #ffffff;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    padding: 20px 30px 22px;
    box-shadow: 0 12px 36px rgba(0,0,0,0.35);
    page-break-after: always;
    break-after: page;
  }
  .slide:last-child { page-break-after: auto; break-after: auto; }
  .slide-pg { position: absolute; right: 28px; bottom: 8px; font: 800 9px/1 Inter, sans-serif; color: #7a7c73; letter-spacing: 0.08em; }
  .slide-yellow { background: #f4d52d; }
  .slide-yellow .slide-pg { color: #171813; }
  .slide-red { background: #e53224; color: #10110e; }
  .slide-red .slide-pg { color: #10110e; }

  /* Header */
  .s-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 8px; margin-bottom: 12px; border-bottom: 2px solid #171813; position: relative; flex-shrink: 0; }
  .s-head::after { content: ''; position: absolute; left: 0; bottom: -2px; width: 78px; height: 2px; background: #e53224; }
  .s-head-l { display: flex; align-items: center; gap: 11px; }
  .s-num { width: 36px; height: 36px; background: #ffdc28; color: #171813; display: grid; place-items: center; font: 800 16px/1 Rajdhani, Inter, sans-serif; flex-shrink: 0; }
  .s-head h2 { margin: 0; font: 800 22px/1.05 Rajdhani, Inter, sans-serif; text-transform: uppercase; color: #171813; }
  .s-head h2 .hl { color: #e53224; }
  .s-head p { margin: 2px 0 0; font: 500 11px/1.3 "Noto Sans Lao", Inter, sans-serif; color: #55574f; }
  .s-head-r { display: flex; align-items: center; gap: 10px; }
  .s-head-r img { height: 26px; width: auto; }
  .s-head-r span { font: 800 9px/1 Inter, sans-serif; letter-spacing: 0.07em; color: #55574f; }
  .s-head.on-yellow .s-num { background: #171813; color: #ffdc28; }
  .s-head.on-yellow p, .s-head.on-yellow .s-head-r span { color: #2b2c25; }
  .s-head.on-red { border-bottom-color: #10110e; }
  .s-head.on-red::after { background: #ffdc28; }
  .s-head.on-red .s-num { background: #10110e; color: #ffdc28; }
  .s-head.on-red h2, .s-head.on-red p, .s-head.on-red .s-head-r span { color: #10110e; }

  .s-body { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 10px; }
  .lao { font-family: "Noto Sans Lao", Inter, sans-serif; }

  /* Cover */
  .slide-cover { padding: 0; }
  .cover-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .cover-scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.52) 32%, rgba(255,255,255,0.28) 54%, rgba(255,255,255,0.78) 78%, rgba(255,255,255,0.94) 100%); }
  .cover-inner { position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: space-between; padding: 22px 34px 20px; }
  .cover-top { display: flex; justify-content: space-between; font: 800 9.5px/1 Inter, sans-serif; letter-spacing: 0.08em; }
  .dot-red { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #e53224; margin-right: 5px; }
  .cover-mast { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 22px; }
  .cover-mast h1 { margin: 0; font: 800 48px/1.02 Rajdhani, Inter, sans-serif; letter-spacing: -0.02em; display: flex; flex-direction: column; }
  .cover-emblem { width: 118px; height: 118px; border-radius: 50%; overflow: hidden; }
  .cover-emblem img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .cover-year { padding-left: 20px; border-left: 1px solid #d4d4cc; text-align: right; }
  .cover-year span { display: block; font: 800 8.5px/1 Inter, sans-serif; letter-spacing: 0.08em; margin-bottom: 4px; }
  .cover-year b { font: 900 104px/0.85 Inter, sans-serif; letter-spacing: -0.06em; }
  .cover-ribbons { position: relative; height: 146px; margin: 0 -34px; overflow: hidden; }
  .rib { position: absolute; left: -4%; width: 108%; height: 56px; display: flex; align-items: center; gap: 24px; padding-left: 56px; white-space: nowrap; }
  .rib img { height: 34px; width: auto; }
  .rib b { font: 900 20px/1 Inter, sans-serif; letter-spacing: -0.02em; }
  .rib span { font: 700 11px/1 "Noto Sans Lao", Inter, sans-serif; letter-spacing: 0.04em; }
  .rib-y { top: 20px; background: #f4d52d; color: #171813; transform: rotate(-3.2deg); z-index: 1; }
  .rib-r { top: 68px; background: #e53224; color: #ffffff; transform: rotate(3.6deg); z-index: 2; }
  .cover-mid { display: grid; grid-template-columns: 1.1fr 1fr 0.9fr; gap: 20px; align-items: center; }
  .k-lbl { font: 800 8.5px/1.2 Inter, sans-serif; letter-spacing: 0.06em; color: #55574f; margin-bottom: 4px; }
  .cover-mid p { margin: 0; font: 500 11.5px/1.5 Inter, sans-serif; color: #36372f; }
  .cover-date-box, .cover-venue-box { padding-left: 18px; border-left: 1px solid #cfcfc7; }
  .cover-date-box strong, .cover-venue-box strong { display: block; font: 800 26px/1.05 Rajdhani, Inter, sans-serif; color: #171813; }
  .cover-date-box span, .cover-venue-box span { display: block; margin-top: 3px; font: 600 10px/1.35 "Noto Sans Lao", Inter, sans-serif; color: #55574f; }
  .cover-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; padding: 12px 0; border-top: 2px solid #171813; border-bottom: 2px solid #171813; }
  .cover-kpis b { display: block; font: 900 32px/1 Inter, sans-serif; letter-spacing: -0.04em; }
  .cover-kpis small { font-size: 13px; }
  .cover-kpis span { font: 800 8px/1.2 Inter, sans-serif; letter-spacing: 0.08em; color: #464840; }
  .cover-foot { display: flex; justify-content: space-between; font: 800 8.5px/1 Inter, sans-serif; letter-spacing: 0.06em; color: #3d3e37; }

  /* Grids & Strips */
  .grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  .grid-5 { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 9px; }
  .grid-8 { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 8px; }
  .split-2 { display: grid; grid-template-columns: 1.05fr 1fr; gap: 16px; flex: 1; }
  .strip-4, .strip-5 { display: grid; gap: 1px; background: #deded8; border: 1px solid #deded8; border-top: 3px solid #171813; margin-top: auto; }
  .strip-4 { grid-template-columns: repeat(4, 1fr); }
  .strip-5 { grid-template-columns: repeat(5, 1fr); border-top-color: #e53224; }
  .strip-4 > div, .strip-5 > div { background: #ffffff; padding: 9px 12px; display: flex; justify-content: space-between; align-items: baseline; gap: 6px; }
  .strip-4 strong, .strip-5 strong { font: 800 17px/1 Rajdhani, Inter, sans-serif; color: #e53224; }
  .strip-4 span, .strip-5 span { font: 600 10px/1.2 Inter, sans-serif; color: #171813; }

  /* About */
  .about-cards { flex: 1; }
  .photo-card { display: flex; flex-direction: column; border: 1px solid #deded8; border-top: 4px solid #ffdc28; background: #ffffff; overflow: hidden; }
  .pc-img { position: relative; height: 225px; overflow: hidden; }
  .pc-img img { width: 100%; height: 100%; object-fit: cover; }
  .pc-tag { position: absolute; top: 8px; left: 8px; background: #ffdc28; color: #171813; padding: 4px 8px; font: 800 9px/1 Inter, sans-serif; text-transform: uppercase; }
  .pc-body { padding: 12px 13px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
  .pc-body h3 { margin: 0; font: 800 17px/1.15 Inter, sans-serif; }
  .pc-body .en { margin: 0; font: 500 10.5px/1.45 Inter, sans-serif; color: #4a4c45; }
  .pc-body .lao { margin: auto 0 0; padding-top: 7px; border-top: 1px solid #ecece5; font-size: 10.5px; line-height: 1.45; color: #171813; }

  /* Benchmarks */
  .bm-cards { flex: 1; }
  .bm-card { display: flex; flex-direction: column; border: 1px solid #deded8; border-top: 4px solid #ffdc28; background: #ffffff; overflow: hidden; }
  .bm-card.is-featured { border-top-color: #e53224; background: #fffdf4; }
  .bm-img { position: relative; height: 155px; }
  .bm-img img { width: 100%; height: 100%; object-fit: cover; }
  .bm-badge { position: absolute; top: 7px; left: 7px; background: #ffdc28; color: #171813; padding: 3px 7px; font: 800 8.5px/1 Inter, sans-serif; }
  .bm-card.is-featured .bm-badge { background: #e53224; color: #fff; }
  .bm-body { padding: 10px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
  .bm-body h3 { margin: 0; font: 800 15px/1.1 Inter, sans-serif; }
  .bm-stat { font: 800 9.5px/1.2 Inter, sans-serif; color: #e53224; }
  .bm-lao-h { font: 700 10.5px/1.35 "Noto Sans Lao", sans-serif; color: #171813; }
  .bm-body .lao { margin: 0; font-size: 9.8px; line-height: 1.4; color: #55574f; }
  .bm-body .en { margin: auto 0 0; padding-top: 5px; border-top: 1px solid #ecece5; font: 500 9.5px/1.35 Inter, sans-serif; color: #676961; }

  /* Audience & Scale */
  .metrics-6 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1px; background: #deded8; border: 1px solid #deded8; }
  .m-box { background: #fff; border-top: 3px solid #ffdc28; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; }
  .m-idx { font: 800 9px/1 Inter, sans-serif; color: #787a72; }
  .m-box strong { font: 800 30px/1 Rajdhani, Inter, sans-serif; color: #e53224; }
  .m-box h4 { margin: 0; font: 800 13px/1.15 Inter, sans-serif; }
  .m-box .lao { font-size: 11px; font-weight: 600; color: #171813; }
  .m-box p { margin: 0; font: 400 10px/1.35 Inter, sans-serif; color: #55574f; }
  .aud-4 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .aud-box { display: flex; flex-direction: column; border: 1px solid #deded8; border-top: 4px solid #ffdc28; background: #fff; overflow: hidden; }
  .aud-box.is-lead { border-top-color: #e53224; }
  .aud-box img { width: 100%; height: 122px; object-fit: cover; }
  .aud-info { padding: 11px 13px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
  .aud-top { display: flex; justify-content: space-between; align-items: center; }
  .aud-top strong { font: 800 30px/1 Rajdhani, Inter, sans-serif; color: #e53224; }
  .aud-top span { background: #ffdc28; color: #171813; padding: 3px 7px; font: 800 8.5px/1 Inter, sans-serif; text-transform: uppercase; }
  .aud-info h4 { margin: 0; font: 800 13.5px/1.2 Inter, sans-serif; }
  .aud-info p { margin: 0; font-size: 10.5px; line-height: 1.4; color: #55574f; }

  /* Brand Value */
  .val-cards { flex: 1; }
  .val-card { border: 1px solid #deded8; border-top: 5px solid #ffdc28; padding: 20px 18px; display: flex; flex-direction: column; gap: 10px; background: #fff; }
  .val-top { display: flex; justify-content: space-between; align-items: center; }
  .val-top b { font: 800 28px/1 Rajdhani, Inter, sans-serif; color: #e53224; }
  .val-top span { background: #ffdc28; padding: 4px 8px; font: 800 9px/1 Inter, sans-serif; }
  .val-card h3 { margin: 8px 0 0; font: 800 18px/1.2 Inter, sans-serif; }
  .val-card .lao { font-size: 13px; font-weight: 700; color: #b62c20; line-height: 1.45; }
  .val-card p { margin: 0; font: 500 12px/1.55 Inter, sans-serif; color: #55574f; }
  .journey-bar { padding: 22px; background: #171813; color: #fff; text-align: center; }
  .j-flow { display: flex; justify-content: center; align-items: center; gap: 22px; font: 800 36px/1 Rajdhani, Inter, sans-serif; color: #ffdc28; }
  .j-flow i { font-style: normal; color: #e53224; font-size: 24px; }
  .journey-bar p { margin: 8px 0 0; font: 500 12px/1.3 Inter, sans-serif; color: #dcdcd3; }

  /* Activities 4x2 */
  .act-grid { flex: 1; grid-template-rows: repeat(2, minmax(0, 1fr)); }
  .act-card { display: flex; flex-direction: column; border: 1px solid #deded8; background: #fff; overflow: hidden; }
  .act-img { position: relative; height: 152px; overflow: hidden; }
  .act-img img { width: 100%; height: 100%; object-fit: cover; }
  .act-img span { position: absolute; top: 7px; left: 7px; background: #ffdc28; color: #171813; padding: 3px 7px; font: 800 8.5px/1 Inter, sans-serif; text-transform: uppercase; }
  .act-body { padding: 9px 11px; border-top: 3px solid #ffdc28; display: flex; flex-direction: column; gap: 4px; flex: 1; }
  .act-body h3 { margin: 0; font: 800 13.5px/1.15 Inter, sans-serif; }
  .act-body p { margin: 0; font: 500 10px/1.38 Inter, sans-serif; color: #55574f; }
  .act-tags { margin-top: auto; display: flex; flex-wrap: wrap; gap: 4px; padding-top: 4px; }
  .act-tags span { background: #f5f5ef; border: 1px solid #e0e0d8; padding: 2px 6px; font: 700 8.5px/1.2 Inter, sans-serif; }

  /* Guests 8x2 */
  .guest-grid { flex: 1; grid-template-rows: repeat(2, minmax(0, 1fr)); }
  .g-card { display: flex; flex-direction: column; border: 1px solid #deded8; background: #fff; overflow: hidden; }
  .g-top { display: flex; justify-content: space-between; padding: 4px 6px; background: #f7f7f2; border-bottom: 1px solid #deded8; font: 800 8px/1 Inter, sans-serif; color: #b62c20; }
  .g-img { flex: 1; min-height: 0; overflow: hidden; }
  .g-img img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
  .g-info { padding: 7px 7px; border-top: 3px solid #ffdc28; }
  .g-info strong { display: block; font: 800 11px/1.15 Inter, sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .g-info span { display: block; font: 600 8.5px/1.2 Inter, sans-serif; color: #55574f; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }

  /* Lao Artists 5 */
  .artist-grid { flex: 1; }
  .art-card { display: flex; flex-direction: column; border: 1px solid #deded8; border-top: 4px solid #e53224; background: #fff; overflow: hidden; }
  .art-img { position: relative; height: 270px; overflow: hidden; }
  .art-img img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
  .art-img span { position: absolute; top: 8px; left: 8px; background: #ffdc28; color: #171813; padding: 4px 7px; font: 800 8.5px/1 Inter, sans-serif; }
  .art-body { padding: 12px; display: flex; flex-direction: column; gap: 5px; flex: 1; }
  .art-body h3 { margin: 0; font: 800 16px/1.1 Inter, sans-serif; }
  .art-genre { font: 800 9px/1.2 Inter, sans-serif; color: #e53224; }
  .art-body .lao { margin: 0; font-size: 10.5px; line-height: 1.4; color: #464840; }
  .art-hits { margin-top: auto; padding-top: 7px; border-top: 1px solid #ecece5; display: flex; flex-direction: column; gap: 3px; font: 600 9.8px/1.3 "Noto Sans Lao", Inter, sans-serif; color: #171813; }

  /* Marketing */
  .phase-grid { flex: 0 0 auto; }
  .p-card { border: 1px solid #deded8; display: flex; flex-direction: column; background: #fff; }
  .p-card.is-hi { border-color: #e53224; }
  .p-head { background: #ffdc28; padding: 7px 10px; display: flex; justify-content: space-between; align-items: center; font: 800 8.5px/1 Inter, sans-serif; }
  .p-card h3 { margin: 8px 10px 2px; font: 800 13.5px/1.2 Inter, sans-serif; }
  .p-la { margin: 0 10px 6px; font: 700 10.5px/1.3 "Noto Sans Lao", sans-serif; color: #b62c20; }
  .p-card p { margin: 0 10px 8px; font-size: 10px; line-height: 1.4; color: #55574f; }
  .p-kpi { margin-top: auto; background: #e53224; color: #fff; padding: 6px 10px; font: 800 9.5px/1.2 Inter, sans-serif; }
  .actv-grid { flex: 1; min-height: 0; }
  .actv-card { position: relative; overflow: hidden; border: 1px solid #deded8; background: #171813; }
  .actv-card img { width: 100%; height: 100%; object-fit: cover; }
  .actv-ov { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(16,17,14,0.22) 0%, rgba(16,17,14,0.92) 100%); color: #fff; padding: 12px; display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; }
  .actv-tag { align-self: flex-start; background: #ffdc28; color: #171813; padding: 3px 7px; font: 800 8.5px/1 Inter, sans-serif; margin-bottom: auto; }
  .actv-ov h4 { margin: 0; font: 800 14px/1.15 Inter, sans-serif; }
  .actv-ov p { margin: 0; font-size: 10px; line-height: 1.35; color: #e8e8df; }
  .actv-stat { font: 700 9.5px/1.3 "Noto Sans Lao", Inter, sans-serif; color: #ffdc28; }

  /* Master KV */
  .kv-layout { display: grid; grid-template-columns: 0.72fr 1.28fr; gap: 18px; flex: 1; min-height: 0; }
  .kv-poster { border: 1px solid #deded8; border-top: 4px solid #ffdc28; background: #f5f5ef; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 10px; overflow: hidden; }
  .kv-poster img { max-height: 540px; max-width: 100%; object-fit: contain; }
  .kv-cap { margin-top: 8px; font: 800 9.5px/1 Inter, sans-serif; letter-spacing: 0.06em; color: #55574f; }
  .kv-right { display: flex; flex-direction: column; gap: 12px; }
  .kv-assets-4 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; flex: 1; }
  .kv-box { border: 1px solid #deded8; background: #fff; padding: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 6px; }
  .kv-box img { height: 150px; max-width: 100%; object-fit: contain; }
  .kv-box strong { font: 800 12.5px/1.15 Inter, sans-serif; }
  .kv-box span { font: 600 9.5px/1.2 Inter, sans-serif; color: #55574f; }
  .kv-colors-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .c-chip { border: 1px solid #deded8; padding: 8px 10px; display: flex; align-items: center; gap: 8px; background: #fff; }
  .c-swatch { width: 24px; height: 24px; border: 1px solid #17181330; flex-shrink: 0; }
  .c-chip strong { display: block; font: 800 10px/1.2 Inter, sans-serif; }
  .c-chip small { font: 700 9px/1 Inter, sans-serif; color: #55574f; }

  /* Floorplan & Blueprint */
  .fp-slide-layout { display: grid; grid-template-columns: 0.92fr 1.08fr; gap: 14px; flex: 1; min-height: 0; }
  .fp-zones-col { display: flex; flex-direction: column; gap: 8px; }
  .z-item { border: 1px solid #deded8; border-left: 4px solid #ffdc28; padding: 9px 11px; background: #fff; }
  .z-item:first-child { border-left-color: #e53224; }
  .z-top { display: flex; align-items: center; gap: 8px; }
  .z-top b { background: #171813; color: #ffdc28; padding: 2px 6px; font: 800 9.5px/1 Inter, sans-serif; }
  .z-top strong { font: 800 12px/1.15 Inter, sans-serif; }
  .z-lao { font: 700 10px/1.35 "Noto Sans Lao", sans-serif; color: #b62c20; margin: 3px 0; }
  .z-item p { margin: 0; font: 500 9.8px/1.38 Inter, sans-serif; color: #55574f; }
  .fp-renders-col { display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr); gap: 8px; }
  .fp-renders-col figure { margin: 0; position: relative; border: 1px solid #deded8; overflow: hidden; background: #111; }
  .fp-renders-col img { width: 100%; height: 100%; object-fit: cover; }
  .fp-renders-col figcaption { position: absolute; left: 0; right: 0; bottom: 0; background: rgba(23,24,19,0.86); color: #ffdc28; padding: 5px 8px; font: 800 8.5px/1.2 Inter, sans-serif; letter-spacing: 0.04em; }

  .bp-slide-layout { display: grid; grid-template-columns: 1.18fr 0.82fr; gap: 14px; flex: 1; min-height: 0; }
  .bp-map-box { border: 1px solid #deded8; background: #f5f5ef; display: flex; align-items: center; justify-content: center; padding: 8px; overflow: hidden; }
  .bp-map-box img { max-width: 100%; max-height: 100%; object-fit: contain; }
  .bp-points-col { display: grid; grid-template-columns: 1fr; gap: 5px; align-content: start; }
  .bp-pt { display: flex; align-items: flex-start; gap: 8px; padding: 6px 9px; border: 1px solid #deded8; background: #fff; }
  .bp-num { width: 22px; height: 22px; background: #ffdc28; color: #171813; display: grid; place-items: center; font: 800 10px/1 Inter, sans-serif; flex-shrink: 0; }
  .bp-pt strong { display: block; font: 800 10.5px/1.2 Inter, sans-serif; }
  .bp-pt p { margin: 1px 0 0; font-size: 9.5px; line-height: 1.3; color: #55574f; }

  /* Packages & Matrix */
  .pkg-grid { flex: 1; }
  .pkg-card { border: 1px solid #deded8; border-top: 5px solid #ffdc28; display: flex; flex-direction: column; background: #fff; }
  .pkg-card.is-title { border-top-color: #e53224; background: #fffdf4; }
  .pkg-img { height: 76px; background: #f5f5ef; display: grid; place-items: center; padding: 6px; }
  .pkg-img img { max-height: 64px; object-fit: contain; }
  .pkg-head { padding: 9px 10px; border-bottom: 1px solid #ecece5; }
  .pkg-badge { display: inline-block; background: #ffdc28; color: #171813; padding: 2px 6px; font: 800 8px/1 Inter, sans-serif; margin-bottom: 4px; }
  .pkg-card.is-title .pkg-badge { background: #e53224; color: #fff; }
  .pkg-head h3 { margin: 0; font: 800 15px/1.1 Inter, sans-serif; }
  .pkg-lao { font: 600 9.5px/1.3 "Noto Sans Lao", sans-serif; color: #55574f; margin: 2px 0 5px; }
  .pkg-price { background: #171813; color: #ffdc28; padding: 5px 8px; display: inline-block; margin-bottom: 5px; }
  .pkg-price b { font: 800 20px/1 Rajdhani, Inter, sans-serif; }
  .pkg-price small { font: 700 9px/1 Inter, sans-serif; }
  .pkg-role { font: 700 9.5px/1.3 Inter, sans-serif; color: #171813; }
  .pkg-list { margin: 0; padding: 9px 10px 10px 20px; display: flex; flex-direction: column; gap: 4px; font: 500 9.2px/1.35 Inter, sans-serif; color: #36372f; }

  .mx-table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
  .mx-table th, .mx-table td { border: 1px solid #d8d8d0; padding: 9px 10px; text-align: left; vertical-align: middle; }
  .mx-table thead th { background: #171813; color: #fff; font: 800 11px/1.25 Inter, sans-serif; }
  .mx-table thead th small { color: #ffdc28; font-weight: 700; }
  .mx-table thead th.th-hi { background: #e53224; }
  .mx-table tbody tr:nth-child(even) { background: #f8f8f4; }
  .mx-table td.td-feat { font-weight: 800; color: #171813; background: #f3f3ec; }
  .mx-table td.td-hi { font-weight: 700; background: #fff9db; }
  .mx-foot { margin-top: auto; padding: 10px 14px; background: #ffdc28; color: #171813; font: 700 11px/1.35 Inter, sans-serif; }

  /* Overview Bento */
  .ov-bento { display: grid; grid-template-columns: 1.08fr 1fr 1fr; grid-template-rows: auto auto auto; gap: 10px; flex: 1; }
  .ov-tall { grid-row: 1 / 4; border: 1px solid #171813; background: #fffdf2; display: flex; flex-direction: column; overflow: hidden; }
  .ov-tall img { width: 100%; height: 225px; object-fit: cover; }
  .ov-tall-body { padding: 14px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
  .ov-meta { font: 800 9.5px/1.2 Inter, sans-serif; color: #e53224; }
  .ov-tall-body h3 { margin: 0; font: 800 18px/1.15 Rajdhani, Inter, sans-serif; }
  .ov-tall-body p { margin: 0; font: 500 10.5px/1.45 Inter, sans-serif; color: #464840; }
  .ov-4 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-top: auto; }
  .ov-4 > div { border: 1px solid #17181340; background: #fff; padding: 8px 10px; }
  .ov-4 b { display: block; font: 800 18px/1 Rajdhani, Inter, sans-serif; color: #e53224; }
  .ov-4 span { font: 600 9.5px/1.2 Inter, sans-serif; }
  .ov-card { border: 1px solid #171813; border-top: 4px solid #171813; background: #fffdf2; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
  .ov-card.ov-dark { background: #171813; color: #fff; border-top-color: #e53224; }
  .ov-card.ov-wide { grid-column: 2 / 4; }
  .ov-badge { align-self: flex-start; background: #171813; color: #ffdc28; padding: 3px 7px; font: 800 8.5px/1 Inter, sans-serif; }
  .ov-badge-y { align-self: flex-start; background: #ffdc28; color: #171813; padding: 3px 7px; font: 800 8.5px/1 Inter, sans-serif; }
  .ov-card h4 { margin: 0; font: 800 15px/1.15 Inter, sans-serif; }
  .ov-red { font: 800 12px/1.2 Inter, sans-serif; color: #e53224; }
  .ov-card p { margin: 0; font: 500 10px/1.4 Inter, sans-serif; color: #52544d; }
  .ov-card.ov-dark p { color: #e0e0d6; }
  .ov-hero-num { font: 900 42px/1 Inter, sans-serif; color: #ffdc28; }
  .ov-sub { font: 700 11px/1.2 Inter, sans-serif; }
  .ov-pills { display: flex; flex-wrap: wrap; gap: 4px; }
  .ov-pills span { background: #fff; border: 1px solid #17181340; padding: 3px 7px; font: 700 9.5px/1.2 Inter, sans-serif; }
  .ov-tiers { display: flex; flex-wrap: wrap; gap: 6px; }
  .ov-tiers span { background: #ffdc28; color: #171813; padding: 4px 8px; font: 800 9.5px/1 Inter, sans-serif; }
  .ov-checks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px 12px; font: 600 10px/1.3 Inter, sans-serif; color: #f0f0e6; margin-top: 4px; }

  /* Organizer */
  .org-body { justify-content: space-between; gap: 14px; }
  .org-top { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 20px; align-items: center; }
  .org-lockup { display: flex; align-items: center; gap: 14px; margin-bottom: 10px; }
  .org-lockup img { width: 105px; filter: brightness(0); }
  .org-lockup h3 { margin: 0; font: 800 30px/1 Rajdhani, Inter, sans-serif; }
  .org-lockup span { font: 800 10px/1.2 Inter, sans-serif; letter-spacing: 0.06em; }
  .org-bio .en { margin: 0 0 8px; font: 500 12px/1.5 Inter, sans-serif; }
  .org-bio .lao { margin: 0; font-size: 11.5px; line-height: 1.55; }
  .org-photos { display: grid; grid-template-columns: 1.25fr 1fr; grid-template-rows: 1fr 1fr; gap: 8px; height: 245px; }
  .org-photos img { width: 100%; height: 100%; object-fit: cover; border: 2px solid #10110e; }
  .org-photos img:first-child { grid-row: 1 / 3; }
  .org-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; padding: 14px 0; border-top: 2px solid #10110e; border-bottom: 2px solid #10110e; }
  .org-stats b { display: block; font: 800 38px/1 Inter, sans-serif; letter-spacing: -0.04em; }
  .org-stats strong { display: block; font: 800 11px/1.2 Inter, sans-serif; text-transform: uppercase; margin-top: 2px; }
  .org-stats span { display: block; font-size: 10.5px; margin-top: 2px; }
  .org-creds { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .org-creds > div { border: 1.5px solid #10110e; border-radius: 18px; padding: 14px 16px; }
  .org-creds h4 { margin: 0; font: 800 13.5px/1.2 Inter, sans-serif; }
  .org-creds .lao { font-size: 11px; font-weight: 700; margin: 2px 0 5px; }
  .org-creds p { margin: 0; font: 500 10.5px/1.4 Inter, sans-serif; }

  /* Contact */
  .ct-body { justify-content: space-between; gap: 16px; }
  .ct-banner { display: grid; grid-template-columns: 1fr auto; gap: 28px; align-items: center; padding: 34px 36px; background: #171813; color: #fff; border-top: 6px solid #ffdc28; }
  .ct-kicker { font: 800 10.5px/1.2 Inter, sans-serif; letter-spacing: 0.1em; color: #ffdc28; margin-bottom: 10px; }
  .ct-banner h3 { margin: 0; font: 800 60px/0.95 Rajdhani, Inter, sans-serif; }
  .ct-banner h3 span { color: #ffdc28; }
  .ct-banner p { margin: 14px 0 0; font-size: 13.5px; line-height: 1.65; color: #e4e4dc; max-width: 680px; }
  .ct-emblem { width: 170px; height: 170px; border-radius: 50%; overflow: hidden; }
  .ct-emblem img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .ct-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
  .ct-card { border: 1px solid #deded8; border-top: 4px solid #ffdc28; padding: 16px 14px; background: #fff; }
  .ct-card span { display: block; font: 800 9px/1.2 Inter, "Noto Sans Lao", sans-serif; color: #676961; margin-bottom: 6px; }
  .ct-card strong { display: block; font: 800 12.5px/1.35 Inter, sans-serif; color: #171813; overflow-wrap: anywhere; }
  .ct-foot { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; background: #f5f5ef; border: 1px solid #deded8; border-top: 4px solid #e53224; }
  .ct-foot-l { display: flex; align-items: center; gap: 14px; }
  .ct-foot-l img { height: 42px; }
  .ct-foot-l strong { display: block; font: 800 12px/1.2 Inter, sans-serif; letter-spacing: 0.08em; }
  .ct-foot-l span { display: block; font: 500 10.5px/1.3 Inter, sans-serif; color: #55574f; }
  .ct-foot-r { font: 800 11px/1 Inter, sans-serif; letter-spacing: 0.08em; color: #e53224; }

  @media print {
    html, body { background: #ffffff !important; }
    .deck { display: block; padding: 0; gap: 0; }
    .slide { width: 13.333in; height: 7.5in; box-shadow: none; margin: 0; }
  }
</style>
</head>
<body>
  <div class="deck">${numberedSlides}</div>
</body>
</html>`;
  }

  // ── 3. BUILD FULL DETAILED PROPOSAL DOCUMENT HTML (A4 PORTRAIT — COMPLETE DOSSIER) ──
  function buildDocumentHTML(data, enabledSet) {
    const has = (k) => !enabledSet || enabledSet.has(k);
    const baseHref = window.location.href.replace(/[^/]*$/, '');
    const parts = [];

    // COVER PAGE + TABLE OF CONTENTS
    if (has('cover')) {
      const tocItems = CHAPTER_META.filter((c) => c.key !== 'cover' && has(c.key));
      parts.push(`
        <section class="doc-cover">
          <div class="doc-cover-top">
            <img src="${data.assets.navLogo}" alt="LIHF 2027" class="doc-nav-logo">
            <div class="doc-meta-r">OFFICIAL SPONSORSHIP &amp; FESTIVAL PROPOSAL<br>VIENTIANE CAPITAL, LAO PDR · EST. 2017</div>
          </div>
          <div class="doc-cover-hero">
            <div class="doc-cover-badge">09TH EDITION · OFFICIAL FULL DOSSIER</div>
            <h1>LAO INTERNATIONAL<br>HIP-HOP FESTIVAL <span>2027</span></h1>
            <p class="lao doc-cover-la">ເທສະການຮິບຮອບສາກົນລາວ 2027 • ຂໍ້ສະເໜີໂຄງການ ແລະ ແພັກເກດຜູ້ສະໜັບສະໜູນສະບັບສົມບູນ</p>
            <div class="doc-cover-facts">
              <div><small>FESTIVAL DATES</small><strong>23–24 January 2027</strong><span class="lao">23–24 ມັງກອນ 2027 (ເສົາ – ອາທິດ)</span></div>
              <div><small>OFFICIAL VENUE</small><strong>Khua Din Market · Zone D-E</strong><span class="lao">ຕະຫຼາດຂວາດິນ · 798 m² (70×11.4m) · 24 ບູທ</span></div>
              <div><small>ORGANIZER</small><strong>Fanglao Dance Studio</strong><span class="lao">ຟັງລາວ ແດນສ໌ ສະຕູດິໂອ (Est. 2013)</span></div>
            </div>
          </div>
          <div class="doc-cover-visual">
            <img src="${data.assets.heroPhoto}" alt="LIHF Atmosphere">
            <div class="doc-cover-emblem"><img src="${data.assets.emblem}" alt="Emblem"></div>
          </div>
          <div class="doc-kpi-row">
            <div><b>10,000+</b><span>Expected Attendees</span></div>
            <div><b>10M+</b><span>Media Impressions</span></div>
            <div><b>500+</b><span>Artists &amp; Competitors</span></div>
            <div><b>159M LAK</b><span>Total Prize Pool</span></div>
          </div>
          <div class="doc-toc">
            <h3>DOCUMENT CONTENTS • ສາລະບານເອກະສານ</h3>
            <div class="toc-grid">
              ${tocItems.map((c) => `<div><span>${esc(c.num)}</span><strong>${esc(c.label)}</strong></div>`).join('')}
            </div>
          </div>
          <div class="doc-cover-foot">
            <span>One Culture • One Movement • One Region</span>
            <span>contact@fanglaostudio.com · www.fanglaostudio.com</span>
          </div>
        </section>
      `);
    }

    // CHAPTER 01: ABOUT LIHF 2027
    if (has('about')) {
      parts.push(`
        <section class="doc-chapter">
          <div class="ch-head"><span>01</span><div><h2>ABOUT LIHF 2027</h2><p class="lao">ກ່ຽວກັບເທສະການ • 4 ແກນຫຼັກແຫ່ງວັດທະນະທຳຮິບຮອບລາວ</p></div></div>
          <p class="doc-lead">Founded in 2017 by Fanglao Dance Studio, the Lao International Hip-Hop Festival (LIHF) enters its 9th edition in January 2027 at Khua Din Market, Vientiane — uniting Breaking, Open Style, Duo Showcase, DJ Turntablism, Graffiti Art, Rap Cyphers, Headline Concerts, and Dance Workshops across 10+ ASEAN &amp; international nations.</p>
          <div class="doc-grid-2">
            ${data.aboutPillars.map((p) => `
              <article class="doc-card avoid-break">
                <div class="dc-head"><img src="${p.img}" alt="${esc(p.title)}"><div><span class="pill">${esc(p.num)} · ${esc(p.tag)}</span><h4>${esc(p.title)}</h4></div></div>
                <p>${esc(p.descEn)}</p>
                <p class="lao muted">${esc(p.descLao)}</p>
              </article>
            `).join('')}
          </div>
        </section>
      `);
    }

    // CHAPTER 02: REGIONAL BENCHMARKS, AUDIENCE & BRAND VALUE
    if (has('regional')) {
      parts.push(`
        <section class="doc-chapter">
          <div class="ch-head"><span>02</span><div><h2>REGIONAL BENCHMARKS, AUDIENCE &amp; BRAND VALUE</h2><p class="lao">ມາດຕະຖານອາຊຽນ, ຂະໜາດຕະຫຼາດໄວໜຸ່ມ, ໂຄງສ້າງຜູ້ຊົມ &amp; 4 ເສົາຄ້ຳຄຸນຄ່າສຳລັບແບຣນ</p></div></div>

          <h3 class="sub-h3">2.1 Festival Scale &amp; Audience KPIs</h3>
          <div class="doc-grid-3">
            ${data.scaleMetrics.map((m) => `
              <div class="doc-kpi-card avoid-break">
                <div class="dk-top"><span class="dk-num">${esc(m.num)}</span><span class="dk-idx">${esc(m.index)}</span></div>
                <strong>${esc(m.en)}</strong>
                <div class="lao dk-lao">${esc(m.lao)}</div>
                <p>${esc(m.detail)}</p>
              </div>
            `).join('')}
          </div>

          <h3 class="sub-h3">2.2 Target Audience Demographics</h3>
          <table class="doc-table">
            <thead><tr><th>Share</th><th>Segment</th><th>Profile &amp; Commercial Potential (Lao / EN)</th><th>Category</th></tr></thead>
            <tbody>
              ${data.audienceSegments.map((a) => `
                <tr>
                  <td><strong class="txt-red">${esc(a.stat)}</strong></td>
                  <td><strong>${esc(a.title)}</strong></td>
                  <td class="lao">${esc(a.desc)}</td>
                  <td><span class="pill">${esc(a.pill)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <h3 class="sub-h3">2.3 Why Brands Succeed — 4 Strategic Sponsor Pillars</h3>
          <div class="doc-grid-2">
            ${data.brandPillars.map((v) => `
              <div class="doc-card avoid-break">
                <div class="pill">${esc(v.idx)} ${esc(v.tag)}</div>
                <h4>${esc(v.title)}</h4>
                <p class="lao txt-red" style="font-weight:700;margin:2px 0 4px;">${esc(v.lao)}</p>
                <p>${esc(v.desc)}</p>
              </div>
            `).join('')}
          </div>
          <div class="doc-callout"><strong>Consumer Activation Journey:</strong> TRY ➔ CREATE ➔ SHARE ➔ REMEMBER — Inviting active consumer participation rather than passive logo exposure.</div>

          <h3 class="sub-h3">2.4 Regional ASEAN Benchmarks</h3>
          <table class="doc-table">
            <thead><tr><th>Market</th><th>Festival</th><th>Benchmark Scale</th><th>Positioning &amp; Context</th></tr></thead>
            <tbody>
              ${data.benchmarks.map((b) => `
                <tr class="${b.featured ? 'tr-highlight' : ''}">
                  <td><strong>${esc(b.badge)}</strong></td>
                  <td><strong>${esc(b.title)}</strong></td>
                  <td>${esc(b.stat)}</td>
                  <td><div class="lao"><strong>${esc(b.laoHead)}</strong> — ${esc(b.laoDesc)}</div><div class="muted" style="margin-top:2px;">${esc(b.enSub)}</div></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>
      `);
    }

    // CHAPTER 03: COMPLETE 8 ACTIVITIES & COMPETITIONS DOSSIER
    if (has('activities')) {
      parts.push(`
        <section class="doc-chapter page-break">
          <div class="ch-head"><span>03</span><div><h2>8 MAIN ACTIVITIES &amp; CHAMPIONSHIP DOSSIER</h2><p class="lao">ລາຍລະອຽດຄົບທັງ 8 ກິດຈະກຳຫຼັກ: ກະຕິກາ, ການຕັດສິນ, ຕາຕະລາງ, ລາງວັນ 159M LAK &amp; ໄອເດຍສະປອນເຊີ</p></div></div>

          <table class="doc-table" style="margin-bottom:14px;">
            <thead><tr><th>#</th><th>Activity / Championship</th><th>Prize Pool / Scale</th><th>Participants</th><th>Venue Zone</th></tr></thead>
            <tbody>
              ${data.activities.map((a) => `
                <tr>
                  <td><strong>${esc(a.num)}</strong></td>
                  <td><strong>${esc(a.title)}</strong></td>
                  <td class="txt-red"><strong>${esc(a.prize)}</strong></td>
                  <td>${esc(a.statComp)}</td>
                  <td>${esc(a.statVenue)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          ${data.activities.map((a) => `
            <article class="act-dossier avoid-break">
              <div class="ad-head">
                <img src="${a.imgAbs}" alt="${esc(a.title)}">
                <div class="ad-title">
                  <div class="ad-badges"><span class="pill">${esc(a.badge)}</span><span class="pill pill-red">${esc(a.prize)}</span></div>
                  <h4>${esc(a.num)}. ${esc(a.title)}</h4>
                  <div class="ad-tag">${esc(a.tagline)}</div>
                  <div class="ad-stats">
                    <span><b>Participants:</b> ${esc(a.statComp)}</span>
                    <span><b>Stage:</b> ${esc(a.statVenue)}</span>
                    <span><b>Audience:</b> ${esc(a.statAud)}</span>
                    <span><b>Media:</b> ${esc(a.statMedia)}</span>
                  </div>
                </div>
              </div>
              <p class="ad-ov">${esc(a.overviewP1)}</p>
              <div class="ad-cols">
                <div>
                  <h5>Competition Format &amp; Rules</h5>
                  <ul>${(a.rulesFlow || []).map((r) => `<li><strong>${esc(r.num)}. ${esc(r.title)}:</strong> ${esc(r.desc)}</li>`).join('')}</ul>
                  <h5>Judging Criteria</h5>
                  <p style="margin:0 0 4px;">${esc(a.judgingText)}</p>
                  <div class="ad-chips">${(a.criteria || []).map((c) => `<span>${esc(c)}</span>`).join('')}</div>
                </div>
                <div>
                  <h5>Schedule &amp; Prize Breakdown</h5>
                  <ul>${(a.timeline || []).map((t) => `<li><strong>${esc(t.day)}:</strong> ${esc(t.event)}</li>`).join('')}</ul>
                  <ul>${(a.prizes || []).map((p) => `<li><strong>${esc(p.place)} — ${esc(p.amt)}</strong> (${esc(p.note)})</li>`).join('')}</ul>
                  <h5>Sponsor Integration Opportunities</h5>
                  <ul>${(a.sponsorIdeas || []).map((s) => `<li><strong>${esc(s.title)}:</strong> ${esc(s.desc)}</li>`).join('')}</ul>
                </div>
              </div>
            </article>
          `).join('')}
        </section>
      `);
    }

    // CHAPTER 04: INTERNATIONAL GUESTS (16) & LAO ARTISTS (5)
    if (has('guests')) {
      parts.push(`
        <section class="doc-chapter page-break">
          <div class="ch-head"><span>04</span><div><h2>INTERNATIONAL GUESTS (16) &amp; LAO HIP-HOP ARTISTS (5)</h2><p class="lao">ລາຍຊື່ ແລະ ປະຫວັດກຳມະການສາກົນ 16 ທ່ານ (8 ປະເທດ) ແລະ 5 ສິລະປິນຮິບຮອບແຖວໜ້າຂອງລາວ</p></div></div>

          <h3 class="sub-h3">4.1 Invited International Judges &amp; Artists (16 Guests)</h3>
          <div class="doc-grid-2">
            ${data.guests.map((g) => `
              <article class="guest-doc-card avoid-break">
                <img src="${g.imgAbs}" alt="${esc(g.name)}">
                <div>
                  <div class="gd-top"><span class="pill">${esc(g.cat_tag)}</span><span>${esc(g.flag)} ${esc(g.country)}</span></div>
                  <h4>${esc(g.name)} <small>· ${esc(g.cat_label)}</small></h4>
                  <p>${esc(g.desc_en)}</p>
                  <p class="lao muted">${esc(g.desc_lao)}</p>
                </div>
              </article>
            `).join('')}
          </div>

          <h3 class="sub-h3">4.2 5 Top Lao Hip-Hop Artists &amp; Headline Crews</h3>
          <div class="doc-stack">
            ${data.laoArtists.map((a, i) => `
              <article class="artist-doc-card avoid-break">
                <img src="${a.imgAbs}" alt="${esc(a.name)}">
                <div>
                  <div class="gd-top"><span class="pill pill-red">0${i + 1} · ${esc(a.genre)}</span><span>🇱🇦 LAOS</span></div>
                  <h4>${esc(a.name)}</h4>
                  <p class="lao"><strong>Style:</strong> ${esc(a.style)} · ${esc(a.lyrics)}</p>
                  <p><strong>Members / Crew:</strong> ${esc(a.members)}</p>
                  <p class="lao"><strong>Top Hits:</strong> ${(a.hits || []).map((h) => `“${esc(h.title)}” (${esc(h.artist)})`).join(' • ')}</p>
                </div>
              </article>
            `).join('')}
          </div>
        </section>
      `);
    }

    // CHAPTER 05: MARKETING PLAN, ACTIVATIONS & BRAND SYSTEM
    if (has('marketing')) {
      parts.push(`
        <section class="doc-chapter page-break">
          <div class="ch-head"><span>05</span><div><h2>360° MARKETING PLAN &amp; BRAND SYSTEM</h2><p class="lao">ແຜນການຕະຫຼາດ 4 ໄລຍະ, 4 ກິດຈະກຳໂຄສະນາຫຼັກ &amp; ລະບົບອັດຕະລັກແບຣນ (ເປົ້າໝາຍ 10M+ Impressions)</p></div></div>

          <h3 class="sub-h3">5.1 4-Phase Campaign Roadmap</h3>
          <div class="doc-grid-2">
            ${data.marketingPhases.map((p) => `
              <article class="doc-card avoid-break ${p.highlight ? 'card-red-top' : ''}">
                <div class="gd-top"><span class="pill">${esc(p.tag)}</span><span>${esc(p.date)}</span></div>
                <h4>${esc(p.titleEn)}</h4>
                <div class="lao txt-red" style="font-weight:700;margin-bottom:4px;">${esc(p.titleLa)}</div>
                <p class="lao">${esc(p.desc)}</p>
                <ul class="doc-ul lao">${p.actions.map((act) => `<li>${esc(act)}</li>`).join('')}</ul>
                <div class="kpi-pill">${esc(p.kpi)}</div>
              </article>
            `).join('')}
          </div>

          <h3 class="sub-h3">5.2 Key Brand Activations (4 Flagship Formats)</h3>
          <div class="doc-grid-2">
            ${data.activations.map((a) => `
              <article class="doc-card avoid-break">
                <div class="dc-head"><img src="${a.img}" alt="${esc(a.title)}"><div><span class="pill">${esc(a.tag)}</span><h4>${esc(a.title)}</h4></div></div>
                <p class="lao">${esc(a.lao)}</p>
                <p class="lao txt-red" style="font-weight:700;">${esc(a.stat)}</p>
              </article>
            `).join('')}
          </div>

          <h3 class="sub-h3">5.3 Official Master Key Visual &amp; 4-Core Color System</h3>
          <div class="doc-kv-row avoid-break">
            <img src="${data.assets.masterKv}" alt="Master KV" class="doc-kv-poster">
            <div>
              <div class="doc-kv-thumbs">
                <figure><img src="${data.assets.officialLogo}" alt="Logo"><figcaption>360° Crest Logo (2775×3198)</figcaption></figure>
                <figure><img src="${data.assets.pattern}" alt="Pattern"><figcaption>Urban Pattern (4030×2268)</figcaption></figure>
                <figure><img src="${data.assets.mascotMc}" alt="Mascot"><figcaption>4 Elements 3D Mascot</figcaption></figure>
              </div>
              <table class="doc-table" style="margin-top:8px;">
                <thead><tr><th>Color</th><th>Hex</th><th>Brand Meaning (Lao / EN)</th></tr></thead>
                <tbody>
                  ${data.brandColors.map((c) => `
                    <tr>
                      <td><span class="swatch-inline" style="background:${esc(c.hex)}"></span><strong>${esc(c.name)}</strong></td>
                      <td><code>${esc(c.hex)}</code></td>
                      <td><span class="lao">${esc(c.lao)}</span> — ${esc(c.en)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      `);
    }

    // CHAPTER 06: EVENT FLOORPLAN & ARCHITECTURAL BLUEPRINT
    if (has('floorplan')) {
      parts.push(`
        <section class="doc-chapter page-break">
          <div class="ch-head"><span>06</span><div><h2>EVENT FLOORPLAN &amp; KHUA DIN MARKET ZONE D-E</h2><p class="lao">ແຜນຜັງພື້ນທີ່ຈັດງານ ຕະຫຼາດຂວາດິນ ໂຊນ D-E (798 m² · 70×11.4m), 24 ບູທ (B01–B24) &amp; 3D Night Street Block Party</p></div></div>

          <div class="doc-bp-hero avoid-break">
            <img src="${data.assets.fpBlueprint}" alt="Official Khua Din Zone D-E 2D Architectural &amp; Booth Map">
            <div class="doc-bp-renders">
              <img src="${data.assets.fpAerial}" alt="Aerial 3D Render">
              <img src="${data.assets.fpStage}" alt="Main Stage &amp; Battle Arena Render">
              <img src="${data.assets.fpSeating}" alt="24-Booth Street Corridor Render">
            </div>
          </div>

          <h3 class="sub-h3">6.1 Khua Din Zone D-E Spatial Zones &amp; Booth Allocation (B01–B24)</h3>
          <div class="doc-stack">
            ${data.venueZones.map((z) => `
              <article class="doc-card avoid-break">
                <div class="gd-top"><span class="pill">ZONE ${esc(z.num)}</span><span>${esc(z.chips.join(' • '))}</span></div>
                <h4>${esc(z.titleEn)}</h4>
                <div class="lao txt-red" style="font-weight:700;margin-bottom:3px;">${esc(z.titleLao)}</div>
                <p>${esc(z.descEn)}</p>
                <p class="lao muted">${esc(z.descLao)}</p>
              </article>
            `).join('')}
          </div>

          <h3 class="sub-h3">6.2 Zone D-E Architectural Points &amp; 24-Booth Zoning Directory</h3>
          <table class="doc-table">
            <thead><tr><th>#</th><th>Point / Zone</th><th>Location</th><th>Lao Description &amp; Technical Specs</th></tr></thead>
            <tbody>
              ${data.blueprintPoints.map((pt) => `
                <tr>
                  <td><strong>${esc(pt.number)}</strong></td>
                  <td><strong>${esc(pt.title)}</strong></td>
                  <td>${esc(pt.coord)}</td>
                  <td><div class="lao">${esc(pt.lao)}</div><div class="muted">${esc((pt.specs || []).join(' • '))}</div></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>
      `);
    }

    // CHAPTER 07: SPONSORSHIP PACKAGES & COMPLETE BENEFITS MATRIX
    if (has('packages')) {
      parts.push(`
        <section class="doc-chapter page-break">
          <div class="ch-head"><span>07</span><div><h2>SPONSORSHIP PACKAGES &amp; BENEFITS MATRIX</h2><p class="lao">ແພັກເກດຜູ້ສະໜັບສະໜູນ 5 ລະດັບ (20M – 500M LAK) &amp; ຕາຕະລາງປຽບທຽບສິດທິປະໂຫຍດຄົບທຸກລາຍການ</p></div></div>

          <h3 class="sub-h3">7.1 Detailed Tier Entitlements (All Perks Expanded)</h3>
          <div class="doc-stack">
            ${data.packages.map((p) => `
              <article class="doc-card avoid-break ${p.isTitle ? 'card-red-top' : ''}">
                <div class="pkg-doc-head">
                  <div>
                    <span class="pill ${p.isTitle ? 'pill-red' : ''}">${esc(p.badge)}</span>
                    <h4>${esc(p.name)} <span class="lao muted" style="font-weight:600;font-size:11px;">(${esc(p.nameLao)})</span></h4>
                    <div class="muted">${esc(p.roleEn)} · <span class="lao">${esc(p.roleLao)}</span></div>
                  </div>
                  <div class="pkg-doc-price"><strong>${esc(p.price)}</strong> <small>${esc(p.curr)}</small></div>
                </div>
                <ul class="doc-ul doc-ul-2col">
                  ${p.perks.map((pk) => `<li><strong>${esc(pk.en)}</strong>${pk.lao ? `<br><span class="lao muted">${esc(pk.lao)}</span>` : ''}</li>`).join('')}
                </ul>
              </article>
            `).join('')}
          </div>

          <h3 class="sub-h3">7.2 Cross-Tier Entitlements Comparison Matrix</h3>
          <table class="doc-table mx-doc-table">
            <thead>
              <tr>
                <th>Entitlements / Deliverables</th>
                <th class="th-hi">Title (500M)</th>
                <th>Platinum (250M)</th>
                <th>Gold (100M)</th>
                <th>Silver (50M)</th>
                <th>In-Kind (20M+)</th>
              </tr>
            </thead>
            <tbody>
              ${data.matrixRows.map((row) => `
                <tr>${row.map((cell, i) => `<td class="${i === 0 ? 'td-feat' : i === 1 ? 'td-hi' : ''}">${esc(cell)}</td>`).join('')}</tr>
              `).join('')}
            </tbody>
          </table>
          <div class="doc-callout">All tiers include a post-event media validation report, high-resolution branded photo pack, and priority renewal rights for the next LIHF edition.</div>
        </section>
      `);
    }

    // CHAPTER 08: EXECUTIVE OVERVIEW
    if (has('overview')) {
      parts.push(`
        <section class="doc-chapter avoid-break">
          <div class="ch-head"><span>08</span><div><h2>360° EXECUTIVE OVERVIEW</h2><p class="lao">ສະຫຼຸບພາບລວມເທສະການ LIHF 2027 ໃນມຸມມອງຜູ້ບໍລິຫານ</p></div></div>
          <div class="doc-grid-4">
            <div class="doc-kpi-card"><span class="dk-num">2 Days</span><strong>Festival Duration</strong><p>23–24 January 2027 (Sat–Sun)</p></div>
            <div class="doc-kpi-card"><span class="dk-num">10,000+</span><strong>On-Ground Fans</strong><p>78% Gen-Z &amp; Young Urbanites (16–28)</p></div>
            <div class="doc-kpi-card"><span class="dk-num">10M+</span><strong>Media Reach</strong><p>4K Livestreams, TikTok, Reels &amp; PR</p></div>
            <div class="doc-kpi-card"><span class="dk-num">159M LAK</span><strong>Prize Purse</strong><p>8 Olympic &amp; Street Culture Pillars</p></div>
          </div>
          <div class="doc-callout" style="margin-top:8px;"><strong>Competing &amp; Visiting Network (10+ Nations):</strong> Laos, Thailand, Vietnam, Cambodia, Singapore, Malaysia, Japan, South Korea, Philippines, China, Canada &amp; USA — endorsed by cultural institutes and driving regional youth creative tourism into Vientiane.</div>
        </section>
      `);
    }

    // CHAPTER 09 & 10: ORGANIZER & CONTACT
    if (has('organizer') || has('contact')) {
      parts.push(`
        <section class="doc-chapter page-break">
          ${has('organizer') ? `
            <div class="ch-head"><span>09</span><div><h2>OFFICIAL ORGANIZER — FANGLAO DANCE STUDIO</h2><p class="lao">ຜູ້ຈັດງານຫຼັກ ຟັງລາວ ແດນສ໌ ສະຕູດິໂອ • 11+ ປີ ແຫ່ງປະຫວັດສາດ</p></div></div>
            <div class="doc-org-head avoid-break">
              <img src="${data.organizer.logo}" alt="Fanglao Logo" class="doc-org-logo">
              <div>
                <p>${esc(data.organizer.descEn)}</p>
                <p class="lao muted">${esc(data.organizer.descLao)}</p>
              </div>
            </div>
            <div class="doc-grid-4" style="margin:10px 0;">
              ${data.organizer.stats.map((s) => `
                <div class="doc-kpi-card"><span class="dk-num">${esc(s.val)}</span><strong>${esc(s.lbl)}</strong><p class="lao">${esc(s.lao)}</p></div>
              `).join('')}
            </div>
            <div class="doc-grid-3">
              ${data.organizer.creds.map((c) => `
                <div class="doc-card avoid-break">
                  <h4>${esc(c.icon)} ${esc(c.title)}</h4>
                  <div class="lao txt-red" style="font-weight:700;font-size:10px;margin:2px 0 4px;">${esc(c.lao)}</div>
                  <p>${esc(c.desc)}</p>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${has('contact') ? `
            <div class="ch-head" style="margin-top:20px;"><span>10</span><div><h2>PARTNERSHIP CONTACT &amp; NEXT STEPS</h2><p class="lao">ຕິດຕໍ່ຮ່ວມງານ &amp; ສະໜັບສະໜູນ • ຮ່ວມສ້າງເທສະການຮິບຮອບທີ່ໃຫຍ່ທີ່ສຸດໃນລາວ</p></div></div>
            <table class="doc-table">
              <thead><tr><th>Channel</th><th>Official Contact Details</th></tr></thead>
              <tbody>
                ${data.contacts.map((c) => `<tr><td class="lao"><strong>${esc(c.label)}</strong></td><td><strong>${esc(c.value)}</strong></td></tr>`).join('')}
              </tbody>
            </table>
            <div class="doc-final-signoff">
              <img src="${data.assets.footerBadge}" alt="LIHF 2027">
              <div>
                <strong>LAO INTERNATIONAL HIP-HOP FESTIVAL 2027</strong>
                <div class="lao">ເທສະການຮິບຮອບສາກົນລາວ 2027 • ຈັດຕັ້ງໂດຍ Fanglao Dance Studio • ຕະຫຼາດຂວາດິນ, ນະຄອນຫຼວງວຽງຈັນ, ສປປ ລາວ</div>
                <small>One Culture • One Movement • One Region</small>
              </div>
            </div>
          ` : ''}
        </section>
      `);
    }

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<base href="${esc(baseHref)}">
<title>LIHF_2027_Full_Proposal_Document</title>
<link href="${FONT_LINK}" rel="stylesheet">
<style>
  @page { size: A4 portrait; margin: 13mm 14mm 15mm 14mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body { margin: 0; padding: 0; background: #2b2c27; font-family: Inter, "Noto Sans Lao", sans-serif; color: #171813; font-size: 10px; line-height: 1.48; }
  .doc-wrap { max-width: 210mm; margin: 20px auto; background: #ffffff; padding: 14mm 15mm; box-shadow: 0 12px 36px rgba(0,0,0,0.35); }
  .lao { font-family: "Noto Sans Lao", Inter, sans-serif; }
  .muted { color: #55574f; }
  .txt-red { color: #d6281c; }
  .avoid-break { break-inside: avoid; page-break-inside: avoid; }
  .page-break { break-before: page; page-break-before: always; padding-top: 2px; }

  /* Cover */
  .doc-cover { min-height: 266mm; display: flex; flex-direction: column; justify-content: space-between; break-after: page; page-break-after: always; }
  .doc-cover-top { display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; border-bottom: 3px solid #171813; }
  .doc-nav-logo { height: 38px; width: auto; }
  .doc-meta-r { text-align: right; font: 800 8.5px/1.4 Inter, sans-serif; letter-spacing: 0.08em; color: #55574f; }
  .doc-cover-hero { margin-top: 16px; }
  .doc-cover-badge { display: inline-block; background: #ffdc28; color: #171813; padding: 5px 10px; font: 800 9px/1 Inter, sans-serif; letter-spacing: 0.08em; margin-bottom: 10px; }
  .doc-cover-hero h1 { margin: 0; font: 800 40px/0.98 Rajdhani, Inter, sans-serif; letter-spacing: -0.02em; }
  .doc-cover-hero h1 span { color: #e53224; }
  .doc-cover-la { margin: 6px 0 14px; font-size: 12.5px; font-weight: 700; color: #36372f; }
  .doc-cover-facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .doc-cover-facts > div { border: 1px solid #deded8; border-top: 3px solid #171813; padding: 9px 11px; background: #fafaf7; }
  .doc-cover-facts small { display: block; font: 800 8px/1 Inter, sans-serif; letter-spacing: 0.06em; color: #676961; }
  .doc-cover-facts strong { display: block; font: 800 13px/1.25 Inter, sans-serif; margin: 3px 0 2px; }
  .doc-cover-facts span { font-size: 9.5px; color: #55574f; }
  .doc-cover-visual { position: relative; height: 220px; margin: 14px 0; border: 1px solid #171813; overflow: hidden; }
  .doc-cover-visual > img { width: 100%; height: 100%; object-fit: cover; }
  .doc-cover-emblem { position: absolute; right: 16px; bottom: 14px; width: 92px; height: 92px; border-radius: 50%; overflow: hidden; border: 3px solid #ffdc28; background: #171813; }
  .doc-cover-emblem img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .doc-kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; background: #171813; border: 1px solid #171813; }
  .doc-kpi-row > div { background: #ffdc28; padding: 10px 12px; }
  .doc-kpi-row b { display: block; font: 900 21px/1 Inter, sans-serif; }
  .doc-kpi-row span { font: 800 8px/1.2 Inter, sans-serif; text-transform: uppercase; letter-spacing: 0.04em; }
  .doc-toc { margin: 16px 0; padding: 12px 14px; background: #f7f7f2; border: 1px solid #deded8; border-left: 4px solid #e53224; }
  .doc-toc h3 { margin: 0 0 8px; font: 800 10px/1 Inter, "Noto Sans Lao", sans-serif; letter-spacing: 0.07em; color: #171813; }
  .toc-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px 16px; }
  .toc-grid > div { display: flex; align-items: center; gap: 8px; font-size: 10px; }
  .toc-grid span { background: #171813; color: #ffdc28; padding: 2px 5px; font: 800 8.5px/1 Inter, sans-serif; }
  .doc-cover-foot { display: flex; justify-content: space-between; padding-top: 8px; border-top: 2px solid #e53224; font: 800 8.5px/1 Inter, sans-serif; letter-spacing: 0.05em; color: #55574f; }

  /* Chapter Headers */
  .doc-chapter { margin-bottom: 18px; }
  .ch-head { display: flex; align-items: center; gap: 10px; padding-bottom: 7px; margin-bottom: 10px; border-bottom: 2px solid #171813; position: relative; }
  .ch-head::after { content: ''; position: absolute; left: 0; bottom: -2px; width: 64px; height: 2px; background: #e53224; }
  .ch-head > span { width: 32px; height: 32px; background: #ffdc28; color: #171813; display: grid; place-items: center; font: 800 15px/1 Rajdhani, Inter, sans-serif; flex-shrink: 0; }
  .ch-head h2 { margin: 0; font: 800 17px/1.08 Rajdhani, Inter, sans-serif; letter-spacing: 0.01em; text-transform: uppercase; }
  .ch-head p { margin: 2px 0 0; font-size: 9.5px; color: #55574f; }
  .sub-h3 { margin: 13px 0 7px; font: 800 11.5px/1.2 Inter, sans-serif; text-transform: uppercase; color: #171813; border-left: 3px solid #e53224; padding-left: 8px; }
  .doc-lead { margin: 0 0 10px; font-size: 10.5px; color: #2f3028; }

  /* Grids & Cards */
  .doc-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
  .doc-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .doc-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .doc-stack { display: flex; flex-direction: column; gap: 8px; }
  .doc-card { border: 1px solid #deded8; border-top: 3px solid #ffdc28; padding: 9px 11px; background: #fff; }
  .doc-card.card-red-top { border-top-color: #e53224; background: #fffdf6; }
  .doc-card h4 { margin: 3px 0 4px; font: 800 12px/1.2 Inter, sans-serif; }
  .doc-card p { margin: 0 0 4px; font-size: 9.5px; }
  .dc-head { display: flex; gap: 9px; align-items: center; margin-bottom: 6px; }
  .dc-head img { width: 58px; height: 46px; object-fit: cover; border: 1px solid #deded8; flex-shrink: 0; }
  .pill { display: inline-block; background: #ffdc28; color: #171813; padding: 2px 6px; font: 800 8px/1.1 Inter, sans-serif; text-transform: uppercase; }
  .pill-red { background: #e53224; color: #fff; }
  .kpi-pill { margin-top: 6px; padding: 4px 8px; background: #171813; color: #ffdc28; font: 700 8.8px/1.2 Inter, sans-serif; }
  .doc-callout { margin-top: 9px; padding: 8px 11px; background: #fff9d6; border: 1px solid #e6d784; border-left: 4px solid #171813; font-size: 9.5px; }
  .doc-ul { margin: 4px 0 0; padding-left: 15px; font-size: 9.2px; }
  .doc-ul li { margin-bottom: 3px; }
  .doc-ul-2col { columns: 2; column-gap: 16px; }
  .doc-ul-2col li { break-inside: avoid; }

  /* KPI Cards */
  .doc-kpi-card { border: 1px solid #deded8; border-top: 3px solid #ffdc28; padding: 8px 10px; background: #fff; }
  .dk-top { display: flex; justify-content: space-between; align-items: baseline; }
  .dk-num { font: 800 18px/1 Rajdhani, Inter, sans-serif; color: #e53224; }
  .dk-idx { font: 800 8px/1 Inter, sans-serif; color: #8a8c84; }
  .doc-kpi-card strong { display: block; font: 800 10.5px/1.2 Inter, sans-serif; margin-top: 3px; }
  .dk-lao { font-size: 9.2px; font-weight: 600; margin-top: 2px; }
  .doc-kpi-card p { margin: 2px 0 0; font-size: 8.8px; color: #55574f; }

  /* Tables */
  .doc-table { width: 100%; border-collapse: collapse; font-size: 9px; }
  .doc-table thead { display: table-header-group; }
  .doc-table tr { break-inside: avoid; page-break-inside: avoid; }
  .doc-table th, .doc-table td { border: 1px solid #d8d8d0; padding: 5.5px 7px; text-align: left; vertical-align: top; }
  .doc-table thead th { background: #171813; color: #fff; font: 800 8.8px/1.2 Inter, sans-serif; }
  .doc-table thead th.th-hi { background: #e53224; }
  .doc-table tbody tr:nth-child(even) { background: #f8f8f4; }
  .doc-table tr.tr-highlight { background: #fff9db !important; }
  .doc-table td.td-feat { font-weight: 800; background: #f3f3ec; }
  .doc-table td.td-hi { font-weight: 700; background: #fff9db; }
  .mx-doc-table { font-size: 8.4px; }

  /* Activity Dossiers */
  .act-dossier { border: 1px solid #d4d4cc; border-top: 4px solid #171813; padding: 10px 12px; margin-bottom: 10px; background: #fff; }
  .ad-head { display: flex; gap: 11px; margin-bottom: 7px; }
  .ad-head img { width: 115px; height: 78px; object-fit: cover; border: 1px solid #deded8; flex-shrink: 0; }
  .ad-badges { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 3px; }
  .ad-title h4 { margin: 0; font: 800 13.5px/1.15 Inter, sans-serif; }
  .ad-tag { font: 600 9.5px/1.3 Inter, sans-serif; color: #55574f; margin: 2px 0 4px; }
  .ad-stats { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 8.6px; color: #36372f; }
  .ad-ov { margin: 0 0 7px; font-size: 9.2px; color: #2f3028; }
  .ad-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding-top: 6px; border-top: 1px solid #ecece5; }
  .ad-cols h5 { margin: 0 0 4px; font: 800 9px/1.2 Inter, sans-serif; text-transform: uppercase; color: #e53224; }
  .ad-cols ul { margin: 0 0 6px; padding-left: 14px; font-size: 8.8px; }
  .ad-cols li { margin-bottom: 2.5px; }
  .ad-chips { display: flex; flex-wrap: wrap; gap: 4px; }
  .ad-chips span { background: #f3f3ec; border: 1px solid #deded8; padding: 2px 5px; font: 700 8px/1.2 Inter, sans-serif; }

  /* Guests & Artists */
  .guest-doc-card { display: flex; gap: 9px; border: 1px solid #deded8; border-top: 3px solid #ffdc28; padding: 8px; background: #fff; }
  .guest-doc-card img { width: 64px; height: 78px; object-fit: cover; object-position: center top; flex-shrink: 0; }
  .guest-doc-card h4 { margin: 3px 0; font: 800 11px/1.2 Inter, sans-serif; }
  .guest-doc-card h4 small { font-weight: 600; color: #55574f; font-size: 9px; }
  .guest-doc-card p { margin: 0 0 3px; font-size: 8.7px; line-height: 1.38; }
  .gd-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; font: 700 8.5px/1 Inter, sans-serif; color: #55574f; }
  .artist-doc-card { display: flex; gap: 11px; border: 1px solid #deded8; border-left: 4px solid #e53224; padding: 8px 10px; background: #fff; }
  .artist-doc-card img { width: 78px; height: 78px; object-fit: cover; object-position: center top; flex-shrink: 0; }
  .artist-doc-card h4 { margin: 3px 0; font: 800 12.5px/1.2 Inter, sans-serif; }
  .artist-doc-card p { margin: 0 0 3px; font-size: 9px; }

  /* Master KV & Blueprint */
  .doc-kv-row { display: grid; grid-template-columns: 160px 1fr; gap: 12px; align-items: start; }
  .doc-kv-poster { width: 100%; border: 1px solid #deded8; }
  .doc-kv-thumbs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .doc-kv-thumbs figure { margin: 0; border: 1px solid #deded8; padding: 6px; text-align: center; background: #fafaf7; }
  .doc-kv-thumbs img { height: 74px; max-width: 100%; object-fit: contain; }
  .doc-kv-thumbs figcaption { font: 700 8px/1.2 Inter, sans-serif; margin-top: 4px; color: #55574f; }
  .swatch-inline { display: inline-block; width: 10px; height: 10px; border: 1px solid #17181340; margin-right: 5px; vertical-align: middle; }

  .doc-bp-hero { display: grid; grid-template-columns: 1.35fr 0.65fr; gap: 8px; margin-bottom: 10px; }
  .doc-bp-hero > img { width: 100%; height: 220px; object-fit: contain; background: #f5f5ef; border: 1px solid #deded8; }
  .doc-bp-renders { display: grid; grid-template-rows: repeat(3, 1fr); gap: 5px; }
  .doc-bp-renders img { width: 100%; height: 70px; object-fit: cover; border: 1px solid #deded8; }

  /* Package Header */
  .pkg-doc-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; padding-bottom: 6px; margin-bottom: 6px; border-bottom: 1px solid #ecece5; }
  .pkg-doc-price { background: #171813; color: #ffdc28; padding: 6px 10px; white-space: nowrap; }
  .pkg-doc-price strong { font: 800 18px/1 Rajdhani, Inter, sans-serif; }
  .pkg-doc-price small { font: 700 8.5px/1 Inter, sans-serif; }

  /* Organizer & Signoff */
  .doc-org-head { display: flex; gap: 14px; align-items: center; padding: 10px 12px; background: #fafaf7; border: 1px solid #deded8; }
  .doc-org-logo { width: 96px; filter: brightness(0); flex-shrink: 0; }
  .doc-org-head p { margin: 0 0 4px; font-size: 9.5px; }
  .doc-final-signoff { margin-top: 16px; display: flex; align-items: center; gap: 14px; padding: 12px 14px; background: #171813; color: #fff; border-top: 4px solid #ffdc28; }
  .doc-final-signoff img { height: 46px; filter: invert(1); }
  .doc-final-signoff strong { display: block; font: 800 12px/1.2 Inter, sans-serif; letter-spacing: 0.08em; color: #ffdc28; }
  .doc-final-signoff .lao { font-size: 9.5px; color: #e4e4dc; margin: 2px 0; }
  .doc-final-signoff small { font: 700 8.5px/1 Inter, sans-serif; letter-spacing: 0.08em; color: #e53224; text-transform: uppercase; }

  @media print {
    html, body { background: #ffffff !important; }
    .doc-wrap { max-width: none; margin: 0; padding: 0; box-shadow: none; }
  }
</style>
</head>
<body>
  <main class="doc-wrap">${parts.join('\n')}</main>
</body>
</html>`;
  }

  // ── 4. MODAL + LIVE PREVIEW CONTROLLER ──
  let modalEl = null;
  let previewEl = null;
  let currentMode = 'presentation';
  let currentHtml = '';

  function ensureUI() {
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'lihf-pdf-modal';
      modalEl.setAttribute('role', 'dialog');
      modalEl.setAttribute('aria-modal', 'true');
      modalEl.setAttribute('aria-label', 'Export LIHF 2027 Proposal as PDF');
      modalEl.innerHTML = `
        <div class="pdf-modal-card">
          <div class="pdf-modal-head">
            <div>
              <div class="pdf-modal-kicker">LIHF 2027 · DUAL-MODE PDF EXPORT</div>
              <h3>EXPORT PROPOSAL TO PDF</h3>
              <p>ເລືອກຮູບແບບການ Export PDF: ສະໄລ້ພຣີເຊັນຕົງກັບໜ້າເວັບ (16:9) ຫຼື ເອກະສານລາຍລະອຽດຄົບ (A4)</p>
            </div>
            <button type="button" class="pdf-modal-close" id="pdf-modal-close" aria-label="Close">&times;</button>
          </div>
          <div class="pdf-modal-body">
            <div class="pdf-modes-grid">
              <div class="pdf-mode-box">
                <span class="pdf-mode-badge">16:9 WIDESCREEN SLIDES</span>
                <h4>📊 Presentation Deck PDF</h4>
                <p class="pdf-mode-lao">ໄຟລ໌ພຣີເຊັນທີ່ຕົງກັບໜ້າເວັບ (17 ສະໄລ້ ຄົບທຸກໜ້າ &amp; ທຸກແທັບ)</p>
                <p class="pdf-mode-desc">Exports every page and tab as crisp 16:9 widescreen presentation slides matching the exact LIHF visual design, colors, ribbons, and photography.</p>
                <ul class="pdf-mode-features">
                  <li>ຄົບທຸກໜ້າ &amp; ທຸກແທັບຍ່ອຍ (17 ສະໄລ້ 16:9)</li>
                  <li>ສີສັນ, ຮູບພາບ &amp; ໂຄງສ້າງຕົງກັບໜ້າເວັບ 100%</li>
                  <li>ພິມ ຫຼື Save as PDF ໄດ້ຄົມຊັດ (Vector Fonts ລາວ/EN)</li>
                </ul>
                <div class="pdf-mode-actions">
                  <button type="button" class="pdf-btn-primary" data-pdf-action="preview" data-pdf-mode="presentation">Preview &amp; Export PDF ↗</button>
                  <button type="button" class="pdf-btn-secondary" data-pdf-action="print" data-pdf-mode="presentation">Print ↓</button>
                </div>
              </div>

              <div class="pdf-mode-box is-doc">
                <span class="pdf-mode-badge">A4 PORTRAIT COMPLETE DOSSIER</span>
                <h4>📄 Full Detailed Document PDF</h4>
                <p class="pdf-mode-lao">ເອກະສານຂໍ້ສະເໜີໂຄງການລາຍລະອຽດຄົບ (A4 ພ້ອມສາລະບານ &amp; ຕາຕະລາງ)</p>
                <p class="pdf-mode-desc">Formal executive proposal document containing ALL detailed content, including hidden rules, judging criteria, prize breakdowns, full 16 guest bios, 5 Lao artist hits, 10 blueprint specs, and complete benefits matrix.</p>
                <ul class="pdf-mode-features">
                  <li>ກະຕິກາ, ການຕັດສິນ, ລາງວັນ &amp; ໄອເດຍສະປອນເຊີຄົບ 8 ກິດຈະກຳ</li>
                  <li>ປະຫວັດກຳມະການສາກົນ 16 ທ່ານ + ສິລະປິນລາວ 5 ກຸ່ມ + ເພງດັງ</li>
                  <li>ແຜນການຕະຫຼາດ 4 ໄລຍະ, Blueprint 10 ຈຸດ &amp; ຕາຕະລາງ 5 ແພັກເກດ</li>
                </ul>
                <div class="pdf-mode-actions">
                  <button type="button" class="pdf-btn-primary" data-pdf-action="preview" data-pdf-mode="document">Preview &amp; Export PDF ↗</button>
                  <button type="button" class="pdf-btn-secondary" data-pdf-action="print" data-pdf-mode="document">Print ↓</button>
                </div>
              </div>
            </div>

            <div class="pdf-chapters-box">
              <div class="pdf-chapters-top">
                <strong>ເລືອກຫົວຂໍ້ທີ່ຕ້ອງການ Export (Chapters Included):</strong>
                <div class="pdf-chapters-actions">
                  <button type="button" id="pdf-ch-all">Select All</button>
                  <button type="button" id="pdf-ch-none">Clear</button>
                </div>
              </div>
              <div class="pdf-chapters-grid" id="pdf-chapters-grid">
                ${CHAPTER_META.map((c) => `
                  <label class="pdf-ch-check">
                    <input type="checkbox" value="${esc(c.key)}" checked>
                    <span>${esc(c.num)} · ${esc(c.label)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <div class="pdf-modal-note">
              <strong>💡 ວິທີບັນທຶກເປັນໄຟລ໌ PDF:</strong> ກົດ <b>Save / Print PDF</b> ແລ້ວເລືອກ Destination ເປັນ <b>Save as PDF</b> (ເປີດ <b>Background graphics</b> ເພື່ອໃຫ້ໄດ້ສີ ແລະ ຮູບພາບຄົບສົມບູນ).
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modalEl);

      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl || e.target.id === 'pdf-modal-close') closeModal();
        const actBtn = e.target.closest('[data-pdf-action]');
        if (actBtn) {
          const mode = actBtn.dataset.pdfMode;
          const action = actBtn.dataset.pdfAction;
          runExport(mode, action === 'print');
        }
      });

      modalEl.querySelector('#pdf-ch-all').addEventListener('click', () => {
        modalEl.querySelectorAll('#pdf-chapters-grid input').forEach((i) => { i.checked = true; });
      });
      modalEl.querySelector('#pdf-ch-none').addEventListener('click', () => {
        modalEl.querySelectorAll('#pdf-chapters-grid input').forEach((i) => { i.checked = false; });
      });
    }

    if (!previewEl) {
      previewEl = document.createElement('div');
      previewEl.id = 'lihf-pdf-preview-overlay';
      previewEl.setAttribute('role', 'dialog');
      previewEl.setAttribute('aria-modal', 'true');
      previewEl.setAttribute('aria-label', 'PDF Export Live Preview');
      previewEl.innerHTML = `
        <div class="pdf-preview-toolbar">
          <div class="pdf-preview-left">
            <span class="pdf-preview-title">LIHF 2027 · PDF PREVIEW</span>
            <span class="pdf-preview-status" id="pdf-preview-status">Preparing...</span>
          </div>
          <div class="pdf-preview-switch">
            <button type="button" data-switch-mode="presentation">📊 Presentation (16:9)</button>
            <button type="button" data-switch-mode="document">📄 Full Document (A4)</button>
          </div>
          <div class="pdf-preview-actions">
            <button type="button" class="pdf-preview-btn pdf-preview-btn-save" id="pdf-preview-print-btn">🖨️ Save / Print PDF</button>
            <button type="button" class="pdf-preview-btn" id="pdf-preview-tab-btn">↗ Open in Tab</button>
            <button type="button" class="pdf-preview-btn" id="pdf-preview-close-btn">✕ Close</button>
          </div>
        </div>
        <div class="pdf-preview-stage">
          <iframe id="lihf-pdf-preview-frame" title="LIHF 2027 PDF Preview"></iframe>
        </div>
      `;
      document.body.appendChild(previewEl);

      previewEl.querySelector('#pdf-preview-close-btn').addEventListener('click', closePreview);
      previewEl.querySelector('#pdf-preview-print-btn').addEventListener('click', printActivePreview);
      previewEl.querySelector('#pdf-preview-tab-btn').addEventListener('click', openInNewTab);
      previewEl.querySelectorAll('[data-switch-mode]').forEach((btn) => {
        btn.addEventListener('click', () => runExport(btn.dataset.switchMode, false));
      });
    }
  }

  function getSelectedChapters() {
    if (!modalEl) return null;
    const checked = [...modalEl.querySelectorAll('#pdf-chapters-grid input:checked')].map((i) => i.value);
    if (!checked.length) {
      return new Set(CHAPTER_META.map((c) => c.key));
    }
    return new Set(checked);
  }

  function openModal() {
    ensureUI();
    modalEl.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (modalEl) modalEl.classList.remove('is-open');
    if (!previewEl || !previewEl.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  }

  function closePreview() {
    if (previewEl) previewEl.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function waitForFrameReady(iframe) {
    return new Promise((resolve) => {
      const done = () => resolve();
      const timeout = setTimeout(done, 3500);
      try {
        const doc = iframe.contentDocument;
        if (!doc) { clearTimeout(timeout); resolve(); return; }
        const imgs = [...doc.images];
        const imgPromises = imgs.map((img) =>
          img.complete ? Promise.resolve() : new Promise((r) => { img.onload = r; img.onerror = r; })
        );
        const fontPromise = doc.fonts && doc.fonts.ready ? doc.fonts.ready.catch(() => {}) : Promise.resolve();
        Promise.all([fontPromise, ...imgPromises]).then(() => {
          clearTimeout(timeout);
          setTimeout(done, 120);
        });
      } catch {
        clearTimeout(timeout);
        done();
      }
    });
  }

  async function printActivePreview() {
    const iframe = document.getElementById('lihf-pdf-preview-frame');
    if (!iframe || !iframe.contentWindow) return;
    const status = document.getElementById('pdf-preview-status');
    if (status) status.textContent = 'Loading images & fonts...';
    await waitForFrameReady(iframe);
    const prevTitle = document.title;
    document.title = currentMode === 'presentation'
      ? 'LIHF_2027_Presentation_Deck'
      : 'LIHF_2027_Full_Proposal_Document';
    if (status) status.textContent = currentMode === 'presentation' ? 'Ready · 16:9 Presentation' : 'Ready · A4 Full Document';
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => { document.title = prevTitle; }, 1000);
  }

  function openInNewTab() {
    if (!currentHtml) return;
    const blob = new Blob([currentHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  async function runExport(mode = 'presentation', autoPrint = false) {
    ensureUI();
    currentMode = mode;
    const enabledSet = getSelectedChapters();
    const data = collectProposalData();
    currentHtml = mode === 'presentation'
      ? buildPresentationHTML(data, enabledSet)
      : buildDocumentHTML(data, enabledSet);

    closeModal();
    previewEl.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    previewEl.querySelectorAll('[data-switch-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.switchMode === mode);
    });

    const status = document.getElementById('pdf-preview-status');
    if (status) status.textContent = 'Rendering preview...';

    const iframe = document.getElementById('lihf-pdf-preview-frame');
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    doc.open();
    doc.write(currentHtml);
    doc.close();

    await waitForFrameReady(iframe);

    const slideCount = doc.querySelectorAll('.slide').length;
    const chapterCount = doc.querySelectorAll('.doc-chapter').length;
    if (status) {
      status.textContent = mode === 'presentation'
        ? `Ready · ${slideCount} Slides (16:9 Widescreen)`
        : `Ready · Cover + ${chapterCount} Detailed Chapters (A4)`;
    }

    if (autoPrint) {
      printActivePreview();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (previewEl && previewEl.classList.contains('is-open')) closePreview();
      else if (modalEl && modalEl.classList.contains('is-open')) closeModal();
    }
  });

  window.openPdfExportModal = openModal;
  window.closePdfExportModal = closeModal;
  window.exportLihfPdf = (mode) => runExport(mode || 'presentation', false);
})();
