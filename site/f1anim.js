 
(function(){
const BD=window.BD=window.BD||{};
const A=BD.anim=BD.anim||{_reg:{}};
A._reg=A._reg||{}; A.register=function(n,f){ this._reg[n]=f; };
const AB=()=>BD.ASSET_BASE||'';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduced=()=>{ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
const phone=()=>{ try{ return matchMedia('(max-width:760px)').matches; }catch(e){ return false; } };
const script=src=>new Promise((ok,no)=>{ const s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=()=>no(new Error('load '+src)); document.head.appendChild(s); });
let THREEP=null; const three=()=>THREEP||(THREEP=window.THREE?Promise.resolve(window.THREE):script('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js').then(()=>window.THREE));
let KITP=null; const kit=()=>KITP||(KITP=BD.kit?Promise.resolve(BD.kit):script(AB()+'kit3d.js').then(()=>BD.kit));
const JS={}; const piece=n=>JS[n]||(JS[n]=A._reg[n]?Promise.resolve(A._reg[n]):script(`${AB()}f1/anim/${n}/${n}.js`).then(()=>A._reg[n]));
const meta=n=>fetch(`${AB()}f1/anim/${n}/${n}.json`).then(r=>r.ok?r.json():null).catch(()=>null);

 
async function slot(el){ const n=el.dataset.anim; if(!n||el.dataset.ready) return; el.dataset.ready='1'; const M=await meta(n)||{}; const S=M.steps||[];
  el.classList.add('an'); el.innerHTML=`<div class="an-stage"><img class="an-still" src="${AB()}f1/anim/${esc(n)}/${esc(n)}_still.png" alt="${esc(M.alt||M.title||'')}" loading="lazy"></div>
    <p class="an-cap" aria-live="polite"></p>
    <ol class="an-list">${S.map(s=>`<li>${esc(s.caption)}</li>`).join('')}</ol>
    <div class="an-bar"><button type="button" class="an-rep" hidden>Replay</button></div>`;
  const live=!reduced(); el.classList.toggle('an-static',!live); if(!live) return;    
  const stage=el.querySelector('.an-stage'), cap=el.querySelector('.an-cap'), rep=el.querySelector('.an-rep');
  let P=null, loading=null, vis=false;
  const onStep=(i,s)=>{ const t=(s&&s.caption)||(S[i]&&S[i].caption)||''; if(cap.textContent!==t) cap.textContent=t;
  };    
  const trimCap=()=>{ const sv=stage.querySelector(':scope>svg'); if(!sv||sv.dataset.trim) return; const g=sv.querySelector('g.cap'), r=sv.querySelector('defs clipPath rect'); if(!g||!r) return;
    const vb=(sv.getAttribute('viewBox')||'').split(/[ ,]+/).map(Number); if(vb.length!==4||vb.some(isNaN)) return; let y0=+r.getAttribute('y'); if(!(y0>0)) return;
    try{ const L=sv.querySelector('g.lab'); if(L){ const b=L.getBBox(); if(b&&b.height>0) y0=Math.min(y0,b.y); } }catch(e){}
    y0=Math.max(0,y0-8); sv.dataset.trim='1'; sv.setAttribute('viewBox',`${vb[0]} ${(vb[1]+y0).toFixed(1)} ${vb[2]} ${(vb[3]-y0).toFixed(1)}`); };
  new MutationObserver(()=>trimCap()).observe(stage,{childList:true});
  const load=()=>loading||(loading=(async()=>{ const F=await piece(n); if(!F) throw new Error('piece '+n+' did not register');
      const uses3d=/THREE|\bkit\b/.test(String(F.mount||''));     const [T,K]=uses3d?await Promise.all([three(),kit()]):[null,null];
      P=F; stage.querySelector('.an-still').style.display='none'; stage.classList.add('an-live'); P.mount(stage,{THREE:T,kit:K,tokens:BD.TOK||{},reduced:false,onStep}); rep.hidden=false; if(S[0]) onStep(0,S[0]); return P; })().catch(e=>{ console.warn('anim',n,e); el.classList.add('an-static'); }));
  rep.addEventListener('click',()=>{ if(P){ P.replay(); } });
  const io=new IntersectionObserver(es=>es.forEach(e=>{ const r=e.intersectionRatio; if(r>=0.4){ vis=true; load().then(()=>{ if(vis&&P) P.play(); }); } else if(r<0.1){ vis=false; if(P) P.stop(); } }),{threshold:[0,0.1,0.4]});    
  io.observe(el);
   
  const pre=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ pre.disconnect(); piece(n).catch(()=>{}); } },{rootMargin:'600px 0px'}); pre.observe(el); }

function mountAll(root){ (root||document).querySelectorAll('[data-anim]').forEach(el=>{ slot(el).catch(e=>console.warn('anim slot',e)); }); }
const CSS=`.an{margin:0}.an-stage{position:relative;background:var(--bd-ground,#F4F6FA);aspect-ratio:16/9;overflow:hidden}.an-stage canvas{display:block;width:100%!important;height:auto!important}.an-stage.an-live{aspect-ratio:auto;overflow:visible;background:none}.an-stage.an-live>svg{display:block;width:100%;height:auto}
.an-still{display:block;width:100%;height:100%;object-fit:contain}
.an-cap{font-family:var(--bd-font,"IBM Plex Sans",sans-serif);font-size:23px;line-height:1.35;color:var(--bd-ink,#1E2A47);min-height:2.7em;margin:14px 0 6px;max-width:44ch}
.an-list{display:none;margin:12px 0 0;padding-left:1.4em;font-size:18px;line-height:1.45;color:var(--bd-ink,#1E2A47)}.an-list li{margin:0 0 6px}
.an-stage.an-live>svg g.cap{display:none}   
.an-cap.an-cap-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;margin:0;min-height:0}.an-static .an-cap,.an-static .an-bar{display:none}.an-static .an-list{display:block}
.an-bar{display:flex;gap:10px}.an-rep{font:inherit;font-size:14px;color:var(--bd-ink,#1E2A47);background:#fff;border:1.5px solid var(--bd-rule,#D6DEEB);border-radius:999px;padding:8px 18px;min-height:40px;cursor:pointer}
@media (max-width:760px){ .an-cap{font-size:18px} }`;
(function(){ try{ const s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s); }catch(e){} })();
A.mountAll=mountAll; A.slot=slot;
})();
