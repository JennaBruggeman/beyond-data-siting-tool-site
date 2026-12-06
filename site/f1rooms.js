 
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
 
async function planOf(id){ const k=String(id).split('_')[0]; let p=null; if(/^\d+$/.test(k)){ const D=await get(`f1/plans/van_${k}.json`); p=D&&(D.plans||[]).find(q=>q.id===id)||null; }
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
    const zA=(p.storeys||[]).reduce((t,s)=>t+(s.zones||[]).filter(q=>q.zone===z.zone).reduce((u,q)=>u+(+q.area||0),0),0); if(zA>0){ const d=Math.round((zA-(+z.area||0))*100)/100, g=(z.rooms||[]).find(r=>r.grows); if(d&&g&&(+g.m2||0)+d>0) g.m2=Math.round(((+g.m2||0)+d)*100)/100; z.area=Math.round(zA*100)/100; } } }    
 
function cite(t,city){ let s=String(t||'');
  if(city==='van'){ s=s.replace(/\bNBC 3\.8\.3\.12\b/g,'VBBL 3.8.3.13.(1)(j)').replace(/\bVBBL 3\.8\.3\.13\b(?!\.)/g,'VBBL 3.8.3.13.(1)(j)').replace(/\bNBC \/ VBBL Table\b/g,'VBBL Table').replace(/\bVBBL \/ NBC Table\b/g,'VBBL Table');
    s=s.replace(/(Alberta (?:Health Services|Facility Needs Assessment)[^;()]*?)(\s*\(analogy\))?(?=;|$)/g,'$1 (Alberta guideline, used as a proxy in BC)'); }
  if(city==='edm'){ s=s.replace(/\bVBBL 3\.8\.3\.13\b/g,'NBC(AE) 3.8.3.12').replace(/\bNBC 3\.8\.3\.12\b/g,'NBC(AE) 3.8.3.12').replace(/\b(?:VBBL \/ NBC|NBC \/ VBBL) Table\b/g,'NBC(AE) Table'); }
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
    out+=`<div class="rm-z"><div class="rm-h"><b>${esc(lab)}</b>${sized?`<b>${n0(area)} m²<span class="rm-all"> all storeys</span></b>`:''}</div>`;
    const noA=sized?(Z.rooms||[]).filter(r=>!(+r.m2>0)):[];
     
    const PR=(Z.planRooms||[]).filter(r=>r&&r.name&&+r.m2>0&&r.name.trim().toLowerCase()!==String(lab).toLowerCase()), stl=a=>a&&a.length?(a.length>1?'storeys ':'storey ')+a.join(', '):'';
    const prS0=PR.reduce((a,r)=>a+(+r.m2||0),0), PRn=LR(PR.map(r=>+r.m2||0),sized&&area>0&&Math.abs(prS0-area)<1?Math.round(area):Math.round(prS0));
    const plan=PR.length?`<div class="rm-plan"><b>Drawn in this layout</b><ul>${PR.map((r,i)=>`<li>${esc(r.name)}, ${PRn[i].toLocaleString('en-CA')} m²${r.storeys&&r.storeys.length?', '+stl(r.storeys):''}</li>`).join('')}</ul><p>Rooms as the layout draws them, inside the ${esc(String(lab).toLowerCase())} area above.</p></div>`:'';
    const prSum=PR.reduce((a,r)=>a+(+r.m2||0),0), drawnFull=sized&&area>0&&prSum>=area*0.9;    
    if(drawnFull){ out+=`<div class="rm-bar"><div class="rm-s" style="width:${pc(area*sc)};background:${col(z)}"></div></div>${plan}<p class="rm-src">The layout draws rooms filling this zone, so no further rooms are suggested for it.</p>`; }
    else if(sized&&sizedRooms(Z).length){ const rooms=fitLeft(sizedRooms(Z),PR,area), sum=rooms.reduce((a,r)=>a+(+r.m2||0),0), big=rooms.reduce((m,r,i)=>(+r.m2>(+rooms[m].m2))?i:m,0);
      let bar='', num=0; const listed=[];
      rooms.forEach((r,i)=>{ const w=(+r.m2||0)*sc; { num++;     listed.push([num,r]); bar+=`<div class="rm-s" style="width:max(3px,${pc(w)});background:${col(z)}" title="${esc(r.name)}: ${n0(r.m2)} m²">${w>16?num:''}</div>`; } });
      if(prSum>0) bar=`<div class="rm-s" style="width:${pc(prSum*sc)};background:${col(z)};opacity:.45" title="Drawn in this layout: ${n0(prSum)} m²"></div>`+bar;
      const rest=area-sum-prSum; let restL=prSum>0?`<p class="rm-rl">Paler: drawn in this layout, ${n0(prSum)} m²; the rooms below are suggested for the rest of the zone.</p>`:''; if(rest>1){ bar+=`<div class="rm-s rm-rest" style="width:${pc(rest*sc)}"></div>`; restL=`<p class="rm-rl">Dashed: not split into rooms, ${n0(rest)} m²</p>`; }
      out+=`<div class="rm-bar">${bar}</div>${restL}${listed.length?`<ol class="rm-l">${((LN)=>listed.map(([k,r],i)=>`<li><b>${k}</b> ${esc(r.name)}, ${LN[i].toLocaleString('en-CA')} m²${r.grows?', the rest of the zone':''}</li>`).join(''))(LR(listed.map(([k,r])=>+r.m2||0),rest<=1?Math.round(area)-(prSum>0?Math.round(prSum):0):Math.round(listed.reduce((a,[k,r])=>a+(+r.m2||0),0))))}</ol>`:''}`;
      out+=plan; if(noA.length) out+=`<p class="rm-hold">Also in this zone, not sized: ${noA.map(r=>esc(cite(pub(r.name),P.city))).join('; ')}.</p>`;
      const srcs=rooms.filter(r=>r.src).map(r=>`${esc(r.name)}: ${esc(cite(pub(r.src),P.city))}`); if(srcs.length) out+=`<details class="rm-srcs"><summary>Sources (${srcs.length})</summary><p class="rm-src">${srcs.join('<br>')}</p></details>`; }    
    else if(sized){ out+=`<div class="rm-bar"><div class="rm-s" style="width:${pc(area*sc)};background:${col(z)}"></div></div><p class="rm-src">${esc(Z.note||'Not split into rooms in this layout.')}</p>${plan}`; }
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
    hero:[...(pp?[{v:n0(pp.area),u:' m²',l:`public program, all storeys, in ${sizedRooms(pp).length} rooms`}]:[]),...(ps?[{v:n0(ps.area),u:' m²',l:`public support, all storeys, in ${sizedRooms(ps).length} rooms`}]:[])],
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
BD.f1rooms={resolve,record,chart,build,css,CSS,dcBlock,fitLeft,LR};
})();
