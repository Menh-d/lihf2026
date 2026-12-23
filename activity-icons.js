(() => {
 const section=document.querySelector('#battles, .acc-section[data-acc="battles"]');
 if(!section)return;
 const cards=[...section.querySelectorAll('.notched-activities-grid .notched-card')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const timers=new Map();
 cards.forEach((card,i)=>{
  const cover=document.createElement('div');cover.className='activity-icon-intro';cover.setAttribute('aria-hidden','true');
  const img=document.createElement('img');img.src=card.dataset.icon||`assets/activity-icons/activity-${card.dataset.actId||i}.png`;img.alt='';img.decoding='async';
  cover.append(img);card.append(cover);card.classList.add('has-activity-icon');
 });
 const banner=section.querySelector('.acc-banner');
 const opened=()=>!banner || banner.classList.contains('is-open');
 const reveal=card=>{
  if(!opened()||timers.has(card)||card.classList.contains('activity-revealed'))return;
  const icon=card.querySelector('.activity-icon-intro img');
  const ready=icon.decode?icon.decode().catch(()=>{}):Promise.resolve();
  const token={};timers.set(card,token);
  ready.then(()=>{
   if(timers.get(card)!==token||!opened())return;
   card.classList.add('activity-icon-visible');
   token.id=setTimeout(()=>{card.classList.add('activity-revealed');timers.delete(card);},reduced?0:1050);
  });
 };
 const check=()=>{
  if(!opened()){
   timers.forEach(t=>clearTimeout(t.id));timers.clear();
   cards.forEach(c=>c.classList.remove('activity-revealed','activity-icon-visible'));return;
  }
  cards.forEach(card=>{const r=card.getBoundingClientRect();if(r.top<innerHeight-35&&r.bottom>65)reveal(card);});
 };
 if(banner) new MutationObserver(check).observe(banner,{attributes:true,attributeFilter:['class']});
 const observer=new IntersectionObserver(()=>check(),{threshold:0});cards.forEach(card=>observer.observe(card));
 cards.forEach(card=>{
  /* A direct click skips the intro so existing detail interactions stay immediate. */
  card.addEventListener('pointerdown',()=>card.classList.add('activity-revealed'),{passive:true});
 });
 check();
})();
