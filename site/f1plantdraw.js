 
(function(){
const BD=window.BD=window.BD||{};
let PD=null; const load=()=>PD||(PD=window.fetch.call(window,(BD.ASSET_BASE||'')+'f1/plantdraw_van.json').then(r=>r.ok?r.json():null).then(j=>j&&j.layouts||{}).catch(()=>({})));
function apply(D,M){ if(!D||!Array.isArray(D.plans)||!M) return D;
  for(const p of D.plans){ const e=M[p.id]; if(!e) continue;
    for(const u of p.plant||[]){ const r=e.u&&e.u[u.id]; if(Array.isArray(r)&&r.length===4&&!u.rectStored){ u.rectStored=u.rect; u.rect=r.slice(); } }
    if(Array.isArray(e.y)&&e.y.length&&p.yard&&!p.yard.ringsStored){ p.yard.ringsStored=p.yard.rings; p.yard.rings=e.y; }
    p.plantDrawn=true; }
  return D; }
const F=window.fetch;
window.fetch=function(input,init){ const url=typeof input==='string'?input:(input&&input.url)||''; const pr=F.apply(this,arguments);
  if(!/f1\/plans\/van_\d+\.json(\?|$)/.test(url)) return pr;
  return pr.then(async res=>{ if(!res.ok) return res; try{ const [j,M]=await Promise.all([res.clone().json(),load()]); const out=apply(j,M); return new Response(JSON.stringify(out),{status:res.status,statusText:res.statusText,headers:{'Content-Type':'application/json'}}); }catch(e){ return res; } }); };
BD.f1plantdraw={apply,load};
})();
