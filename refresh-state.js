(()=>{
 const key='lihf-preview-position';
 const save=()=>{try{sessionStorage.setItem(key,JSON.stringify({y:scrollY,open:[...document.querySelectorAll('.acc-section')].filter(s=>s.querySelector('.acc-banner.is-open')).map(s=>s.dataset.acc)}));}catch{}};
 window.addEventListener('pagehide',save);window.addEventListener('beforeunload',save);
 if(!window.lihfRefreshRestore)return;
 let state;try{state=JSON.parse(sessionStorage.getItem(key));}catch{}
 if(!state)return;
 const restore=()=>{
 document.querySelectorAll('.acc-section').forEach(s=>{const open=state.open.includes(s.dataset.acc);s.querySelector('.acc-banner')?.classList.toggle('is-open',open);s.querySelector('.acc-body')?.classList.toggle('is-open',open);s.querySelector('.acc-banner')?.setAttribute('aria-expanded',String(open));});
 window.scrollTo({top:state.y,behavior:'instant'});
 };
 requestAnimationFrame(restore);window.addEventListener('load',()=>{restore();setTimeout(restore,350);},{once:true});
})();
