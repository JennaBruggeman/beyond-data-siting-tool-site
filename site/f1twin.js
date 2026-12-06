 
(function(){
const BD=window.BD=window.BD||{};
let MODE='avg'; try{ if(localStorage.getItem('bd-rack')==='lc30') MODE='lc30'; }catch(e){}
const C={}, P={};
const city=c=>(c||(BD.S&&BD.S.city)||'van')==='edm'?'edm':'van';
function load(c){ c=city(c); if(C[c]) return Promise.resolve(C[c]); if(P[c]) return P[c];
  P[c]=fetch('data/twins_'+c+'.json').then(r=>r.ok?r.json():null).then(j=>(C[c]=(j&&j.twins)||{})).catch(()=>(C[c]={})); return P[c]; }
const has=(id,c)=>{ const T=C[city(c)]; return !!(T&&id&&T[id]); };
const loaded=c=>!!C[city(c)];
async function get(id,c){ if(!id) return null; const T=await load(c); return T[id]||null; }
function set(m){ const v=m==='lc30'?'lc30':'avg'; if(v===MODE) return; MODE=v; try{ localStorage.setItem('bd-rack',MODE); }catch(e){} document.dispatchEvent(new CustomEvent('bd:twin',{detail:MODE})); }
 
const LINE='The 30 kW twin is the same building with a smaller data hall: liquid-cooled racks need far less floor, and the rest of the old hall is freed.';
const RACK_SRC='Power per rack, about 30 kW (new-build, liquid-cooled): the low end of the Bryden Wood 2025 hyperscale range of 30–60 kW (industry report; a claim, trust 50).';
const HALL_SRC='Data-hall floor for liquid-cooled racks, 150 m² per MW: Schneider Electric reference design RD99, 3,818 kW of IT on 574 m² of IT floor (maker claim, trust 50).';
const CDU_SRC='Coolant distribution units: Motivair MCDU-50, 1,516 kW each, one spare (N+1), 0.91 × 1.57 m plus a 1.1 m aisle in front (maker claim, trust 50; the aisle is the tool’s allowance, not sourced).';
const HEAT_SRC='Liquid-cooled heat at 35–40 °C: NREL ESIF data centre, Aug 2019 (24 °C supply, 35–40 °C return used to heat offices and labs; government lab report, trust 70).';
const COP_SRC='Heat pump COP 4.5: capped at the best figure from working plants (the tool’s register).';
 
const hdOnly=p=>!!(p&&(p.highDensityOnly||p.noAirBase||/_r30$/.test(String(p.id||p.plan||'').replace(/^lib_/,''))));
const fitsHD=p=>!!p&&(hdOnly(p)||has(String(p.id||p.plan||'').replace(/^lib_/,''),p.city));
const HD_ONLY_LINE='Only a high-density version fits here: this layout is drawn for 30 kW liquid-cooled racks, and no air-cooled version of it fits this lot.', HD_DRAWN_LINE='This layout is drawn for 30 kW liquid-cooled racks from the start: no air-cooled version of it fits this lot.';
 
const now=(id,c)=>{ if(MODE!=='lc30'||!id) return null; const T=C[city(c)]; return T&&T[String(id).replace(/^lib_/,'')]||null; };
const n0=v=>Math.round(+v||0).toLocaleString('en-CA');
const figs=t=>t?[[+t.hallM2||0,'data hall, 30 kW twin'],[(+t.freedPublicM2||0)+(+t.freedStorageM2||0),'floor freed from the hall'],[+t.freedPublicM2||0,'of it public flex']].filter(q=>Math.round(q[0])>0).map(q=>[`${n0(q[0])} m²`,q[1]]):[];
 
let TCP=null; const TC={}; const cardsLoad=()=>TCP||(TCP=fetch('data/twin_cards.json').then(r=>r.ok?r.json():null).then(j=>{ (j&&j.rows||[]).forEach(r=>{ if(r&&r.id) TC[r.id]=r; }); return TC; }).catch(()=>TC));
const card=id=>{ if(MODE!=='lc30'||!id) return null; return TC[String(id).replace(/^lib_/,'')]||null; };
 
const keyLines=(id,total,pubColour)=>{ const t=card(id); if(!t||!(+total>0)) return null; const p=v=>+((+v||0)/total*100).toFixed(1), sw=c=>`<svg width="12" height="12" aria-hidden="true"><rect x=".5" y=".5" width="11" height="11" rx="2" fill="${c}" stroke="rgba(30,42,71,.35)"/></svg>`;
  const up=[t.stairUpM2,t.stairCarriedUpM2,t.publicCoreUpM2].map(Number).find(v=>isFinite(v));    
  const ss=t.secondStair?(+t.freedM2||0)-(+t.freedPublicM2||0)-(+t.freedStorageM2||0):0;    
  return { hallPct:p(t.hallM2), html:[+t.freedPublicM2>0?`<span class="f1m-lg">${sw(pubColour||'#F28C38')}Public flex, freed from the hall by the 30 kW twin ${p(t.freedPublicM2).toFixed(1)} %</span>`:'',+t.freedStorageM2>0?`<span class="f1m-lg">${sw('#E3E6EB')}Storage, freed from the hall by the 30 kW twin ${p(t.freedStorageM2).toFixed(1)} %</span>`:'',ss>0.05?`<span class="f1m-lg">${sw('#8E949C')}Second public stair, cut from the freed floor, ${Math.round(ss).toLocaleString('en-CA')} m², ${p(ss).toFixed(1)} %</span>`:'',up>0?`<span class="f1m-lg">${sw('#8E949C')}Public stair carried up, ${Math.round(up).toLocaleString('en-CA')} m², ${p(up).toFixed(1)} %</span>`:''].join('') }; };
BD.f1twin={now,figs,cardsLoad,card,keyLines,hdOnly,fitsHD,HD_ONLY_LINE,HD_DRAWN_LINE,mode:()=>MODE,on:()=>MODE==='lc30',set,load,loaded,get,has,LINE,RACK_SRC,HALL_SRC,CDU_SRC,HEAT_SRC,COP_SRC};
})();
