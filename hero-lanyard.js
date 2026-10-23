/* One finite entrance, synchronized with the festival intro's sliding panels. */
(()=>{
 let animations=[];
 function cancel(){animations.forEach(a=>a.cancel());animations=[];}
 window.prepareLanyardHero=function(){
  cancel();document.querySelector('#hero')?.classList.add('lh-awaiting');document.querySelector('#main-nav')?.classList.add('lh-awaiting');
  window.syncLanyardPhotos?.();
 };
 window.playLanyardHeroEntrance=function(){
  cancel();const hero=document.querySelector('#hero'),nav=document.querySelector('#main-nav');
  const tv=document.getElementById('floating-tv-launcher'),toggle=document.getElementById('tv-size-toggle');
  if(tv&&!tv.dataset.lanyardDocked){
   tv.dataset.lanyardDocked='true';
   if(!tv.classList.contains('tv-minimized')){
    tv.classList.add('tv-minimized');
    if(toggle){toggle.textContent='+';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Restore TV');}
   }
  }
  hero?.classList.remove('lh-awaiting');nav?.classList.remove('lh-awaiting');
  window.syncLanyardPhotos?.();
  if(!hero||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  function animate(el,frames,options){if(!el)return;const a=el.animate(frames,{fill:'backwards',...options});animations.push(a);}
  animate(nav,[{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,delay:130,easing:'ease-out'});
  hero.querySelectorAll('[data-hero-ribbon]').forEach((el,i)=>{
   animate(el,[{transform:`translateX(${i?110:-110}vw)`},{transform:'translateX(0)'}],{duration:650,delay:i*130,easing:'cubic-bezier(.2,.7,.2,1)'});
   animate(el.querySelector('.lh-ribbon-content'),[{opacity:0},{opacity:1}],{duration:230,delay:300+i*160});
  });
  hero.querySelectorAll('[data-hero-reveal]').forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,delay:250+i*70,easing:'ease-out'}));
 };
})();

/* Two photo layers only. Stop work offscreen, behind the intro and in hidden tabs. */
(()=>{
 function setup(){
  const hero=document.getElementById('hero');
  const layers=[...document.querySelectorAll('#hero .lh-photo-bg>img')];
  if(!hero||layers.length!==2)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,running=false,timer=null,active=0,index=1,generation=0,blends=[];
  const pans=layers.map((img,i)=>{
   const animation=img.animate([{transform:`translateX(${i?-2:2}%)`},{transform:`translateX(${i?2:-2}%)`}],{duration:20000,iterations:Infinity,direction:'alternate',easing:'linear'});
   animation.pause();return animation;
  });
  function schedule(){clearTimeout(timer);if(running&&!blends.length)timer=setTimeout(next,9000);}
  async function next(){
   timer=null;const run=generation,incoming=1-active,img=layers[incoming],nextIndex=index%16+1;
   img.src=`assets/hero/hero_bg_${nextIndex}.jpg`;
   try{await img.decode();}catch{if(run===generation){index=nextIndex;schedule();}return;}
   if(!running||run!==generation)return;
   const outgoing=active;active=incoming;index=nextIndex;
   const fadeIn=img.animate([{opacity:0},{opacity:1}],{duration:1800,fill:'forwards',easing:'ease-in-out'});
   const fadeOut=layers[outgoing].animate([{opacity:1},{opacity:0}],{duration:1800,fill:'forwards',easing:'ease-in-out'});
   blends=[fadeIn,fadeOut];
   fadeIn.onfinish=()=>{
    layers[active].style.opacity='1';layers[1-active].style.opacity='0';
    blends.forEach(a=>a.cancel());blends=[];schedule();
   };
  }
  window.syncLanyardPhotos=()=>{
   const shouldRun=visible&&!document.hidden&&!reduced.matches&&!hero.classList.contains('lh-awaiting');
   if(shouldRun===running)return;
   running=shouldRun;generation++;
   pans.forEach(a=>running?a.play():a.pause());
   if(running)schedule();
   else{clearTimeout(timer);timer=null;blends.forEach(a=>a.cancel());blends=[];layers[active].style.opacity='1';layers[1-active].style.opacity='0';}
  };
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;window.syncLanyardPhotos();},{threshold:0});
  observer.observe(hero);
  document.addEventListener('visibilitychange',window.syncLanyardPhotos);
  reduced.addEventListener('change',window.syncLanyardPhotos);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
