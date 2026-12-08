(()=>{
 let timers=[],animations=[],generation=0,ghost;
 window.initBoomboxIntro=function(){
  const run=++generation;
  timers.forEach(clearTimeout);timers=[];animations.forEach(a=>a.cancel());animations=[];if(ghost)ghost.remove();
  const intro=document.getElementById('page-intro');if(!intro)return;
  const insert=document.getElementById('bb-insert'),play=document.getElementById('bb-play'),status=document.getElementById('bb-status'),crew=intro.querySelector('.bb-mascots');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let state='ready',selected=null;const entrances=[];
  const choices=[...intro.querySelectorAll('.bb-cassette-choice')],slot=intro.querySelector('.bb-selected-tape');
  intro.style.display='flex';intro.style.opacity='1';intro.style.transform='none';intro.setAttribute('aria-hidden','false');intro.classList.remove('bb-loaded','bb-playing','bb-selected','bb-inserting');slot.replaceChildren();choices.forEach(b=>{b.disabled=false;b.classList.remove('bb-case-open','bb-case-empty');b.querySelector('.bb-tape').style.visibility='';b.querySelector('.bb-case').style.transform='none';b.setAttribute('aria-pressed','false');});crew.setAttribute('aria-hidden','true');
  function setStatus(english,lao){
   status.replaceChildren();status.setAttribute('aria-label',english.replace(/\n/g,' ')+' · '+lao.replace(/\n/g,' '));
   [['en',english],['lo',lao]].forEach(([lang,text])=>{const label=document.createElement('span');label.className='bb-lcd-language bb-lcd-'+lang;label.lang=lang;label.setAttribute('aria-hidden','true');label.textContent=text;status.append(label);});
  }
  insert.disabled=true;play.disabled=true;setStatus('CHOOSE A\nCASSETTE','ເລືອກ\nກະແຊັດ');
  if(window.lihfBoombox3D)window.lihfBoombox3D.show();
  const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  function finish(){if(state==='finished')return;state='finished';if(window.lihfBoombox3D)window.lihfBoombox3D.hide();timers.forEach(clearTimeout);animations.forEach(a=>a.cancel());if(ghost)ghost.remove();intro.style.display='none';intro.setAttribute('aria-hidden','true');document.body.style.overflow=previousOverflow;window.scrollTo({top:0,behavior:'instant'});}
  function later(fn,ms){timers.push(setTimeout(()=>{if(run===generation&&state!=='finished')fn();},ms));}
  function animate(el,frames,options){if(reduced)return null;const a=el.animate(frames,options);animations.push(a);return a;}
  document.getElementById('intro-skip-btn').onclick=finish;intro.onclick=null;
  animate(intro.querySelector('.bb-radio'),[{opacity:0,transform:'translateY(55px) scale(.92)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:700,easing:'cubic-bezier(.2,.7,.2,1)'});
  choices.forEach((button,i)=>{
   const lid=button.querySelector('.bb-case-lid');
   if(!lid.querySelector('.bb-case-art')){
    const art=document.createElement('span');art.className='bb-case-art';
    const title=button.querySelector('.bb-tape-label').cloneNode(true);title.className='bb-case-title';
    const pattern=document.createElement('span');pattern.className='bb-case-pattern';
    const edition=button.querySelector('.bb-tape-label img').cloneNode(true);edition.className='bb-case-edition';edition.alt=button.dataset.tape==='beerlao'?'Lao Brewery / Beerlao':'LIHF';edition.draggable=false;
    const spine=document.createElement('span');spine.className='bb-case-spine';spine.textContent=button.querySelector('.bb-tape-label b').textContent+' · SIDE A';
    art.append(pattern,title,edition,spine);lid.append(art);
   }
   const entry=animate(button,[{opacity:0,transform:'perspective(900px) translate3d(75px,30px,-160px) rotateY(-35deg) rotateZ(8deg)'},{opacity:1,transform:'perspective(900px) translate3d(0,0,0) rotateY(0deg) rotateZ(0deg)'}],{duration:800,delay:120+i*130,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
   if(entry)entrances.push(entry);
  });
  choices.forEach(button=>button.onclick=async()=>{
   if(button.dataset.suppressClick==='true'){delete button.dataset.suppressClick;return;}
   if(state!=='ready')return;
   entrances.forEach(a=>a.cancel());
   button.querySelector('.bb-case').style.transform='none';
   state='inserting';selected=button.dataset.tape;slot.dataset.tape=selected;
   choices.forEach(b=>{b.disabled=true;b.setAttribute('aria-pressed',String(b===button));});
   const source=button.querySelector('.bb-tape');
   button.classList.add('bb-case-open');
   setStatus('OPENING\nCASE','ກຳລັງເປີດ\nຕະລັບ');
   if(!reduced){
    const opening=animate(button.querySelector('.bb-case-lid'),[{transform:'rotateX(0deg)'},{transform:'rotateX(115deg)'}],{duration:360,easing:'ease-out',fill:'forwards'});
    try{await opening.finished;}catch{return;}
    if(run!==generation||state==='finished')return;
   }
   const start=source.getBoundingClientRect();
   slot.replaceChildren(source.cloneNode(true));intro.classList.add('bb-selected','bb-inserting');setStatus('INSERTING\nCASSETTE','ກຳລັງໃສ່\nກະແຊັດ');
   const target=slot.querySelector('.bb-tape').getBoundingClientRect();
   source.style.visibility='hidden';button.classList.add('bb-case-empty');
   if(!reduced){
    ghost=source.cloneNode(true);ghost.style.visibility='visible';ghost.classList.add('bb-flying-tape');ghost.dataset.tape=selected;intro.append(ghost);
    Object.assign(ghost.style,{position:'fixed',left:start.left+'px',top:start.top+'px',width:start.width+'px',height:start.height+'px',margin:'0',zIndex:'10',pointerEvents:'none',transformOrigin:'top left'});
    const dx=target.left-start.left,dy=target.top-start.top,sx=target.width/start.width,sy=target.height/start.height;
    const flight=animate(ghost,[{transform:'translate(0,0) rotate(0deg) scale(1)'},{transform:'perspective(850px) translate3d(-12px,-40px,65px) rotateY(-25deg) rotateX(12deg) rotateZ(-6deg) scale(1.06)',offset:.22},{transform:`translate(${dx*.5}px,${dy*.5-45}px) perspective(850px) rotateY(22deg) rotateX(-10deg) rotateZ(-12deg) scale(${(1+sx)/2},${(1+sy)/2})`,offset:.5},{transform:`translate(${dx}px,${dy}px) rotate(0deg) scale(${sx},${sy})`}],{duration:1150,easing:'cubic-bezier(.25,.6,.3,1)',fill:'forwards'});
    try{await flight.finished;}catch{return;}
    if(run!==generation||state==='finished')return;
    ghost.remove();ghost=null;
   }
   intro.classList.remove('bb-inserting');intro.classList.add('bb-loaded');
   animate(intro.querySelector('.bb-door'),[{transform:'perspective(900px) rotateX(42deg)'},{transform:'perspective(900px) rotateX(0deg)'}],{duration:400,easing:'ease-out'});
   later(()=>{state='loaded';play.disabled=false;play.onclick();},reduced?0:400);
  });
  choices.forEach(button=>{
   const tape=button.querySelector('.bb-case');let dragging=false,startX=0,startY=0,moved=0,rotation=0;
   tape.style.transform='none';
   button.onpointerdown=e=>{if(state!=='ready'||e.button!==0)return;dragging=true;startX=e.clientX;startY=e.clientY;moved=0;button.setPointerCapture(e.pointerId);};
   button.onpointermove=e=>{if(!dragging)return;const dx=e.clientX-startX,dy=e.clientY-startY;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved>6)tape.style.transform=`perspective(700px) rotateY(${rotation+dx*.8}deg) rotateX(${-dy*.35}deg)`;};
   button.onpointerup=e=>{if(!dragging)return;dragging=false;if(moved>6){rotation+=(e.clientX-startX)*.8;button.dataset.suppressClick='true';later(()=>delete button.dataset.suppressClick,250);}if(button.hasPointerCapture(e.pointerId))button.releasePointerCapture(e.pointerId);};
   button.onpointercancel=()=>{dragging=false;};
  });
  insert.onclick=null;
  play.onclick=()=>{if(state!=='loaded')return;state='playing';if(window.lihfBoombox3D)window.lihfBoombox3D.spin();intro.classList.add('bb-playing');play.disabled=true;setStatus('LIHF 2027\nLET’S GO','ມ່ວນໄປ\nນຳກັນ');
   intro.querySelectorAll('.bb-cone img').forEach(el=>animate(el,[{transform:'rotate(0)'},{transform:'rotate(720deg)'}],{duration:2200,easing:'cubic-bezier(.3,0,.2,1)'}));
   later(()=>{crew.setAttribute('aria-hidden','false');crew.querySelectorAll('img').forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(100px) scale(.6)'},{opacity:1,transform:'translateY(-12px) scale(1.03)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:700,delay:i*130,fill:'both',easing:'ease-out'}));},reduced?0:600);
   later(()=>{animate(intro,[{opacity:1},{opacity:0}],{duration:350,fill:'forwards'});later(()=>{finish();if(selected==='beerlao')location.href='beerlao.html';else if(selected==='highlight'&&typeof window.openTvPopup==='function')window.openTvPopup();},reduced?0:360);},reduced?1200:3100);
  };
  intro.onkeydown=e=>{if(e.key==='Escape')finish();};
 };
})();
