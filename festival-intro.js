/* Finite poster reveals. Navigation never depends on an asset load or animation. */
(()=>{
 let animations=[],timer,heroTimer,generation=0,cleanup;
 window.initFestivalIntro=function(){
  if(cleanup)cleanup();
  const run=++generation,intro=document.getElementById('page-intro');
  if(!intro)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const routes=[...intro.querySelectorAll('[data-intro-route]')],skip=document.getElementById('intro-skip-btn'),status=document.getElementById('fi-status');
  let state='ready',heroStarted=false,previousOverflow=document.body.style.overflow;
  if(window.prepareLanyardHero)window.prepareLanyardHero();
  intro.style.display='block';intro.style.opacity='1';intro.style.transform='none';intro.classList.remove('fi-leaving');intro.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  routes.forEach(el=>{if(el.tagName==='BUTTON')el.disabled=false;el.removeAttribute('aria-disabled');});
  skip.disabled=false;status.textContent='CHOOSE YOUR EXPERIENCE';
  function cancel(){clearTimeout(timer);clearTimeout(heroTimer);animations.forEach(a=>a.cancel());animations=[];}
  function animate(el,frames,options){if(reduced||!el)return;const a=el.animate(frames,options);animations.push(a);return a;}
  function startHero(){if(heroStarted)return;heroStarted=true;if(window.playLanyardHeroEntrance)window.playLanyardHeroEntrance();}
  function finish(route='lihf'){
   if(state==='finished'||run!==generation)return;
   state='finished';cancel();intro.classList.remove('fi-leaving');intro.style.display='none';intro.setAttribute('aria-hidden','true');document.body.style.overflow=previousOverflow;
   if(route==='beerlao'){location.href='beerlao.html';return;}
   startHero();
   window.scrollTo({top:0,left:0,behavior:'instant'});
   if(route==='highlight'&&typeof window.openTvPopup==='function')window.openTvPopup();
   else {const brand=document.querySelector('#main-nav .nav__brand');if(brand)brand.focus({preventScroll:true});}
  }
  function choose(route){
   if(state!=='ready')return;state='leaving';cancel();
   routes.forEach(el=>{if(el.tagName==='BUTTON')el.disabled=true;el.setAttribute('aria-disabled','true');});
   status.textContent=route==='beerlao'?'ENTERING BEERLAO × LIHF':route==='highlight'?'OPENING THE HIGHLIGHT':'ENTERING LIHF 2026';
   intro.focus({preventScroll:true});
   if(reduced){finish(route);return;}
   intro.classList.add('fi-leaving');
   if(route==='lihf')heroTimer=setTimeout(startHero,420);
   animate(intro.querySelector('.fi-backdrop'),[{opacity:1},{opacity:0}],{duration:500,easing:'ease-out',fill:'forwards'});
   const directions={left:'translateX(-110vw)',right:'translateX(110vw)',up:'translateY(-110vh)',down:'translateY(110vh)'};
   intro.querySelectorAll('.fi-panel').forEach((el,i)=>animate(el,[{transform:'translate(0,0)'},{transform:directions[el.dataset.exit]}],{duration:650,delay:i*45,easing:'cubic-bezier(.7,0,.25,1)',fill:'forwards'}));
   timer=setTimeout(()=>finish(route),1000);
  }
  routes.forEach(el=>el.onclick=e=>{e.preventDefault();choose(el.dataset.introRoute);});
  skip.onclick=()=>finish();intro.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();finish();return;}
   if(e.key==='Tab'){
    const focusable=[...intro.querySelectorAll('a[href],button:not(:disabled)')].filter(el=>el.getAttribute('aria-disabled')!=='true');
    if(!focusable.length){e.preventDefault();return;}
    const first=focusable[0],last=focusable[focusable.length-1],active=document.activeElement;
    if(e.shiftKey&&(active===first||active===intro)){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&(active===last||active===intro)){e.preventDefault();first.focus();}
   }
  };
  intro.focus({preventScroll:true});
  // Lines draw first, then type and the four monochrome characters arrive in beats.
  intro.querySelectorAll('.fi-rule').forEach((el,i)=>animate(el,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:380,delay:100+i*180,easing:'ease-out',fill:'backwards'}));
  const blocks=intro.querySelectorAll('.fi-header,.fi-belt,.fi-details,.fi-edition,.fi-crew-heading,.fi-crew-footer,.fi-routes,.fi-footer');
  blocks.forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,delay:90+i*95,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'}));
  intro.querySelectorAll('.fi-word').forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:140,delay:210+i*115,easing:'ease-out',fill:'backwards'}));
  intro.querySelectorAll('.fi-mascots figure').forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(28px)',clipPath:'inset(100% 0 0 0)'},{opacity:1,transform:'translateY(0)',clipPath:'inset(0 0 0 0)'}],{duration:350,delay:540+i*125,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'}));
  cleanup=()=>{cancel();state='finished';document.body.style.overflow=previousOverflow;};
 };
})();
