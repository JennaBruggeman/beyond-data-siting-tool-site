 
(function(){
'use strict';
const BD=window.BD, C=BD.f1cards, K=C.K, esc=C.esc;
const T='architecture';
const META={};  
async function meta(city){ if(META[city]) return META[city]; const m=await BD.getJSON(`tiles/${city}/meta.json`), Q=m.Q||1;
  const dec=a=>{ const r=new Float64Array(a.length); let x=0,y=0; for(let i=0;i<a.length;i+=2){ x+=a[i]; y+=a[i+1]; r[i]=x/Q; r[i+1]=y/Q; } return r; };
  m.ovd=m.overview.map(([zi,a])=>({z:m.zones[zi],r:dec(a)})); delete m.overview; return META[city]=m; }
const LOTS_A1={van:696,edm:386};  
const zkey=(city,z)=>city==='van'?String(z||'').trim():String(z||'').trim().split(/\s+/)[0].toUpperCase();

 
C.add(T,'Your city',{async build(x){
  const W=470, H=520, out=[];
  for(const city of ['van','edm']){ const m=await meta(city), st=await BD.streets(city), ext=m.ext, bb=[ext[0],ext[1],ext[2],ext[3]], f=C.frame(bb,W,H,8);
    const zs=m.ovd.filter(o=>C.allowed(city,zkey(city,o.z)));
    let sd=''; if(st) for(const g of st.segs){ let d=''; for(let i=2;i+1<g.length;i+=2){ const [a,b]=f.P(g[i],g[i+1]); d+=(i>2?'L':'M')+a.toFixed(1)+' '+b.toFixed(1); } sd+=d; }
    out.push({city,svg:`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-map data-map-city="${city}" data-map-bb="${bb.join(',')}" data-map-frame="${W},${H},8" data-map-max="40" role="img" aria-label="${city==='van'?'Vancouver':'Edmonton'}: streets, and the zones where a data centre is allowed"><path d="${sd}" fill="none" stroke="${K.rule}" stroke-width="0.5"/><path d="${C.pathOf(zs.map(o=>o.r),f.P)}" fill="${K.dc}" stroke="none"/></svg>`,n:zs.length,s:f.s}); }
  const s=Math.min(...out.map(o=>o.s));
  const draw=`<div class="f1c-two">${out.map(o=>`<figure><figcaption>${o.city==='van'?'Vancouver':'Edmonton'}</figcaption>${o.svg}</figure>`).join('')}</div>
   <div class="f1c-key"><span><i style="background:${K.dc}"></i>zones where a data centre is allowed</span><span><i class="ln" style="border-color:${K.rule}"></i>streets</span><span class="f1c-note">Edmonton and Vancouver drawn to fit; lot outlines are not shown (Edmonton's are licensed for course use).</span></div>`;
  return {noZoneFlag:true,draw,lead:'The tool covers two cities to the same depth. Pick one to start; the same design can be compared in the other city at the end.',
     
    rows:[['Vancouver, lots where it is allowed',LOTS_A1.van.toLocaleString('en-CA')],['Edmonton, lots where it is allowed',LOTS_A1.edm.toLocaleString('en-CA')],['Allowed means',x.city==='edm'?'Edmonton: Major Industrial permitted (IH, EETC); Vancouver: conditional':'Vancouver: conditional; Edmonton: Major Industrial permitted (IH, EETC)']],
    src:['Zones: City of Vancouver and City of Edmonton zoning, as the tool’s city overview (open data); allowed = the zones in tool/data/zones.json that allow a data centre (Vancouver: conditional; Edmonton: Major Industrial permitted, IH and EETC, project decision, 8 Nov 2026).','Streets: City of Vancouver and City of Edmonton street centrelines (tool/streets_<city>.json).','Lots where a data centre is allowed: the tool’s lot list (7 Nov 2026): every lot in the tool’s lot files in a zone listed in tool/data/zones.json, I-3 sub-area B left out, each lot counted once; Edmonton re-counted 8 Nov 2026 from the same file, IH and EETC rows only (386; was 5,232).'],
    }; }});

 
C.add(T,'Your parcel',{async build(x){
  const sel=x.sel, r=sel.ring; if(!r) return {draw:'<p class="f1v-empty">No lot loaded.</p>'};
  const b=C.bbox(r), cx=(b[0]+b[2])/2, cy=(b[1]+b[3])/2, R=Math.max(340,0.7*Math.max(b[2]-b[0],b[3]-b[1])), bb=[cx-R,cy-R,cx+R,cy+R], W=640, H=640, f=C.frame(bb,W,H,0);
  let lots='', alw='', blds=''; const seen=new Set();
  const WD=(x.city==='van'&&BD.f1&&BD.f1.cur&&BD.f1.cur()==='architecture')?await whyNot():null, RB={};    
  for(const k in BD.S.tiles){ if(!k.startsWith(x.city+':')) continue; const t=BD.S.tiles[k];
    for(const p of t.par||[]){ if(seen.has(p.id+':'+p.r[0])) continue; seen.add(p.id+':'+p.r[0]); const pb=C.bbox(p.r); if(!C.hit(bb,pb)) continue; const a=t.A[p.id]||[], ok=C.allowed(x.city,C.zoneKey(x.city,a)), d=C.pathOf([p.r],f.P); if(ok){ const w=WD&&WD.lots&&WD.lots[p.id]; if(w){ const k=w.fits?'fit':(RCL[w.first&&w.first.cls]?w.first.cls:'other'); RB[k]=(RB[k]||'')+d; } else alw+=d; } else lots+=d; }
    for(const q of t.bld||[]){ const qb=C.bbox(q.r); if(!C.hit(bb,qb)) continue; blds+=C.pathOf([q.r],f.P); } }
  const [lx,ly]=f.P(cx,cy), NARROW=(window.innerWidth||1440)<600, lab=`${x.addr}`, sub=`${x.zone}${x.zone==='I-3'?' sub-area A':''} · ${C.n0(sel.lotArea)} m²`;
  const VW=NARROW?W:W+260;
  const svg=`<svg viewBox="0 0 ${VW} ${H}" width="${VW}" height="${H}" data-map data-map-city="${x.city}" data-map-bb="${bb.join(',')}" data-map-frame="${W},${H},0" data-map-area="0,0,${W},${H}" data-map-max="8" data-map-detail="labels" data-map-label-z="1.5" role="img" aria-label="The lots around ${esc(lab)}; lots where a data centre is allowed are tinted">
    <defs><clipPath id="f1c-a02"><rect width="${W}" height="${H}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${K.ground}"/>
    <g clip-path="url(#f1c-a02)"><path d="${lots}" fill="#fff" stroke="${K.hair}" stroke-width="0.6"/><path d="${alw}" fill="${K.fillSup}" stroke="${K.dcSup}" stroke-width="0.6"/>${Object.entries(RB).map(([k,d])=>`<path d="${d}" fill="${RCL[k][0]}" stroke="${K.dcSup}" stroke-width="0.6"/>`).join('')}<path d="${blds}" fill="${K.bld}" stroke="none"/>
    <path d="${C.pathOf([r],f.P)}" fill="${K.dcSup}" fill-opacity="0.55" stroke="${K.ink}" stroke-width="1.8"/></g>
    <g data-map-static><g data-map-hide-zoomed><circle cx="${lx}" cy="${ly}" r="2" fill="${K.ink}"/>${NARROW?'':`<line x1="${lx}" y1="${ly}" x2="${W+16}" y2="${ly}" stroke="${K.ink}" stroke-width="0.5"/>`}${C.scaleBar(18,H-34,200,f.s,'200 m')}</g>
    ${NARROW?'':`<text x="${W+22}" y="${ly-2}" font-size="13" font-weight="500" fill="${K.ink}">${esc(lab)}</text><text x="${W+22}" y="${ly+16}" font-size="12" fill="${K.mute}">${esc(sub)}</text>`}</g></svg>`;
  const key=`<div class="f1c-key">${Object.keys(RB).length?Object.keys(RCL).filter(k=>k==='untested'?alw:RB[k]).map(k=>`<span><i style="background:${k==='untested'?K.fillSup:RCL[k][0]};border-color:${K.dcSup}"></i>${RCL[k][1]}</span>`).join(''):`<span><i style="background:${K.fillSup};border-color:${K.dcSup}"></i>lots where a data centre is allowed</span>`}<span><i style="background:#fff"></i>other lots</span><span><i style="background:${K.bld};border-color:${K.bld}"></i>buildings</span></div>`;
  const st=x.status, rec=sel.lotRec, recA=rec&&rec.a!=null?rec.a:(typeof rec==='number'?rec:null);
  const cap=NARROW?`<p style="margin:6px 0 0;font-size:14px;color:${K.ink}"><b style="font-weight:600">${esc(lab)}</b> · ${esc(sub)}</p>`:'';    
  const res={draw:Object.keys(RB).length?key+svg+cap:svg+cap+key,lead:st.word==='?'?`Zone ${x.zone} isn’t in the tool’s list of zones that allow a data centre. The cards still run on this lot, as if it were rezoned.`:'Only lots where the zoning allows a data centre can be picked. Search by address or click a lot.',    
    rows:[['Address',x.addr],['Zone',x.zone+(x.zone==='I-3'?', sub-area A':'')],['Data centre',st.word==='?'?'not allowed in this zone without rezoning (the tool’s zone list)':st.word],['Lot area',`${C.n0(sel.lotArea)} m² (${esc(sel.lotSrc||'outline')})`]],
    more:[['Why some lots are greyed out',`<p>A data centre can be picked only where the zone lists it as permitted, conditional or discretionary (the tool’s zone list, from the City zoning maps). ${esc(st.text||'')}${st.clause?` (${esc(st.clause)})`:''}</p>`]],
    src:[`Lots and buildings: ${x.city==='van'?'City of Vancouver property parcels and building footprints (open data)':(window.BD_PUBLIC?'City of Edmonton parcel points (Land Parcels, Assessment Parcels (Point); open data; lot outlines are not in the public version)':'City of Edmonton parcels as the tool shows them (lot outlines: licensed lot data, local only)')}.`,`Zone and data-centre status: tool/data/zones.json (${(st.src||[]).join(', ')||'?'}).`,`Lot area: ${sel.lotSrc||'the lot outline'}, as the tool reports it.`]}; return await noFit(x,await cover(x,res)); }});
 
 
const RCL={fit:['#5F75A6','allowed: layouts fit'],narrow:['#E6CFA8','allowed: no layout fits (too narrow)'],shallow:['#C9D9C3','allowed: no layout fits (too shallow)'],density:['#F3E3B5','allowed: no layout fits (under the density rule)'],other:['#DCE1EA','allowed: no layout fits (another reason)'],untested:['#FFFFFF','allowed: not tested']};    
let WN=null; const MERGED='2026-11-24'; const whyNot=()=>WN||(WN=fetch('f1/whynot_van.json').then(r=>r.ok?r.json():null).then(j=>j&&String(j.date||'')>=MERGED?j:null).catch(()=>null));    
const tc=s=>String(s||'').toLowerCase().replace(/\b([a-z])/g,(m,a)=>a.toUpperCase()).replace(/\b(Sw|Se|Nw|Ne)\b/g,m=>m.toUpperCase()).replace(/(\d)(St|Nd|Rd|Th)\b/g,(m,d,q)=>d+q.toLowerCase());
const CHANGE={narrow:'A wider lot, or this lot joined with the one beside it, so the building, the plant yard and the truck court fit side by side.',shallow:'A deeper lot, or this lot joined with the one behind it.',truck:'A lane or a second street, so a truck can reach the loading court.',density:'A plan that uses more of the floor the zone allows (at least 30 %).',height:'A lower building, or the City’s approval for more height.',farOver:'Less floor than the plans carry, or a zone that allows more.',irregular:'A more regular part of the lot, big enough for the building.',flood:'Raising the critical rooms above the flood construction level.'};
 
async function cover(x,res){ if(!(BD.f1&&BD.f1.cur&&BD.f1.cur()==='architecture')) return res; const D=await whyNot(), S=D&&D.summary&&D.summary[x.city]; if(!S||!S.lots) return res;
  const top=Object.entries(S.reasons||{}).sort((a,b)=>b[1]-a[1]).slice(0,2), name=c=>{ const k=(S.classes||[]).find(q=>q.cls===c); return k?k.reason.replace(/^./,m=>m.toLowerCase()):c; };
  const why=top.length===2&&/for the building/.test(name(top[0][0]))&&/for the building/.test(name(top[1][0]))?`${name(top[0][0]).replace(/ for the building.*$/,'')} (${C.n0(top[0][1])}) or ${name(top[1][0]).replace(/ for the building.*$/,'').replace(/^too /,'')} (${C.n0(top[1][1])}) for the building, plant yard and truck court`:top.map(([c,n])=>`${name(c)} (${C.n0(n)})`).join(', or ');
  const line=`<p class="f1c-cover"><b>${C.n0(S.fit)} of ${C.n0(S.lots)}</b> lots where a data centre is allowed fit at least one layout. Most of the rest are ${esc(why)}. <span>Layouts in the library on (${esc((d=>d?`${+d[3]} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+d[2]-1]} ${d[1]}`:'')(/(\d{4})-(\d{2})-(\d{2})/.exec(D.date||'')))}).</span></p><style>.f1c-cover{margin:0 0 10px;font-size:14px;color:${K.ink}} .f1c-cover span{color:#5E6782;font-size:12.5px}</style>`;
  return Object.assign({},res,{draw:line+res.draw}); }
async function noFit(x,res){ if(x.city!=='van'||!(BD.f1&&BD.f1.cur&&BD.f1.cur()==='architecture')) return res; const D=await whyNot(), w=D&&D.lots&&D.lots[x.sel&&x.sel.id]; if(!w||w.fits) return res;
  const F=w.first||{}, oth=(w.others||[]).filter(o=>o.cls!==F.cls), cap=t=>t?t.charAt(0).toUpperCase()+t.slice(1):'', chg=[...new Set([F.cls,...oth.map(o=>o.cls)])].map(c=>CHANGE[c]).filter(Boolean);
  const near=(w.near||[]).map(n=>`<li><button type="button" class="f1c-nf-lot" onclick="BD.f1.openLot('architecture','van','${esc(n.lot)}','${esc(tc(n.addr)).replace(/'/g,'&#39;')}')">${esc(tc(n.addr))}</button><span>${C.n0(n.d)} m away · ${C.n0(n.n)} layout${n.n===1?'':'s'} fit</span></li>`).join('');
  const box=`<div class="f1c-nf" role="status"><h3>No layout in the library fits this lot</h3><p class="why">${esc(cap(F.reason))}.</p><p class="num">${esc(cap(F.numbers))}.</p>${oth.length?`<ul class="oth">${oth.map(o=>`<li>${esc(cap(o.reason))}: ${esc(o.numbers)}</li>`).join('')}</ul>`:''}
    <div class="ways"><div><h4>Nearest lots that work</h4><ol>${near||'<li>None found nearby.</li>'}</ol></div><div><h4>What would need to change</h4>${chg.map(t=>`<p>${esc(t)}</p>`).join('')}<p class="sm">Each change would need checking again; none makes a plan fit by itself.</p></div></div></div>
    <style>.f1c-nf{border:2px solid ${K.ink};border-radius:10px;padding:14px 16px;margin:0 0 14px;background:#F4F6FA;color:${K.ink};font-size:14px} .f1c-nf h3{font-size:19px;margin:0 0 4px} .f1c-nf .why{margin:0;font-size:15px} .f1c-nf .num{margin:2px 0 0;color:${K.ink2||'#4A5672'}} .f1c-nf .oth{margin:6px 0 0;padding-left:18px;color:${K.ink2||'#4A5672'}}
     .f1c-nf .ways{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:12px} .f1c-nf h4{font-size:14px;margin:0 0 6px} .f1c-nf ol{margin:0;padding-left:18px} .f1c-nf li{margin:0 0 5px} .f1c-nf li span{display:block;font-size:12.5px;color:#5E6782}
     .f1c-nf-lot{font:inherit;background:none;border:0;padding:0;color:${K.ink};text-decoration:underline;cursor:pointer;text-align:left} .f1c-nf p{margin:0 0 6px} .f1c-nf .sm{font-size:12.5px;color:#5E6782} @media (max-width:700px){ .f1c-nf .ways{grid-template-columns:1fr} }</style>`;
  return Object.assign({},res,{draw:box+res.draw,lead:`No plan in the library fits this lot: ${F.reason?F.reason.charAt(0).toLowerCase()+F.reason.slice(1):'see the reasons'}. The lot is shown so you can see why; pick one of the nearest lots that work, or see what would need to change.`,
    more:[['The rule and its source',`<p>${esc(F.rule||'')}. Every plan in the library was tried on this lot (Code, ${esc(D.date||'')}); this is the first reason the nearest plan fails.</p>`]].concat(res.more||[]),
    src:(res.src||[]).concat([`Why the lot doesn’t fit: Code’s test of every library plan on every Vancouver candidate lot (library.js fitSite, ${D.date||''}); nearest lots: the tool’s lot positions (City of Vancouver open data).`])}); }
})();
