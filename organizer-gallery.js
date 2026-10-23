/* Locally stored Facebook photos. Nothing connects to Facebook until a source is opened. */
(() => {
  const gallery = document.querySelector('.fl-facebook-gallery');
  if (!gallery) return;
  const image = gallery.querySelector('.fl-gallery-image');
  const stage = gallery.querySelector('.fl-gallery-stage');
  const viewport = document.createElement('div');
  viewport.className = 'fl-gallery-flip-viewport';
  const card = document.createElement('div');
  card.className = 'fl-gallery-flip-card';
  const front = document.createElement('div');
  front.className = 'fl-gallery-flip-face';
  const back = document.createElement('div');
  back.className = 'fl-gallery-flip-face fl-gallery-flip-back';
  back.setAttribute('aria-hidden', 'true');
  const backImage = document.createElement('img');
  backImage.alt = '';
  back.append(backImage); front.append(image); card.append(front, back);
  viewport.append(card); stage.prepend(viewport);
  const caption = gallery.querySelector('.fl-gallery-caption');
  const source = gallery.querySelector('.fl-gallery-source');
  const count = gallery.querySelector('.fl-gallery-count');
  const buttons = [...gallery.querySelectorAll('[data-fl-collection]')];
  const prev = gallery.querySelector('.fl-gallery-prev');
  const next = gallery.querySelector('.fl-gallery-next');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const autoplay = document.createElement('button');
  autoplay.type = 'button'; autoplay.className = 'fl-gallery-autoplay';
  gallery.querySelector('.fl-gallery-stage').append(autoplay);
  let collection = 'studio', index = 0, generation = 0, data;
  let timer, visible = false, hovered = false, focused = false, paused = motion.matches, entrance;

  function sync() {
    clearTimeout(timer);
    autoplay.textContent = paused ? '▶' : 'Ⅱ';
    autoplay.setAttribute('aria-label', paused ? 'Play photo slideshow' : 'Pause photo slideshow');
    if (!data || paused || !visible || hovered || focused || document.hidden) return;
    timer = setTimeout(() => {
      const keys = Object.keys(data);
      const key = index + 1 < data[collection].photos.length ? collection : keys[(keys.indexOf(collection) + 1) % keys.length];
      show(key, key === collection ? index + 1 : 0, false);
    }, 2500);
  }

  async function show(key, position, manual = true) {
    clearTimeout(timer);
    const photos = data[key].photos;
    const target = (position + photos.length) % photos.length;
    const photo = photos[target];
    const run = ++generation;
    gallery.setAttribute('aria-busy', 'true');
    const preload = new Image();
    preload.src = photo.src;
    try { await preload.decode(); }
    catch {
      if (run === generation) {
        gallery.setAttribute('aria-busy', 'false');
        count.textContent = 'Photo unavailable';
        sync();
      }
      return;
    }
    if (run !== generation) return;
    entrance?.cancel();
    const direction = key === collection && target < index ? 1 : -1;
    // Decode both faces before turning, so no blank image appears mid-flip.
    backImage.src = photo.src;
    try { await backImage.decode(); } catch { /* The preloaded original is still available. */ }
    if (run !== generation) return;
    if (!motion.matches && image.getAttribute('src') !== photo.src) {
      entrance = card.animate(
        [{ rotate: 'y 0deg' }, { rotate: `y ${direction * 180}deg` }],
        { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
      );
      try { await entrance.finished; } catch { /* A newer selection or reduced motion cancels the turn. */ }
      if (run !== generation) return;
    }
    image.src = photo.src; image.alt = photo.alt;
    entrance?.cancel();
    collection = key; index = target;
    caption.textContent = photo.caption; source.href = photo.sourceUrl;
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
    count.setAttribute('aria-live', manual ? 'polite' : 'off');
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.flCollection === collection)));
    prev.disabled = next.disabled = photos.length < 2;
    gallery.setAttribute('aria-busy', 'false');
    sync();
  }

  autoplay.addEventListener('click', () => { paused = !paused; sync(); });
  gallery.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = true; sync(); } });
  gallery.addEventListener('pointerleave', () => { hovered = false; sync(); });
  gallery.addEventListener('focusin', event => { focused = event.target.matches(':focus-visible'); sync(); });
  gallery.addEventListener('focusout', event => { if (!gallery.contains(event.relatedTarget)) { focused = false; sync(); } });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => { paused = motion.matches; entrance?.cancel(); sync(); });
  const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, { threshold: .1 });
  observer.observe(gallery);
  sync();

  fetch('assets/organizer/facebook-sources.json')
    .then(response => { if (!response.ok) throw new Error('Photo collection unavailable'); return response.json(); })
    .then(result => {
      data = result;
      buttons.forEach(button => button.addEventListener('click', () => show(button.dataset.flCollection, 0)));
      prev.addEventListener('click', () => show(collection, index - 1));
      next.addEventListener('click', () => show(collection, index + 1));
      sync();
    })
    .catch(() => {
      buttons.forEach(button => button.disabled = true);
      prev.disabled = next.disabled = true;
      autoplay.disabled = true;
    });
})();
