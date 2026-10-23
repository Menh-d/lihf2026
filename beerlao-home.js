(() => {
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  // Keep the original content and anchors, using the home page's section controls.
  const sections = [...document.querySelectorAll('section:not(#contact)')];
  sections.forEach(section => {
    const wrap = section.querySelector(':scope > .wrap');
    const head = wrap?.querySelector(':scope > .head-center');
    const heading = head?.querySelector('h2');
    const tag = head?.querySelector('.section-tag');
    if (!wrap || !head || !heading || !tag) return;
    const number = tag.querySelector('.num');
    const toggle = make('button', 'beer-section-toggle');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-controls', 'beer-content-' + section.id);
    const numberLabel = make('span', 'beer-toggle-num', number?.textContent);
    number?.remove();
    const copy = make('span', 'beer-toggle-copy');
    const label = make('span', 'section-tag', tag.textContent.trim());
    const title = make('span', 'beer-toggle-title');
    title.innerHTML = heading.innerHTML;
    copy.append(label, title);
    const icon = make('span', 'beer-toggle-icon', '−');
    icon.setAttribute('aria-hidden', 'true');
    toggle.append(numberLabel, copy, icon);
    tag.remove();
    heading.replaceChildren(toggle);
    const panel = make('div', 'beer-section-content');
    panel.id = 'beer-content-' + section.id;
    const intro = make('div', 'beer-section-intro');
    [...head.children].filter(node => node !== heading).forEach(node => intro.append(node));
    panel.append(intro);
    [...wrap.children].filter(node => node !== head).forEach(node => panel.append(node));
    wrap.append(panel);
    const setOpen = open => {
      toggle.setAttribute('aria-expanded', String(open));
      icon.textContent = open ? '−' : '+';
      panel.hidden = !open;
      panel.classList.toggle('is-opening', open);
    };
    toggle.addEventListener('click', () => setOpen(panel.hidden));
    section.beerOpen = () => setOpen(true);
  });
  document.querySelector('.why-box:first-child')?.classList.add('beer-green');
  document.querySelector('.why-box:last-child')?.classList.add('beer-dark');
  document.querySelector('.brand-role-container')?.classList.add('beer-dark');
  document.querySelector('.final-destination')?.classList.add('beer-green');
  document.querySelector('#night .beer-section-content')?.classList.add('beer-dark');
  document.querySelector('.target-box')?.classList.add('beer-green');
  document.querySelector('.budget-headline-card')?.classList.add('beer-dark');

  const menu = document.querySelector('.beer-menu-toggle');
  const links = document.querySelector('#beer-nav-links');
  const setMenu = open => {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    links.classList.toggle('is-open', open);
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!event.target.closest('.top-nav')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus({preventScroll: true});
    }
  });
  matchMedia('(min-width:1181px)').addEventListener('change', event => {
    if (event.matches) setMenu(false);
  });
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      document.getElementById(link.hash.slice(1))?.beerOpen?.();
      setMenu(false);
    });
  });
  if (location.hash) document.getElementById(location.hash.slice(1))?.beerOpen?.();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.querySelectorAll('a').forEach(link => {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, {rootMargin: '-10% 0px -65% 0px'});
  [...sections, document.getElementById('top'), document.getElementById('contact')].filter(Boolean).forEach(section => observer.observe(section));

  // Native dialogs keep the viewer in the same section when inspecting artwork.
  const dialog = make('dialog', 'beer-image-dialog');
  dialog.setAttribute('aria-label', 'Campaign image preview');
  const close = make('button', 'beer-image-close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close image');
  const preview = make('img');
  const caption = make('p', 'beer-image-caption');
  dialog.append(close, preview, caption);
  document.body.append(dialog);
  let opener;
  const dismiss = () => {
    dialog.close();
    opener?.focus({preventScroll: true});
  };
  close.addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => {event.preventDefault();dismiss();});
  dialog.addEventListener('click', event => {if (event.target === dialog) dismiss();});
  document.querySelectorAll('.setup-full-visual,.comp-photo-wrap,.lineup-banner-img').forEach(frame => {
    const image = frame.querySelector('img');
    if (!image) return;
    frame.classList.add('beer-image-open');
    frame.setAttribute('role', 'button');
    frame.tabIndex = 0;
    frame.setAttribute('aria-label', 'View image: ' + image.alt);
    frame.setAttribute('aria-haspopup', 'dialog');
    const open = () => {
      opener = frame;
      preview.src = image.currentSrc || image.src;
      preview.alt = image.alt;
      caption.textContent = image.alt;
      const x = scrollX, y = scrollY;
      dialog.showModal();
      close.focus({preventScroll: true});
      scrollTo({left: x, top: y, behavior: 'instant'});
    };
    frame.addEventListener('click', open);
    frame.addEventListener('keydown', event => {
      if (event.target === frame && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();open();
      }
    });
  });
})();
