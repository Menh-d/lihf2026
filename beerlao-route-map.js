(() => {
  const timeline = document.querySelector('#route .route-stops-timeline');
  if (!timeline) return;
  const stops = [...timeline.querySelectorAll(':scope > .stop-col')];
  if (stops.length !== 5) return;
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  const board = make('div', 'beer-route-board');
  const map = make('div', 'beer-route-map');
  const topbar = make('div', 'beer-route-map-header');
  topbar.append(make('span', 'beer-map-kicker', 'VIENTIANE · CAMPAIGN ROUTE'));
  topbar.append(make('span', 'beer-map-key', '01–04 QUALIFIERS  →  ★ FINAL'));
  const canvas = make('div', 'beer-route-canvas');
  // An illustrated campaign diagram, rather than unverified geographic coordinates.
  canvas.innerHTML = `<svg class="beer-city-base" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="beer-city-blocks" width="150" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
        <rect x="8" y="8" width="134" height="104" rx="12" fill="#e8ede3" stroke="#dce3d6"/>
        <rect x="18" y="18" width="40" height="30" rx="5" fill="#dde5d7"/>
        <rect x="66" y="18" width="64" height="30" rx="5" fill="#e1e8db"/>
        <rect x="18" y="58" width="112" height="42" rx="6" fill="#e0e7d9"/>
      </pattern>
    </defs>
    <rect width="1000" height="600" fill="#f0f3eb"/>
    <rect width="1000" height="600" fill="url(#beer-city-blocks)"/>
    <path d="M-30 490 C150 390 270 540 470 480 S760 500 1030 390 L1030 650 H-30Z" fill="#d8ebf1"/>
    <path d="M-30 476 C150 376 270 526 470 466 S760 486 1030 376" stroke="#f9fbf7" stroke-width="10" fill="none"/>
    <path d="M-20 165 C190 110 240 290 440 260 S750 60 1030 110 M180 -30 C300 140 130 330 270 640 M650 -30 C520 155 790 340 690 640" stroke="#fff" stroke-width="22" fill="none"/>
    <path d="M-20 165 C190 110 240 290 440 260 S750 60 1030 110 M180 -30 C300 140 130 330 270 640 M650 -30 C520 155 790 340 690 640" stroke="#d8dfd2" stroke-width="1.5" fill="none"/>
    <rect x="710" y="390" width="100" height="66" rx="24" fill="#cbdcbe" transform="rotate(-18 760 423)"/>
    <rect x="350" y="55" width="80" height="58" rx="20" fill="#d2e0c6" transform="rotate(-18 390 84)"/>
  </svg>
  <svg class="beer-route-lines beer-route-lines-wide" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
    <path class="beer-route-line-halo" d="M150 222 C220 222 240 384 330 384 S390 174 470 174 S570 360 650 360 S770 168 850 168"/>
    <path class="beer-route-line" d="M150 222 C220 222 240 384 330 384 S390 174 470 174 S570 360 650 360 S770 168 850 168"/>
  </svg>
  <svg class="beer-route-lines beer-route-lines-tall" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
    <path class="beer-route-line-halo" d="M280 160 C280 250 720 230 720 320 S280 390 280 480 S720 550 720 640 S280 730 280 820"/>
    <path class="beer-route-line" d="M280 160 C280 250 720 230 720 320 S280 390 280 480 S720 550 720 640 S280 730 280 820"/>
  </svg>`;
  const pinGroup = make('div', 'beer-route-pins');
  pinGroup.setAttribute('role', 'group');
  pinGroup.setAttribute('aria-label', 'Campaign route: 4 venues and the final stage');
  const positions = [[15,37,28,16],[33,64,72,32],[47,29,28,48],[65,60,72,64],[85,28,28,82]];
  const names = stops.map(stop => stop.querySelector('.stop-venue-name').textContent.trim());
  const dates = stops.map(stop => stop.querySelector('.stop-date-pill').textContent.trim());
  const pins = stops.map((stop, i) => {
    const pin = make('button', 'beer-route-pin' + (i === 4 ? ' beer-route-pin-final' : ''));
    pin.type = 'button';
    pin.dataset.stop = i;
    pin.setAttribute('aria-controls', 'beer-route-stop-' + (i + 1));
    pin.setAttribute('aria-label', (i === 4 ? 'Final · Khua Din Market (ຕະຫຼາດຂວາດິນ)' : 'Stop ' + (i + 1) + ' · ' + names[i]) + ' · ' + dates[i]);
    const [x,y,mx,my] = positions[i];
    pin.style.setProperty('--pin-x', x + '%');pin.style.setProperty('--pin-y', y + '%');
    pin.style.setProperty('--pin-mobile-x', mx + '%');pin.style.setProperty('--pin-mobile-y', my + '%');
    const marker = make('span', 'beer-pin-marker', i === 4 ? '★' : '0' + (i + 1));
    marker.setAttribute('aria-hidden', 'true');
    const label = make('span', 'beer-pin-label');
    label.append(make('span', 'beer-pin-week', i === 4 ? '23–24 JAN 2027' : 'WEEK 0' + (i + 1)));
    label.append(make('strong', '', i === 4 ? 'KHUA DIN MARKET' : names[i]));
    pin.append(marker, label);pinGroup.append(pin);
    return pin;
  });
  const plane = make('div', 'beer-route-plane');
  plane.append(...canvas.children);
  const buildings = make('div', 'beer-city-buildings');
  buildings.setAttribute('aria-hidden', 'true');
  // Deliberately schematic city blocks, with real CSS depth rather than a flat image.
  [[8,14,34,30,18],[22,10,48,25,24],[39,12,40,32,32],[57,10,38,26,23],[75,10,52,30,35],
   [10,57,42,28,23],[21,78,36,28,18],[42,74,50,30,30],[54,45,34,25,22],[72,73,40,30,25],
   [84,54,47,28,34],[5,32,26,22,16],[32,37,32,25,18],[61,25,34,23,22],[88,77,40,24,16]].forEach(([x,y,w,h,z]) => {
    const building=make('div','beer-city-building');
    building.style.cssText=`left:${x}%;top:${y}%;width:${w}px;height:${h}px;--building-z:${z}px`;
    ['roof','south','east'].forEach(face=>building.append(make('span','beer-building-'+face)));
    buildings.append(building);
  });
  plane.append(buildings,pinGroup);
  canvas.append(plane);
  canvas.classList.add('is-3d');
  const toolbar=make('div','beer-map-toolbar');
  toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','Map perspective controls');
  const view3d=make('button','','3D'),view2d=make('button','','2D');
  const left=make('button','','−4°'),right=make('button','','+4°'),reset=make('button','','RESET');
  left.setAttribute('aria-label','Rotate map left');right.setAttribute('aria-label','Rotate map right');
  [view3d,view2d,left,right,reset].forEach(button=>{button.type='button';toolbar.append(button);});
  let angle=-8;
  const setView=(is3d=true)=>{
    canvas.classList.toggle('is-3d',is3d);
    canvas.style.setProperty('--map-turn',angle+'deg');
    view3d.setAttribute('aria-pressed',String(is3d));view2d.setAttribute('aria-pressed',String(!is3d));
    left.disabled=right.disabled=!is3d;
  };
  view3d.addEventListener('click',()=>setView(true));view2d.addEventListener('click',()=>setView(false));
  left.addEventListener('click',()=>{angle=Math.max(-16,angle-4);setView(true);});
  right.addEventListener('click',()=>{angle=Math.min(16,angle+4);setView(true);});
  reset.addEventListener('click',()=>{angle=-8;setView(true);});
  setView();
  const footer = make('div', 'beer-map-footer');
  footer.append(make('span', '', 'ແຜນຜັງ 3D ແຄມເປນ • ບໍ່ອີງຕຳແໜ່ງຈິງ'));
  footer.append(make('span', 'beer-map-instruction', 'ກົດແຕ່ລະຈຸດເພື່ອເບິ່ງລາຍລະອຽດ ↗'));
  map.append(topbar, toolbar, canvas, footer);
  const sidebar = make('div', 'beer-route-sidebar');
  const details = make('div', 'beer-route-details');
  details.setAttribute('aria-live', 'polite');
  stops.forEach((stop, i) => {
    stop.id = 'beer-route-stop-' + (i + 1);
    stop.classList.remove('fade-reveal');
    details.append(stop);
  });
  const controls = make('div', 'beer-route-controls');
  const previous = make('button', '', '←');previous.type = 'button';previous.setAttribute('aria-label', 'Previous stop');
  const counter = make('span', 'beer-route-counter');
  const next = make('button', '', '→');next.type = 'button';next.setAttribute('aria-label', 'Next stop');
  controls.append(previous, counter, next);
  const venuePhotos=[
    {file:'the-block.jpg',name:'The Block',source:'https://restaurantguru.com/The-Block-Cafe-Bar-Music-Vientiane',credit:'Restaurant Guru · The Block gallery'},
    {file:'go-dunk.jpg',name:'Go Dunk',source:'https://wanderlog.com/place/details/1461974/go-dunk',credit:'Wanderlog · Go Dunk gallery'},
    {file:'baron.jpg',name:'Baron Vientiane',source:'https://restaurantguru.com/Baron-Vientiane-Vientiane',credit:'Restaurant Guru · Baron gallery'},
    {file:'mahasan.jpg',name:'Mahasan Music & Bar',source:'https://restaurantguru.com/ຮ້ານ-ມະຫາສານ-Mahasan-Music-and-Bar-Vientiane',credit:'Restaurant Guru · Mahasan gallery'},
    {file:'khua-din-market.jpg?v=20270123',name:'Khua Din Market · Zone D-E (ຕະຫຼາດຂວາດິນ)',source:'index.html#venue',credit:'LIHF 2027 · 23–24 Jan 2027 Main Stage at Khua Din Market Zone D-E'}
  ];
  const photo=make('figure','beer-route-photo');
  const photoButton=make('button','beer-venue-photo-open');photoButton.type='button';
  photoButton.setAttribute('aria-haspopup','dialog');
  const photoImage=make('img');photoImage.width=720;photoImage.height=480;photoImage.decoding='async';
  const zoomLabel=make('span','beer-venue-zoom','VIEW IMAGE ↗');photoButton.append(photoImage,zoomLabel);
  const photoCaption=make('figcaption');
  const photoName=make('span','beer-venue-photo-name');const photoSource=make('a','beer-venue-photo-source','SOURCE ↗');
  photoSource.target='_blank';photoSource.rel='noopener noreferrer';photoCaption.append(photoName,photoSource);
  const photoStatus=make('span','beer-venue-photo-status');
  photoStatus.setAttribute('role','status');photoStatus.hidden=true;
  photo.append(photoButton,photoStatus,photoCaption);
  const venueDialog=make('dialog','beer-image-dialog beer-venue-dialog');
  const venueClose=make('button','beer-image-close','×');venueClose.type='button';venueClose.setAttribute('aria-label','Close venue image');
  const venuePreview=make('img'),venueCaption=make('p','beer-image-caption');
  venueDialog.append(venueClose,venuePreview,venueCaption);document.body.append(venueDialog);
  const closePhoto=()=>{venueDialog.close();photoButton.focus({preventScroll:true});};
  venueClose.addEventListener('click',closePhoto);
  venueDialog.addEventListener('cancel',event=>{event.preventDefault();closePhoto();});
  venueDialog.addEventListener('click',event=>{if(event.target===venueDialog)closePhoto();});
  photoButton.addEventListener('click',()=>{
    if(!photoImage.complete||!photoImage.naturalWidth)return;
    venuePreview.src=photoImage.src;venuePreview.alt=photoImage.alt;
    venueCaption.textContent=venuePhotos[active].name+' · '+venuePhotos[active].credit;
    venueDialog.setAttribute('aria-label',venuePhotos[active].name+' venue image');
    venueDialog.showModal();venueClose.focus({preventScroll:true});
  });
  photoImage.addEventListener('error',()=>{photoStatus.textContent='ບໍ່ສາມາດໂຫຼດຮູບໄດ້ · ກົດ SOURCE ເພື່ອເບິ່ງແຫຼ່ງຮູບ';photoStatus.hidden=false;photoButton.hidden=true;});
  sidebar.append(photo, details, controls);
  board.append(map, sidebar);
  timeline.replaceWith(board);
  let active = 0;
  const select = index => {
    active = (index + stops.length) % stops.length;
    pins.forEach((pin, i) => pin.setAttribute('aria-pressed', String(i === active)));
    stops.forEach((stop, i) => {stop.hidden = i !== active;});
    counter.textContent = active === 4 ? 'FINAL · 05 / 05' : 'WEEK 0' + (active + 1) + ' · 0' + (active + 1) + ' / 05';
    sidebar.classList.toggle('is-final', active === 4);
    const selectedPhoto=venuePhotos[active];
    photoStatus.hidden=true;photoButton.hidden=false;
    photoImage.alt=selectedPhoto.name+(active===4?' — published venue illustration':' — venue photograph');
    photoImage.src='assets/beerlao/venues/'+selectedPhoto.file;
    photoName.textContent=active===1?'GO DUNK · ຮູບສຳລັບຈຸດ 02':selectedPhoto.name;
    photoSource.href=selectedPhoto.source;photoSource.setAttribute('aria-label',selectedPhoto.credit);
    photoButton.setAttribute('aria-label','View venue image: '+selectedPhoto.name);
    buildings.querySelectorAll('.beer-city-building').forEach((building,i)=>building.classList.toggle('is-active',i===active*3));
  };
  pins.forEach((pin, i) => {
    pin.addEventListener('click', () => select(i));
    pin.addEventListener('keydown', event => {
      const moves = {ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1};
      if (!(event.key in moves) && !['Home','End'].includes(event.key)) return;
      event.preventDefault();
      select(event.key === 'Home' ? 0 : event.key === 'End' ? 4 : active + moves[event.key]);
      pins[active].focus({preventScroll:true});
    });
  });
  previous.addEventListener('click', () => select(active - 1));
  next.addEventListener('click', () => select(active + 1));
  select(0);
})();
