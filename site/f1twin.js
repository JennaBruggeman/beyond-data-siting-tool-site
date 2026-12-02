 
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
BD.f1twin={hdOnly,fitsHD,HD_ONLY_LINE,HD_DRAWN_LINE,mode:()=>MODE,on:()=>MODE==='lc30',set,load,loaded,get,has,LINE,RACK_SRC,HALL_SRC,CDU_SRC,HEAT_SRC,COP_SRC};
})();
