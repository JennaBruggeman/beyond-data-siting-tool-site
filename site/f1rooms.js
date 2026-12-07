 
(function(){
'use strict';
const BD=window.BD=window.BD||{};
const INK='#1E2A47', INK2='#4A5672', INK3='#6B7590';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n0=v=>Math.round(+v||0).toLocaleString('en-CA');
const J={}; const get=u=>J[u]||(J[u]=fetch((BD.ASSET_BASE||'')+u).then(r=>r.ok?r.json():null).catch(()=>null));
let ROOMTYP=null; const col=z=>BD.f1mass&&BD.f1mass.colour?BD.f1mass.colour(z,ROOMTYP):'#C3CAD6';    
const pub=t=>BD.f1cards&&BD.f1cards.pubFull?BD.f1cards.pubFull(String(t||'')):String(t||'');
async function record(id){ if(!id||/\s/.test(String(id))) return null;     const k=String(id).split('_')[0].replace(/^L/,''); const D=await get(`f1/rooms/${k}.json`); const R=D&&(D.plans||[]).find(p=>p.id===id)||null; if(R) await drawnGeo(R,id); return R; }
 
async function planOf(id){ const k=String(id).split('_')[0]; let p=null; if(/^\d+$/.test(k)&&!(window.BD&&BD.S&&BD.S.city==='edm')){     const D=await get(`f1/plans/van_${k}.json`); p=D&&(D.plans||[]).find(q=>q.id===id)||null; }
  if(!p){ const L=await get('data/library.json'); p=L&&(L.plans||[]).find(q=>q.id===id)||null; } return p; }
const nR=q=>[Math.min(q[0],q[1]),Math.max(q[0],q[1]),Math.min(q[2],q[3]),Math.max(q[2],q[3])], aR=q=>(q[1]-q[0])*(q[3]-q[2]), oR=(a,b)=>Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[2],b[2]));
function geoRooms(p,zone,label){ const M={}; (p.storeys||[]).forEach((s,i)=>{ const ZR=(s.zones||[]).filter(z=>z.zone===zone).flatMap(z=>(z.rects||[]).map(nR)); if(!ZR.length) return; const Q=[];
    for(const r of s.rooms||[]){ const nm=String(r.name||'').split(' (nothing above)').join('').trim(); if(!nm||nm.toLowerCase()===String(label||'').toLowerCase()) continue; const RR=(r.rects||[]).map(nR), ra=RR.reduce((t,q)=>t+aR(q),0); if(!(ra>0)) continue;
      const o=RR.reduce((t,q)=>t+ZR.reduce((u,z)=>u+oR(q,z),0),0); if(o<1||o<ra*0.5) continue; Q.push({nm,RR}); }
     
    const st=+s.st||i+1, X=[...new Set([...ZR,...Q.flatMap(c=>c.RR)].flatMap(q=>[q[0],q[1]]))].sort((a,b)=>a-b), Y=[...new Set([...ZR,...Q.flatMap(c=>c.RR)].flatMap(q=>[q[2],q[3]]))].sort((a,b)=>a-b), inn=(R,x,y)=>R.some(q=>x>q[0]&&x<q[1]&&y>q[2]&&y<q[3]);
    for(let xi=0;xi<X.length-1;xi++) for(let yi=0;yi<Y.length-1;yi++){ const cx=(X[xi]+X[xi+1])/2, cy=(Y[yi]+Y[yi+1])/2; if(!inn(ZR,cx,cy)) continue; const c=Q.find(c=>inn(c.RR,cx,cy)); if(!c) continue;
      const e=M[c.nm]||(M[c.nm]={name:c.nm,m2:0,storeys:[]}); e.m2+=(X[xi+1]-X[xi])*(Y[yi+1]-Y[yi]); if(!e.storeys.includes(st)) e.storeys.push(st); } });
  return Object.values(M).map(e=>Object.assign(e,{m2:Math.round(e.m2*10)/10})).filter(e=>e.m2>0); }
async function drawnGeo(R,id){ if(R._geo) return; R._geo=1; let p=null; try{ p=await planOf(id); }catch(e){} if(!p) return;
  for(const z of R.zones||[]) if(/^public-/.test(z.zone)){ z.planRooms=geoRooms(p,z.zone,z.label||(z.zone==='public-support'?'Public support':z.zone==='public-program'?'Public program':''));
    const zA=(p.storeys||[]).reduce((t,s)=>t+(s.zones||[]).filter(q=>q.zone===z.zone).reduce((u,q)=>u+(+q.area||0),0),0); if(zA>0){ const d=Math.round((zA-(+z.area||0))*100)/100, g=(z.rooms||[]).find(r=>r.grows); if(d&&g&&(+g.m2||0)+d>0) g.m2=Math.round(((+g.m2||0)+d)*100)/100; z.area=Math.round(zA*100)/100; } } const TB=table(p); if(TB) for(const z of R.zones||[]) if(TB.zT[z.zone]!=null){ z.areaN=TB.zT[z.zone]; z.cellsN={}; for(const q of p.storeys||[]){ const c=TB.cell(q,z.zone); if(c!=null) z.cellsN[+q.st]=c; } } }        
 
function cite(t,city){ let s=String(t||'');
  if(city==='van'){ s=s.replace(/\bNBC 3\.8\.3\.12\b/g,'VBBL 3.8.3.13.(1)(j)').replace(/\bVBBL 3\.8\.3\.13\b(?!\.)/g,'VBBL 3.8.3.13.(1)(j)').replace(/\bNBC \/ VBBL Table\b/g,'VBBL Table').replace(/\bVBBL \/ NBC Table\b/g,'VBBL Table');
    s=s.replace(/(Alberta (?:Health Services|Facility Needs Assessment)[^;()]*?)(\s*\(analogy\))?(?=;|$)/g,'$1 (Alberta guideline, used as a proxy in BC)'); }
  if(city==='edm'){ s=s.replace(/;?\s*\bVBBL 3\.8\.3\.17\.\(1\)(?:\s*\([^()]*\))?/g,'').replace(/^\s*;\s*/,'').replace(/\bVBBL 3\.8\.3\.13\b/g,'NBC(AE) 3.8.3.12').replace(/\bNBC 3\.8\.3\.12\b/g,'NBC(AE) 3.8.3.12').replace(/\b(?:VBBL \/ NBC|NBC \/ VBBL) Table\b/g,'NBC(AE) Table'); }
  return s.replace(/\s*\((?:\d{1,2} (?:Oct|Nov|Dec)|ruling \d+)[^()]*ruling[^()]*\)/g,'').replace(/\s*\(\d{1,2} (?:Oct|Nov|Dec) ruling\)/g,'').replace(/;?\s*\bruling \d+[a-z]?\b/gi,''); }    
const sizedRooms=Z=>(Z&&Z.rooms||[]).filter(r=>+r.m2>0);
 
const fitLeft=(rooms,PR,area)=>{ const pr=(PR||[]).reduce((a,r)=>a+(+r.m2||0),0); if(!(pr>0)) return rooms; const left=Math.max(0,(+area||0)-pr);
  const sg=t=>String(t||'').toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[^a-z ]+/g,' ').split(/\s+/).filter(Boolean).map(w=>w.length>3?w.replace(/s$/,''):w).join(' '), DT=' '+PR.map(r=>sg(r.name)).join(' | ')+' ';
  const drawn=r=>{ const h=sg(String(r.name||'').split(/[(,]/)[0]); return h.length>2&&DT.includes(' '+h+' '); };    
  let s=0; const out=[]; for(const r of rooms){ if(r.grows||drawn(r)) continue; if(s+(+r.m2||0)<=left+0.5){ out.push(r); s+=+r.m2||0; } }
  const g=rooms.find(r=>r.grows&&!drawn(r)); if(g&&left-s>5) out.push(Object.assign({},g,{m2:Math.round((left-s)*10)/10})); return out; };    
const ZONES=[['public-program','Public program',true],['public-support','Public support',true],['dc','Data-centre support',false]];
function chart(P,o){ ROOMTYP=(P&&(P.typology||(String(P.id||'').match(/_(emergency_hub|shelter_laundry|community_pool|warm_bath|heat_cascade|aquaponics|conservatory|food_hub)_/)||[])[1]))||null; o=o||{}; const W=o.W||920, ZB={}; for(const z of P.zones||[]) ZB[z.zone]=z;
  const tot=Math.max(...ZONES.map(([z])=>+(ZB[z]&&ZB[z].area)||0),1), sc=W/tot, pc=w=>(w/W*100).toFixed(2)+'%'; let out='';    
  for(const [z,lab,sized] of ZONES){ const Z=ZB[z]; if(!Z) continue; if(!sized&&!(Z.holds||[]).length) continue;     const area=+Z.area||0;
    out+=`<div class="rm-z"><div class="rm-h"><b>${esc(lab)}</b>${sized?`<b>${n0(Z.areaN!=null?Z.areaN:area)} m²<span class="rm-all"> all storeys</span></b>`:''}</div>`;
    const noA=sized?(Z.rooms||[]).filter(r=>!(+r.m2>0)):[];
     
    const PR=(Z.planRooms||[]).filter(r=>r&&r.name&&+r.m2>0&&r.name.trim().toLowerCase()!==String(lab).toLowerCase()), stl=a=>a&&a.length?(a.length>1?'storeys ':'storey ')+a.join(', '):'';
    const ZR=zoneRows(Z,lab,sized), PRn=ZR.PRn, prSum=ZR.prS, drawnFull=ZR.drawnFull;    
    const plan=PR.length?`<div class="rm-plan"><b>Drawn in this layout</b><ul>${PR.map((r,i)=>`<li>${esc(r.name)}, ${PRn[i].toLocaleString('en-CA')} m²${r.storeys&&r.storeys.length?', '+stl(r.storeys):''}</li>`).join('')}</ul><p>Rooms as the layout draws them, inside the ${esc(String(lab).toLowerCase())} area above.</p></div>`:'';
    const restP=sized&&ZR.rest>1?`<p class="rm-rl">Dashed: not split into rooms, ${ZR.restN.toLocaleString('en-CA')} m²</p>`:'', restB=sized&&ZR.rest>1?`<div class="rm-s rm-rest" style="width:${pc(ZR.rest*sc)}"></div>`:'';
    if(drawnFull){ out+=`<div class="rm-bar"><div class="rm-s" style="width:${pc(Math.min(area,prSum)*sc)};background:${col(z)}"></div>${restB}</div>${restP}${plan}<p class="rm-src">The layout draws rooms filling ${ZR.rest>1?'most of ':''}this zone, so no further rooms are suggested for it.</p>`; }
    else if(sized&&ZR.rooms.length){ const rooms=ZR.rooms; let bar='', num=0; const listed=[];
      rooms.forEach((r,i)=>{ const w=ZR.rm[i]*sc; num++; listed.push([num,r]); bar+=`<div class="rm-s" style="width:max(3px,${pc(w)});background:${col(z)}" title="${esc(r.name)}: ${ZR.LN[i].toLocaleString('en-CA')} m²">${w>16?num:''}</div>`; });
      if(prSum>0) bar=`<div class="rm-s" style="width:${pc(prSum*sc)};background:${col(z)};opacity:.45" title="Drawn in this layout: ${ZR.prN.toLocaleString('en-CA')} m²"></div>`+bar;
      let restL=prSum>0?`<p class="rm-rl">Paler: drawn in this layout, ${ZR.prN.toLocaleString('en-CA')} m²; the rooms below are suggested for the rest of the zone.</p>`:''; if(ZR.rest>1){ bar+=restB; restL=restP; }
      if(ZR.scaledBy) restL+=`<p class="rm-rl">The suggested rooms below are scaled down by ${ZR.scaledBy<1.5?'about 1':Math.round(ZR.scaledBy).toLocaleString('en-CA')} m² in all to fit this zone${ZR.rooms.some(r=>/universal washroom/i.test(r.name||''))?'; the universal washroom keeps its code size':''}.</p>`;
      if(ZR.over) restL+=`<p class="rm-rl">The suggested rooms below add to ${ZR.sumN.toLocaleString('en-CA')} m², more than the ${Math.max(0,ZR.T-ZR.prN).toLocaleString('en-CA')} m² ${prSum>0?'the drawn rooms leave in this zone':'this zone holds'}: they are shown at their own sizes, and not all of them fit.</p>`;
      out+=`<div class="rm-bar">${bar}</div>${restL}<ol class="rm-l">${listed.map(([k,r],i)=>`<li><b>${k}</b> ${esc(r.name)}, ${ZR.LN[i].toLocaleString('en-CA')} m²${r.grows?', the rest of the zone':''}${/^Refuge\b/.test(r.name||'')&&ZR.LN[i]<175?', below the 175 m² guideline for 50 people':''}</li>`).join('')}</ol>`;
      out+=plan; if(noA.length) out+=`<p class="rm-hold">Also in this zone, not sized: ${noA.map(r=>esc(cite(pub(r.name),P.city))).join('; ')}.</p>`;
      const srcs=rooms.filter(r=>r.src).map(r=>[r,cite(pub(r.src),P.city)]).filter(([r,t])=>String(t).trim()).map(([r,t])=>`${esc(r.name)}: ${esc(t)}`); if(srcs.length) out+=`<details class="rm-srcs"><summary>Sources (${srcs.length})</summary><p class="rm-src">${srcs.join('<br>')}</p></details>`; }    
    else if(sized){ out+=`<div class="rm-bar"><div class="rm-s" style="width:${pc(area*sc)};background:${col(z)}"></div></div><p class="rm-src">${esc(Z.note||'Not split into rooms in this layout.')}</p>${PR.length?restP:''}${plan}`; }
    else { out+=(Z.holds||[]).length?`<p class="rm-hold">The data-centre rooms sit on the data-centre floors with the data hall; their suggested sizes are under “Design suggestions for the data-centre floors”, where a source gives one: ${Z.holds.map(h=>esc(cite(pub(h.name),P.city))).join('; ')}.</p>`:''; }
    out+='</div>'; }
  return `<div class="rm" style="width:100%;max-width:${W}px;box-sizing:border-box"><h3 class="rm-t">Suggested room breakdown (schematic, from research)</h3>${out}</div>`; }
const CSS=`.rm{font-size:13px;color:#1E2A47}.rm-t{font-size:18px;margin:0 0 14px}.rm-z{margin:0 0 22px}.rm-all{font-weight:400;font-size:12px;color:#5E6782;margin-left:4px}.rm-h{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;font-size:15px;margin:0 0 6px}.rm{overflow-wrap:anywhere}.rm-src{overflow-wrap:anywhere}
.rm-bar{display:flex;align-items:center;flex-wrap:nowrap}.rm-s{height:34px;border-right:2px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:12px;box-sizing:border-box;overflow:hidden;flex:0 0 auto}
.rm-big{flex-direction:column;align-items:flex-start;justify-content:center;padding:0 8px;font-weight:400}.rm-big b{font-size:12.5px}.rm-big span{font-size:12px}
.rm-rest{border:1.4px dashed #8A94AA;background:#fff;height:34px}.rm-rl{margin:4px 0 0;font-size:12px;color:#4A5672}.rm-srcs{margin:6px 0 0;font-size:12.5px}.rm-srcs summary{cursor:pointer;color:#1E2A47}.dc7-t tr[hidden]{display:none}.dc7-all{font:inherit;font-size:12.5px;background:none;border:0;padding:0;margin:2px 0 6px;color:#1E2A47;text-decoration:underline;cursor:pointer}
.rm-l{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:2px 20px;margin:8px 0 0;padding:0;font-size:12.5px;color:#4A5672}.rm-l b{color:#1E2A47;margin-right:4px}
.rm-via{font-size:13px;color:#4A5672;margin:0 0 14px;max-width:920px;text-align:left}.rm-chg{font:inherit;font-size:13px;background:none;border:0;padding:0;margin-left:6px;color:#1E2A47;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.rm-plan{margin:12px 0 0;padding:10px 12px;border:1px solid #E3E6EC;border-radius:4px;font-size:12.5px;line-height:1.5}.rm-plan ul{margin:4px 0 4px;padding-left:1.2em}.rm-plan p{margin:0;color:#6B7590;font-size:12px}.rm-core{margin:0 0 14px;padding:8px 10px;border:1px solid #E3E6EC;border-radius:4px;background:#F4F5F8;font-size:13.5px;line-height:1.5;color:#1E2A47}.dc7{margin-top:22px}.dc7-t{width:100%;border-collapse:collapse;font-size:12.5px;margin:6px 0}.dc7-t th{text-align:left;color:#5E6782;font-weight:400;padding:3px 6px;border-bottom:1px solid #E3E6EC}.dc7-t td{vertical-align:top;padding:5px 6px;border-bottom:1px solid #EEF0F4;color:#1E2A47}.dc7-t td:first-child{width:34%;font-weight:600}.dc7-d{color:#6B7590}.dc7-s{margin:6px 0;padding-left:1.2em;font-size:12.5px}@media (max-width:700px){.dc7-t thead{display:none}.dc7-t td{display:block;width:auto!important;border:0;padding:1px 0}.dc7-t tr{display:block;border-bottom:1px solid #E3E6EC;padding:6px 0}}.rm-src{font-size:12px;color:#6B7590;margin:8px 0 0;line-height:1.5}.rm-hold{font-size:12.5px;color:#1E2A47;margin:8px 0 0;line-height:1.5}
@media (max-width:700px){ .rm-l{grid-template-columns:1fr} }`;
 
function LR(v,t){ const fl=v.map(Math.floor); let d=t-fl.reduce((a,b)=>a+b,0); const ord=v.map((x,i)=>[x-Math.floor(x),i]).sort((p,q)=>d>=0?q[0]-p[0]:p[0]-q[0]);
  for(let k=0;k<ord.length&&d!==0;k++){ const i=ord[k][1]; if(d>0){ fl[i]++; d--; } else if(fl[i]>0){ fl[i]--; d++; } } return fl; }
 
function CRt(a,R,C,lo,hi){ const S=a.length, Z=a[0].length, f=a.map(r=>r.map(Math.floor)), fz=z=>f.reduce((x,r)=>x+r[z],0);
  const needS=R.map((t,s)=>t-f[s].reduce((x,y)=>x+y,0)); let needZ, extra=null;
  if(lo){ needZ=[]; extra=[]; for(let z=0;z<Z;z++){ needZ[z]=Math.max(0,lo[z]-fz(z)); extra[z]=hi[z]-fz(z)-needZ[z]; } } else needZ=C.map((t,z)=>t-fz(z));
  if(needS.some(n=>n<0)||needZ.some(n=>n<0)) return null;
  const cap=a.map(r=>r.map(x=>(x-Math.floor(x)>1e-9?1:0))), fl=a.map(r=>r.map(()=>0));
  const aug=()=>{ const pS=new Array(S).fill(-2), pZ=new Array(Z).fill(-1), q=[]; for(let s=0;s<S;s++) if(needS[s]>0){ pS[s]=-1; q.push([0,s]); }
    while(q.length){ const [k,i]=q.shift();
      if(k===0){ for(let z=0;z<Z;z++) if(pZ[z]<0&&cap[i][z]-fl[i][z]>0){ pZ[z]=i; if(needZ[z]>0){ let zz=z, ss=i; needZ[zz]--; for(;;){ fl[ss][zz]++; const pz=pS[ss]; if(pz===-1){ needS[ss]--; return true; } zz=pz; fl[ss][zz]--; ss=pZ[zz]; } } q.push([1,z]); } }
      else { for(let s=0;s<S;s++) if(pS[s]===-2&&fl[s][i]>0){ pS[s]=i; q.push([0,s]); } } }
    return false; };
  if(extra){ while(needZ.some(n=>n>0)) if(!aug()) return null; for(let z=0;z<Z;z++) needZ[z]+=extra[z]; }
  while(needS.some(n=>n>0)) if(!aug()) return null;
  return f.map((r,s)=>r.map((x,z)=>x+fl[s][z])); }
function table(ch,sts){ try{ sts=(sts||ch.storeys||[]); const pa=R=>Math.abs(R.reduce((t,p,i)=>{ const q=R[(i+1)%R.length]; return t+p[0]*q[1]-q[0]*p[1]; },0)/2), za=z=>(z.rings&&z.rings.length)?z.rings.reduce((t,R)=>t+pa(R),0):(z.rects||[]).reduce((t,r)=>t+Math.abs((r[1]-r[0])*(r[3]-r[2])),0);
  const sh=ch&&ch.shares; if(!sh||!sts.length) return null; const t0=+(sh.total!=null?sh.total:sh.totalM2)||0, SZ={}, OZ={}, key=z=>(/^(public|clinic)$/.test(z)?'public-program':z);
  for(const q of sh.byZone||[]){ const qa=+(q.area!=null?q.area:q.areaM2); if(qa>0) SZ[q.zone]=(SZ[q.zone]||0)+qa; } for(const s of sts) for(const z of s.zones||[]) OZ[z.zone]=(OZ[z.zone]||0)+za(z);
  const zs=[...new Set(sts.flatMap(s=>(s.zones||[]).map(z=>key(z.zone))))];
  const A=sts.map(s=>{ const r={}; for(const z of s.zones||[]){ const u=za(z)*((SZ[z.zone]>0&&OZ[z.zone]>0)?SZ[z.zone]/OZ[z.zone]:1); if(u>0) r[key(z.zone)]=(r[key(z.zone)]||0)+u; } return zs.map(k=>r[k]||0); });
  const rawS=A.map(r=>r.reduce((x,y)=>x+y,0)), S0=rawS.reduce((x,y)=>x+y,0); if(!(rawS.every(u=>u>0)&&Math.abs(S0-t0)<=sts.length)) return null;
  const stN=LR(rawS,Math.round(t0)), col=zs.map((k,j)=>A.reduce((t,r)=>t+r[j],0));
  let stN2=stN, cells=CRt(A,stN,LR(col,Math.round(t0)));
  if(!cells){ const tt=Math.round(t0), n=rawS.length, C2=[stN]; for(let m=0;m<(1<<n)&&n<=8;m++){ const r=rawS.map((x,i)=>(m>>i)&1?Math.ceil(x):Math.floor(x)); if(r.reduce((a,b)=>a+b,0)===tt&&r.every((x,i)=>Math.abs(x-rawS[i])<1)) C2.push(r); }    
    for(const sc of C2){ cells=CRt(A,sc,null,col.map(Math.floor),col.map(Math.ceil)); if(cells){ stN2=sc; break; } } }
  if(!cells) return null;
  const zT={}; zs.forEach((k,j)=>{ zT[k]=cells.reduce((t,r)=>t+r[j],0); });
  return {total:Math.round(t0),zones:zs,zT,st:new Map(sts.map((s,i)=>[s,stN2[i]])),cell:(s,k)=>{ const i=sts.indexOf(s), j=zs.indexOf(key(k)); return i<0||j<0?null:cells[i][j]; }}; }catch(e){ return null; } }
function css(){ if(document.getElementById('rm-css')) return; const s=document.createElement('style'); s.id='rm-css'; s.textContent=CSS; document.head.appendChild(s); }
async function resolve(x,b){ let P=b?await record(b.plan):null, via=null, ref=false;
  if(!P&&b&&b.board&&x&&x.sel){ const D=await get(`f1/rooms/board${String(x.sel.id)}.json`), R=D&&(D.plans||[])[0]; if(R){ P=R; ref=true; } }        
  if(!P&&b&&b.board&&x&&x.sel){ const lot=String(x.sel.id), city=x.city==='edm'?'edm':'van', I=await get(`f1/lib_best_${city}.json`), e=I&&I.index&&I.index[lot], LL=await get(`data/lib_lots_${city}.json`), bt=LL&&LL.lots&&LL.lots[lot]&&LL.lots[lot].byTypology||{};
    const cand=[...((e&&e.alternatives)||[]).filter(a=>a.typology===b.typology).map(a=>a.plan),...(bt[b.typology]?[bt[b.typology].plan]:[]),...((e&&e.alternatives)||[]).map(a=>a.plan),...Object.values(bt).map(v=>v.plan)];
    for(const id of cand){ const R=await record(id); if(R){ P=R; via=R; break; } } }
  return {P,via,ref}; }
async function build(x){ css(); let b=null; try{ b=BD.f1best?await BD.f1best.forLot(x):null; }catch(e){}
  if(!b||b.source==='rough') return {draw:'<p class="f1v-empty">No layout fits this lot, so there is no room breakdown.</p>',lead:'Rooms in each zone of the layout on this lot.'};
  const RV=await resolve(x,b), via=RV.via, ref=RV.ref; let P=RV.P;
  if(!P) return {draw:`<p class="f1v-empty">${b.board?'This lot’s reference layout has no room list.':'This layout has no room list.'} Pick a layout from the library on ‘Available layouts’ to see its rooms.</p>`,lead:'Rooms in each zone of the layout on this lot.'};
  if(BD.f1twin&&BD.f1twin.cardsLoad) await BD.f1twin.cardsLoad(); const TWC=BD.f1twin&&BD.f1twin.card?BD.f1twin.card(b.plan||P.id):null, TWF=TWC&&+TWC.freedPublicM2>0?+TWC.freedPublicM2:0;    
  if(TWF){ P=Object.assign({},P,{zones:(P.zones||[]).map(z=>z.zone==='public-program'?Object.assign({},z,{area:(+z.area||0)+TWF}):z)}); }
  const ZB={}; for(const z of P.zones||[]) ZB[z.zone]=z; const pp=ZB['public-program'], ps=ZB['public-support'];
  const TNm=t=>String(t||'').replace(/_/g,' ').replace(/^./,c=>c.toUpperCase());
  const note=ref?`<p class="rm-via">Rooms for the reference layout.</p>`:via?`<p class="rm-via">These are the rooms of the highest-capacity ${esc(TNm(via.typology))} layout for your filters (${(+via.MW||0).toFixed(2)} MW); the reference layout has no room list. <button type="button" class="rm-chg" onclick="(function(){ const B=[...document.querySelectorAll('#f1v .f1v-strip button')].find(b=>/Available layouts/.test(b.textContent)); if(B) B.click(); })()">Change layout</button></p>`:'';
  const twN=TWF?`<p class="rm-via">With the 30 kW twin, the public program includes ${n0(TWF)} m² of public flex freed from the old data hall: open floor, no rooms suggested for it yet.</p>`:'';
  return {draw:note+twN+chart(P),lead:'What each public zone could hold, room by room, as a starting brief. The data-centre rooms are sized where a published source gives a figure.',
    hero:[...(pp?[{v:n0(pp.areaN!=null?pp.areaN:pp.area),u:' m²',l:`public program, all storeys, in ${sizedRooms(pp).length} rooms`}]:[]),...(ps?[{v:n0(ps.areaN!=null?ps.areaN:ps.area),u:' m²',l:`public support, all storeys, in ${sizedRooms(ps).length} rooms`}]:[])],
    foot:'Rooms are suggestions for the next design stage; none has been designed. Public rooms sized from the layout; data-centre rooms sized where a published source gives a figure, otherwise by the designer.',
    src:['Room breakdown: the tool’s merged library (25 Nov 2026), rooms scaled from the typology definitions with their sources; schematic.']}; }
(function wire(n){ const C=BD.f1cards; if(!C||!C.add){ if((n||0)<100) setTimeout(()=>wire((n||0)+1),100); return; } C.add('architecture','Rooms in each zone',{async build(x){ const o=await build(x)||{}; try{ const lb=BD.f1best&&BD.f1best.forLot?await BD.f1best.forLot(x):null, P=lb&&lb.source!=='rough'&&BD.f1best.planData?await BD.f1best.planData(lb,x):null, ca=P&&P.publicCoreAccess&&P.publicCoreAccess.text; if(ca) o.draw='<p class="rm-core">'+String(ca).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</p>'+(o.draw||''); }catch(e){}     let side='';     try{ const g=BD.f1guidance?await BD.f1guidance(x):null; if(g&&g.html){ side+=g.html; o.src=[].concat(o.src||[],g.src||[]); } }catch(e){}
  try{ const lb=BD.f1best&&BD.f1best.forLot?await BD.f1best.forLot(x):null, RV=lb&&lb.source!=='rough'?await resolve(x,lb):{}, h=dcBlock(RV&&RV.P); if(h){ side+=h; o.src=[].concat(o.src||[],['Data-centre room suggestions: the register’s sources, scaled to the layout’s server power (see the Sources fold on the card).']); } }catch(e){}    
  if(side) o.draw='<style>.rm-cq{container-type:inline-size;width:100%}.rm-2c{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:28px;align-items:start}.rm-2c .g7:first-child{margin-top:0}@container (max-width:900px){.rm-2c{grid-template-columns:minmax(0,1fr)}}.f1v-draw>div:has(>.rm-cq){width:100%;align-self:stretch}</style><div class="rm-cq"><div class="rm-2c"><div>'+(o.draw||'')+'</div><div>'+side+'</div></div></div>';
  return o; }});     })();
 
function dcBlock(P){ const D=P&&P.dc; if(!Array.isArray(D)||!D.length) return ''; const e=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const CAP=6, rows=D.map((r,i)=>'<tr'+(i>=CAP?' class="dc7-more" hidden':'')+'><td>'+e(r.room)+'</td><td>'+(r.text&&!/^size set by the designer$/i.test(r.text)?e(r.text):'<span class="dc7-d">size set by the designer</span>')+'</td></tr>').join('');
  const S={}; D.forEach(r=>{ if(r.src) S[r.src.trim()]=r.conf; }); const srcs=Object.entries(S).map(([n,c])=>'<li>'+e(n)+(c!=null?' (trust '+c+')':'')+'</li>').join('');
  return '<section class="g7 dc7"><h3>Design suggestions for the data-centre floors</h3><p class="g7-b">Rooms the data-centre side needs, sized where a published source gives a figure, scaled to this layout’s server power; where none does, the size is set by the designer.</p><table class="dc7-t"><thead><tr><th>Room</th><th>Suggestion</th></tr></thead><tbody>'+rows+'</tbody></table>'+(D.length>CAP?'<button type="button" class="dc7-all" onclick="this.closest(\'.dc7\').querySelectorAll(\'.dc7-more\').forEach(function(t){t.hidden=false});this.remove()">Show all '+D.length+' rooms</button>':'')+(srcs?'<details class="g7-how"><summary>Sources</summary><ul class="dc7-s">'+srcs+'</ul><p class="g7-b">Trust: 90 a code or utility table read directly, 70 a published guide used as a benchmark, 50 a maker or operator claim, 40 a rule of thumb, 20 judged. Equipment sizes are before working space.</p></details>':'')+'</section>'; }
function zoneRows(Z,lab,sized){ const area=+Z.area||0, T=Z.areaN!=null?Z.areaN:Math.round(area);    
  const PR=(Z.planRooms||[]).filter(r=>r&&r.name&&+r.m2>0&&r.name.trim().toLowerCase()!==String(lab||'').trim().toLowerCase()), prS=PR.reduce((a,r)=>a+(+r.m2||0),0);
  const drawnFull=!!(sized&&area>0&&prS>=area*0.9), rooms=(!drawnFull&&sized&&sizedRooms(Z).length)?fitLeft(sizedRooms(Z),PR,area):[], rm=rooms.map(r=>+r.m2||0), sum=rm.reduce((a,v)=>a+v,0);
  const room0=Math.max(0,area-prS), ovr=sum-room0, fixd=rooms.map(r=>/universal washroom/i.test(r.name||'')), fixS=rm.reduce((t,v,i)=>t+(fixd[i]?v:0),0);
  let scaledBy=0; if(rooms.length&&ovr>1&&ovr<=5&&sum-fixS>0&&room0-fixS>0){ const f=(room0-fixS)/(sum-fixS); for(let i=0;i<rm.length;i++) if(!fixd[i]) rm[i]=rm[i]*f; scaledBy=ovr; }    
  const sum2=rm.reduce((a,v)=>a+v,0), over=!scaledBy&&rooms.length>0&&sum2>room0+1, rest=over?0:Math.max(0,area-sum2-prS);
  const PIN=PR.map(r=>{ const st=r.storeys||[]; if(st.length!==1||!Z.cellsN) return null; const c=Z.cellsN[+st[0]]; return c!=null&&Math.abs(c-(+r.m2||0))<1?c:null; }), pinS=PIN.reduce((t,v)=>t+(v||0),0);
  const unp=PR.map((r,i)=>PIN[i]==null?(+r.m2||0):null).filter(v=>v!=null);
  let LN=rm.map(v=>Math.round(v)), restN=0, PRu;
  if(!sized||!(area>0)){ PRu=LR(unp,Math.max(0,Math.round(prS)-pinS)); }
  else if(over){ PRu=LR(unp,Math.max(0,Math.round(prS)-pinS)); }
  else { const items=[...(rest>1?[rest]:[]),...rm,...unp], RN=LR(items,T-pinS); let k=0; if(rest>1) restN=RN[k++]; LN=rm.map(()=>RN[k++]); PRu=RN.slice(k); }
  let u=0; const PRn=PR.map((r,i)=>PIN[i]!=null?PIN[i]:PRu[u++]);
  return {PR,PRn,prS,prN:PRn.reduce((t,v)=>t+v,0),drawnFull,rooms,rm,LN,rest,restN,over,scaledBy,sumN:LN.reduce((t,v)=>t+v,0),T}; }
function zoneNums(Z,lab){ const r=zoneRows(Z,lab,true); return {PR:r.PR,PRn:r.PRn}; }
BD.f1rooms={resolve,record,chart,build,css,CSS,dcBlock,fitLeft,LR,table,zoneNums};
})();
