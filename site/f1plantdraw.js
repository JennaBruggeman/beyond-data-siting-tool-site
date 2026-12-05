 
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
 
const yn0=v=>Math.round(+v||0).toLocaleString('en-CA');
function yardDrawn(Y){ const d=Y&&Y.draw&&+Y.draw.m2; return d>0?d:null; }
function yardPct(Y,m){ if(!Y||!(+Y.area>0)||!(+m>0)) return null; const fmt=p=>p<10?Math.round(p*10)/10:Math.round(p);
  if(+Y.lotM2>0) return fmt(m/Y.lotM2*100);    
  if(Y.pctOfLot==null||!(+Y.pctOfLot>0)) return null; const imp=+Y.area/(+Y.pctOfLot/100), L1=+(window.BD&&BD.S&&BD.S.sel&&BD.S.sel.lotArea)||0;
  if(L1>0&&Math.abs(imp-L1)/L1<=0.03) return fmt(m/L1*100);    
  const p=m/Y.area*Y.pctOfLot; return String(Y.pctOfLot).includes('.')?Math.round(p*10)/10:Math.round(p); }
function yardTxt(Y,o){ o=o||{}; if(!Y||!(+Y.area>0)) return ''; const d=yardDrawn(Y), m=d||+Y.area, p=o.pct!==false?yardPct(Y,m):null, pc=p!=null?p+' % of the lot':'';
  return `${yn0(m)} m\u00b2${o.short?'':d?', as drawn with service clearances':', the layout’s stored figure (clearances not drawn)'}${pc?(o.sep||' \u00b7 ')+pc:''}`; }
BD.yardTxt=yardTxt; BD.yardDrawn=yardDrawn; BD.yardPct=yardPct; BD.yardDrawnM2=()=>null; BD.yardBig=yardDrawn;    
BD.f1plantdraw={apply,load};
})();
