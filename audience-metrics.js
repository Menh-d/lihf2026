/* Render the existing audience figures as editorial metric blocks. */
(() => {
 const source = document.querySelector('#regional .hud-radar-svg, #about .hud-radar-svg');
 const host = document.querySelector('#regional .hud-radar-svg-wrap, #about .hud-radar-svg-wrap');
 if (!source || !host || host.querySelector('.audience-metrics')) return;
 const grid = document.createElement('div');
 grid.className = 'audience-metrics';
 source.querySelectorAll('.hud-petal-item').forEach((item, index) => {
  const card = document.createElement('article');
  card.className = 'audience-metric';
  const add = (tag, className, value) => {
   const el = document.createElement(tag); el.className = className;
   el.textContent = value || ''; card.append(el);
  };
  add('span', 'audience-metric-index', String(index + 1).padStart(2, '0'));
  add('strong', 'audience-metric-value', item.dataset.num);
  add('h3', 'audience-metric-label', item.dataset.en);
  add('p', 'audience-metric-lao', item.dataset.lao);
  add('p', 'audience-metric-detail', item.dataset.detail);
  grid.append(card);
 });
 host.append(grid);
 source.setAttribute('aria-hidden', 'true');
})();

/* Consistent line icons for the four brand pillars. */
(() => {
 const shapes = [
  '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  '<path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/><path d="m9 14 2 2 4-4"/>',
  '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/><path d="M7 2v3m10-3v3M7 19v3m10-3v3"/>',
  '<path d="M8 3h8v5a4 4 0 0 1-8 0V3Z"/><path d="M8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 12v5m-4 4v-2a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2H8Z"/>'
 ];
 document.querySelectorAll('#regional .srv-card-visual-wrap, #about .srv-card-visual-wrap').forEach((host, i) => {
  if (!shapes[i]) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('pillar-line-icon');
  svg.innerHTML = shapes[i];
  host.replaceChildren(svg);
 });
})();

/* Start only after the intro has cleared and the user reaches each number. */
(() => {
 const values = [...document.querySelectorAll('.audience-metric-value')];
 if (window.lihfLightweight || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const pending = new Set(values);
 let scheduled = false;
 const animate = el => {
  const finalText = el.textContent.trim();
  const match = finalText.match(/^([\d,.]+)(.*)$/);
  if (!match) return;
  const target = Number(match[1].replace(/,/g, ''));
  if (!Number.isFinite(target)) return;
  const decimals = (match[1].split('.')[1] || '').length;
  const suffix = match[2];
  el.setAttribute('aria-label', finalText);
  const display = document.createElement('span');
  display.setAttribute('aria-hidden', 'true');
  display.textContent = '0' + suffix;
  el.replaceChildren(display);
  el.classList.add('metric-counting');
  const start = performance.now();
  const frame = now => {
   const progress = Math.min(1, (now - start) / 1500);
   display.textContent = (target * (1 - Math.pow(1 - progress, 3))).toFixed(decimals) + suffix;
   if (progress < 1) requestAnimationFrame(frame);
   else {
    display.textContent = finalText;
    el.classList.remove('metric-counting');
    el.classList.add('metric-finished');
   }
  };
  requestAnimationFrame(frame);
 };
 const check = () => {
  scheduled = false;
  const intro = document.querySelector('#page-intro');
  if (intro) {
   const style = getComputedStyle(intro);
   if (style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > .05 && intro.getBoundingClientRect().height > 0) return;
  }
  pending.forEach(el => {
   const rect = el.getBoundingClientRect();
   if (rect.width && rect.height && rect.top >= 65 && rect.bottom <= innerHeight - 60) {
    pending.delete(el);
    animate(el);
   }
  });
  if (!pending.size) {
   removeEventListener('scroll', schedule);
   removeEventListener('resize', schedule);
  }
 };
 const schedule = () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(check);
 };
 addEventListener('scroll', schedule, {passive:true});
 addEventListener('resize', schedule, {passive:true});
})();

/* Keep the chosen guest in full color after opening their biography. */
(() => {
 const gallery = document.querySelector('#guest-sphere-world');
 if (!gallery) return;
 gallery.addEventListener('click', event => {
  const card = event.target.closest('.guest-sphere-card');
  if (!card) return;
  gallery.querySelectorAll('.is-selected').forEach(el => el.classList.remove('is-selected'));
  card.classList.add('is-selected');
 });
 document.querySelectorAll('.guest-filter-btn').forEach(button => {
  button.addEventListener('click', () => {
   gallery.querySelectorAll('.is-selected').forEach(el => el.classList.remove('is-selected'));
  });
 });
})();

/* Category selection changes photo color while preserving all 16 positions. */
(() => {
 const guests = document.querySelector('#guests');
 if (!guests) return;
 const sync = () => {
  const active = guests.querySelector('.guest-filter-btn.active');
  const category = active?.dataset.filter || 'all';
  guests.dataset.colorCategory = category;
  guests.querySelectorAll('.guest-sphere-card').forEach(card => {
   card.classList.toggle('category-in-color', category === 'all' || card.dataset.cat === category);
  });
 };
 guests.querySelectorAll('.guest-filter-btn').forEach(button => button.addEventListener('click', sync));
 sync();
})();
