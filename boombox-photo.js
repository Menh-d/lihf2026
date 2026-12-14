(()=>{
 let stage,entrance,spins=[];
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Keep the intro controller API; the stereo is now a photographic cutout.
 window.lihfBoombox3D={
  show(){
   const intro=document.getElementById('page-intro');if(!intro)return;
   if(!stage){
    stage=document.createElement('div');stage.className='bb-model-stage bb-photo-stage';stage.setAttribute('aria-label','Vintage silver LIHF boombox');
    const photo=document.createElement('img');photo.className='bb-photo';photo.src='assets/boombox/boombox-photo.png';photo.alt='Silver vintage boombox with black speaker grilles';photo.draggable=false;
    stage.append(photo);
    const radio=intro.querySelector('.bb-radio');radio.before(stage);stage.append(radio.querySelector('.bb-center'));radio.style.display='none';
    ['left','right'].forEach(side=>{const disc=document.createElement('span');disc.className='bb-photo-emblem bb-photo-emblem-'+side;const logo=document.createElement('img');logo.src='assets/logo.png?v=2027';logo.alt='LIHF 2027';logo.draggable=false;disc.append(logo);stage.append(disc);});
    const tuner=document.createElement('div');tuner.className='bb-photo-date';tuner.innerHTML='<strong>23–24 JANUARY 2027</strong><span>KHUA DIN MARKET · ZONE D-E · VIENTIANE</span>';stage.append(tuner);
    const prompt=document.createElement('div');prompt.className='bb-photo-prompt';prompt.append(document.getElementById('bb-status'));stage.append(prompt);
   }
   intro.classList.add('bb-has-model','bb-has-photo');
   entrance?.cancel();spins.forEach(a=>a.cancel());
   if(!reduced())entrance=stage.animate([{opacity:0,transform:'perspective(1200px) translate3d(0,40px,-90px) rotateX(7deg) scale(.94)'},{opacity:1,transform:'perspective(1200px) translate3d(0,0,0) rotateX(0deg) scale(1)'}],{duration:850,easing:'cubic-bezier(.2,.7,.2,1)'});
  },
  spin(){if(reduced()||!stage)return;spins=Array.from(stage.querySelectorAll('.bb-photo-emblem'),disc=>disc.animate([{transform:'rotate(0deg)'},{transform:'rotate(720deg)'}],{duration:2200,easing:'cubic-bezier(.3,0,.2,1)'}));},
  hide(){entrance?.cancel();spins.forEach(a=>a.cancel());spins=[];}
 };
})();
