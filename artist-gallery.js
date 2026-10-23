(() => {
 const section=document.querySelector('#lao-artists'), artists=window.lihfArtists;
 if(!section||!artists?.length)return;
 const make=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el;};
 const gallery=make('div','kinetic-gallery');gallery.setAttribute('aria-label','Lao artist gallery');
 const stage=make('div','kinetic-stage');gallery.append(stage);
 const backdrop=make('div','artist-adaptive-backdrop');backdrop.setAttribute('aria-hidden','true');const backdropLayers=[make('div','artist-backdrop-layer'),make('div','artist-backdrop-layer')];backdrop.append(...backdropLayers);section.prepend(backdrop);let backdropIndex=-1,backdropSlot=0;
 let active=0, hovered=false, focused=false;
 const dialog=make('dialog','artist-flip-dialog');document.body.append(dialog);
 let opener;
 const close=()=>{dialog.close();dialog.replaceChildren();opener?.focus({preventScroll:true});};
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
 const open=(artist,button)=>{
  opener=button;dialog.replaceChildren();
  const panel=make('div','artist-flip-panel');
  const front=make('div','artist-flip-front');const portrait=make('img','',null);portrait.src=artist.img;portrait.alt=artist.name;front.append(portrait);
  const back=make('div','artist-flip-back');
  const x=make('button','artist-dialog-close','×');x.type='button';x.setAttribute('aria-label','Close artist');x.onclick=close;
  const album=make('img','artist-album',null);album.src=artist.img;album.alt=artist.name+' album artwork';
  const identity=make('div','artist-identity');
  const title=make('h2','',artist.name);title.id='artist-dialog-title';dialog.setAttribute('aria-labelledby',title.id);
  identity.append(make('span','artist-dialog-kicker',artist.genre),title,make('p','artist-members',artist.members));
  const albumHeader=make('div','artist-album-header');albumHeader.append(album,identity);
  back.append(x,albumHeader,make('p','artist-description',artist.style),make('p','artist-description',artist.lyrics),make('h3','artist-track-heading','TOP HITS · ເລືອກຟັງເພງ'));
  const player=make('div','artist-inline-player');
  artist.hits.forEach((track,i)=>{
   const row=make('div','artist-track-row');
   if(track.ytId){
    const play=make('button','artist-track-play');play.type='button';play.setAttribute('aria-label','Play '+track.title);const glyph=make('span','artist-play-circle','▶');glyph.setAttribute('aria-hidden','true');play.append(glyph,make('span','artist-song-title',track.title));
    play.onclick=()=>{
     if(location.protocol==='file:'){player.replaceChildren(make('p','artist-player-message','ເພື່ອຟັງໃນເວັບ ກະລຸນາເປີດຜ່ານ localhost. ຫຼື ກົດ Open in YouTube ຂອງເພງນີ້.'));return;}
     player.replaceChildren();const frame=make('iframe','');frame.title=track.title;frame.allow='autoplay; encrypted-media; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
     frame.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(track.ytId)}?autoplay=1&rel=0&controls=1&playsinline=1&origin=${encodeURIComponent(location.origin)}`;player.append(frame);player.scrollIntoView({behavior:'smooth',block:'nearest'});
     back.querySelectorAll('.artist-track-play').forEach(b=>b.classList.remove('playing'));play.classList.add('playing');
    };row.append(play);const external=make('a','artist-youtube-link','Open in YouTube ↗');external.href='https://www.youtube.com/watch?v='+encodeURIComponent(track.ytId);external.target='_blank';external.rel='noopener';row.append(external);
   }else{const link=make('a','artist-track-play',`↗  ${track.title} · YouTube`);link.href=`https://www.youtube.com/results?search_query=${encodeURIComponent(track.query||artist.name+' '+track.title)}`;link.target='_blank';link.rel='noopener';row.append(link);}
   row.append(make('small','',track.artist));back.append(row);
  });
  back.append(player);panel.append(front,back);dialog.append(panel);const bounds=button.getBoundingClientRect();dialog.style.setProperty('--artist-origin-x',(bounds.left+bounds.width/2-innerWidth/2)+'px');dialog.style.setProperty('--artist-origin-y',(bounds.top+bounds.height/2-innerHeight/2)+'px');const pageX=scrollX,pageY=scrollY;dialog.showModal();x.focus({preventScroll:true});window.scrollTo({left:pageX,top:pageY,behavior:"instant"});
 };
 const cards=artists.map((artist,i)=>{
  const card=make('button','kinetic-card');card.type='button';card.setAttribute('aria-label',artist.name+' · View songs');
  const image=make('img','',null);image.src=artist.img;image.alt=artist.name;
  const caption=make('span','kinetic-caption');caption.append(make('strong','',artist.name),make('small','',artist.genre));
  card.append(image,caption);card.onclick=()=>{active=i;paint();open(artist,card);};stage.append(card);return card;
 });
 const paint=()=>{if(backdropIndex!==active){backdropSlot=1-backdropSlot;const layer=backdropLayers[backdropSlot];layer.style.backgroundImage='url('+JSON.stringify(artists[active].img)+')';layer.classList.add('is-current');backdropLayers[1-backdropSlot].classList.remove('is-current');backdropIndex=active;}const stageWidth=stage.clientWidth;const step=innerWidth<600?185:stageWidth/4.65;stage.style.setProperty('--artist-card-width',innerWidth<600?'215px':(step*1.06)+'px');cards.forEach((card,i)=>{const offset=((i-active+7)%5)-2;card.style.transform=`translateX(calc(-50% + ${offset*step}px)) scale(${offset===0?1:.84})`;card.style.zIndex=offset===0?'3':'1';card.classList.toggle('centered',offset===0);});};
 const controls=make('div','kinetic-controls');
 [-1,1].forEach(direction=>{const b=make('button','',direction<0?'←':'→');b.type='button';b.setAttribute('aria-label',direction<0?'Previous artist':'Next artist');b.onclick=()=>{active=(active+direction+5)%5;paint();};controls.append(b);});
 const pause=make('button','kinetic-pause','Pause');pause.type='button';let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;const updatePause=()=>{pause.textContent=paused?'Play':'Pause';pause.setAttribute('aria-pressed',String(paused));};pause.onclick=()=>{paused=!paused;updatePause();};updatePause();if(!window.lihfLightweight)controls.append(pause);gallery.append(controls);
 section.querySelector('.lao-artists-header').after(gallery);
 gallery.addEventListener('mouseenter',()=>hovered=true);gallery.addEventListener('mouseleave',()=>hovered=false);
 gallery.addEventListener('focusin',()=>focused=true);gallery.addEventListener('focusout',e=>focused=gallery.contains(e.relatedTarget));
 if(!window.lihfLightweight)setInterval(()=>{const r=gallery.getBoundingClientRect();if(!paused&&!hovered&&!focused&&!dialog.open&&!document.hidden&&r.bottom>0&&r.top<innerHeight){active=(active+1)%5;paint();}},2800);
 addEventListener('resize',paint);paint();
})();
