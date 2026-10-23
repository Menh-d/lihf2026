(() => {
  const launcher=document.getElementById('floating-tv-launcher');
  const video=document.getElementById('mini-floating-video');
  const widget=document.getElementById('mini-retro-tv');
  if(!launcher || !video || !widget) return;
  const toggle=document.getElementById('tv-size-toggle');
  const expand=document.getElementById('tv-expand-control');
  const screen=video.closest('.television-screen');
  const play=document.createElement('button');
  play.type='button';play.className='tv-play-retry';play.textContent='▶ Play';play.hidden=true;
  play.setAttribute('aria-label','Play TV video');screen.append(play);
  video.defaultMuted=true;video.muted=true;video.autoplay=true;video.loop=true;video.playsInline=true;
  const attemptPlay=()=>{
    if(widget.classList.contains('is-off') || launcher.classList.contains('dismissed') || document.hidden || document.getElementById('retro-tv-modal')?.classList.contains('open')) return;
    video.play().then(()=>{play.hidden=true;}).catch(()=>{play.hidden=false;});
  };
  play.onclick=e=>{e.stopPropagation();if(video.error)video.load();attemptPlay();};
  video.addEventListener('playing',()=>{play.hidden=true;play.textContent='▶ Play';});
  video.addEventListener('error',()=>{play.hidden=false;play.textContent='↻ Retry';});
  video.addEventListener('loadeddata',attemptPlay);
  video.addEventListener('canplay',attemptPlay);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();else attemptPlay();});
  document.addEventListener('pointerdown',()=>{if(video.paused)attemptPlay();},{once:true});
  toggle.onclick=e=>{
    e.stopPropagation();const small=launcher.classList.toggle('tv-minimized');
    toggle.textContent=small?'+':'−';toggle.setAttribute('aria-expanded',String(!small));
    toggle.setAttribute('aria-label',small?'Restore TV size':'Minimize TV');
  };
  expand.onclick=e=>{e.stopPropagation();launcher.classList.remove('tv-minimized');toggle.textContent='−';toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Minimize TV');window.openTvPopup();};
  // One audible feed at a time; the mini TV resumes when the theater closes.
  const open=window.openTvPopup,close=window.closeTvPopup;
  window.openTvPopup=function(){
    const time=video.currentTime;open();video.pause();
    const theater=document.getElementById('modal-tv-video');
    const sync=()=>{if(Number.isFinite(time)&&time>0)theater.currentTime=time;};
    if(theater.readyState>=1)sync();else theater.addEventListener('loadedmetadata',sync,{once:true});
  };
  window.closeTvPopup=function(){close();attemptPlay();};
  // Div-based activity and profile cards should work with the keyboard too.
  document.querySelectorAll('.act-card,.guest-sphere-card').forEach(card=>{
    card.addEventListener('keydown',e=>{
      if(e.target===card && (e.key==='Enter'||e.key===' ')){e.preventDefault();card.click();}
    });
  });
  attemptPlay();
})();
