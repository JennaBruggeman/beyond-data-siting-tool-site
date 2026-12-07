 
(function(){
const BD=window.BD=window.BD||{};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n0=v=>Math.round(+v||0).toLocaleString('en-CA'), f2=v=>(+v).toFixed(2), r10=v=>Math.round(v/10)*10;
const INK='#1E2A47', INK2='#4A5672', ELEC='#1E2A47', HALL='#1E2A47', DCS='#1E2A47', HEAT='#7A4FE0', HEATL='#C5CAD3', LOSS='#C5CAD3', HFILL='#F1ECFD', HLINE='#B9A3F2',     PROG='#F28C38', SUP='#FDE5D0', LOW='#8A3B00';
let D=null; const get=()=>D||(D=fetch('f1/l3/card7_339.json').then(r=>r.ok?r.json():null).catch(()=>null));

function energy(d){ const R=(BD.eng&&BD.eng.R)||{}, P=R.pue||[1.4,1.55], LF=R.lfR||[0.4,0.6], MW=+d.MW, FAC=MW*P[1], OVH=FAC-MW, yr=p=>LF.map(l=>p*8760*l);
  const W=900, K=120/MW, top=70, xA=230, xB=470, xC=700, xD=840, hF=FAC*K, hI=MW*K, hO=OVH*K, yI=top, yO=top+hI+26, yH=top+10, yP=yH-70, H=top+hF+150;
  const t=(x,y,s,sz,wt,fill,anch,halo)=>`<text x="${x}" y="${y}" font-size="${Math.round((sz||13)*1.25)}" font-weight="${wt||400}" fill="${fill||INK}" text-anchor="${anch||'start'}"${halo?' stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round"':''}>${esc(s)}</text>`;
  const band=(x0,a0,b0,x1,a1,b1,fill,op,dash)=>{ const m=(x0+x1)/2; return `<path d="M${x0},${a0}C${m},${a0} ${m},${a1} ${x1},${a1}L${x1},${b1}C${m},${b1} ${m},${b0} ${x0},${b0}Z" fill="${dash?'none':fill}" fill-opacity="${op||1}"${dash?` stroke="${fill}" stroke-width="1.6" stroke-dasharray="4 3"`:''}/>`; };
  const node=(x,y,h,fill)=>`<rect x="${x}" y="${y}" width="14" height="${h}" fill="${fill}"/>`;
  const o=[ node(xA,top,hF,ELEC), t(xA-12,top+hF/2-8,'Power in',15,600,INK,'end'), t(xA-12,top+hF/2+14,`${f2(MW*P[0])}–${f2(FAC)} MW at the meter`,13,400,INK2,'end'), t(xA-12,top+hF/2+36,`${s2(yr(MW*P[0])[0])}–${s2(yr(FAC)[1])} MWh a year`,13,400,INK2,'end'),
    band(xA+14,top,top+hI,xB,yI,yI+hI,ELEC,1), band(xA+14,top+hI,top+hF,xB,yO,yO+hO,ELEC,1), node(xB,yI,hI,HALL), node(xB,yO,hO,DCS),
    band(xB+14,yI,yI+hI,xC,yH,yH+hI,ELEC,1), band(xB+14,yO,yO+hO,xC,yH+hI,yH+hF,ELEC,1), node(xC,yH,hF,HEAT),
    band(xC+14,yH,yH+hF,xD,yH+40,yH+40+hF,HEATL,1), node(xD,yH+40,hF,HEATL), band(xC+14,yH,yH+22,xD,yP,yP+22,HEAT,1,true), `<rect x="${xD}" y="${yP}" width="14" height="22" fill="none" stroke="${HEAT}" stroke-width="1.6" stroke-dasharray="4 3"/>`,
    t(xB+7,yI-34,'Servers',15,600,INK,'middle',1), t(xB+7,yI-12,`${f2(MW)} MW · ${s2(yr(MW)[0])}–${s2(yr(MW)[1])} MWh a year`,13,400,INK2,'middle',1),
    t(xB+7,yO+hO+20,'Cooling and power losses',15,600,INK,'middle',1), t(xB+7,yO+hO+44,`${f2(MW*P[0]-MW)}–${f2(OVH)} MW (PUE ${P[0]}–${P[1]})`,13,400,INK2,'middle',1),
    t(xC+7,yH+hF+22,'Heat out',15,600,INK,'middle',1), t(xC+7,yH+hF+46,`up to ${f2(FAC)} MW (upper bound)`,13,400,INK2,'middle',1),
    t(xD+22,yH+40+hF/2-8,'Thrown away at the plant',15,600), t(xD+22,yH+40+hF/2+14,'air-cooled chillers',13,400,INK2), t(xD+22,yH+40+hF/2+34,`up to ${f2(FAC)} MW (upper bound)`,13,400,INK2),
    t(xD+22,yP+8,'To the public floors',15,600), t(xD+22,yP+26,'share not known',13,400,INK2) ];
  return `<svg viewBox="0 0 ${W+300} ${H}" role="img" aria-label="Where the power goes, to scale in megawatts" style="width:100%;height:auto;font-family:'IBM Plex Sans',system-ui,sans-serif">${o.join('')}</svg>
    <p class="c7-n">Servers ${f2(MW)} MW is ${d.of?esc(d.of):'the reference layout’s'} IT load (single source). Power in = servers × PUE ${P[0]}–${P[1]}; bands drawn at ${P[1]}. Yearly figures use a load factor of ${LF[0]}–${LF[1]}. Bands are to scale in MW; rounded to 2 decimals, so parts may not add exactly.</p>
    <details class="c7-d"><summary>How it is worked out</summary><p>Power in = IT MW × PUE · yearly = MW × 8,760 h × load factor · losses = power in − IT · heat out = power in. PUE: Lawrence Berkeley National Laboratory 2023 and the Uptime Institute 2025 survey (industry figures, not this design). Load factor: Uptime Institute 2024 survey (low), Fan et al. 2007 (high). All of an air-cooled hall’s heat goes to the chillers until a heat pump lifts some of it.</p></details>`; }

function groups(d){ const G=d.G||{}, BOH=new Set(d.clinicBOH||[]), SMALL=d.small||15, TINY=d.tiny||5, nm=r=>String(r.name).split(' (')[0];
  const rs=d.rooms, prog=rs.filter(r=>r.zone==='public-program'&&!BOH.has(r.id)&&r.area>=TINY), sup=rs.filter(r=>(r.zone==='public-support'||BOH.has(r.id))&&r.area>=TINY);
  const row=(label,area,gk,drawer,members)=>({label,area,g:gk&&G[gk]?G[gk]:null,drawer,members});
  const pub=[], spt=[], dc=[]; const ex=prog.filter(r=>/^ex\d$/.test(r.id)); if(ex.length) pub.push(row(`Exam rooms (${ex.length})`,ex.reduce((a,r)=>a+r.area,0),'ex',null,ex));
  const rest=prog.filter(r=>!ex.includes(r)), big=rest.filter(r=>r.area>=SMALL), small=rest.filter(r=>r.area<SMALL);
  big.forEach(r=>pub.push(row(nm(r),r.area,G[r.id]?r.id:null)));
  if(small.length>1) pub.push(row(`Smaller program rooms · ${small.length} rooms`,small.reduce((a,r)=>a+r.area,0),null,small.map(r=>`${nm(r)} ${n0(r.area)} m²`).join(' · '))); else small.forEach(r=>pub.push(row(nm(r),r.area,G[r.id]?r.id:null)));
  const wcs=sup.filter(r=>/^wc/.test(r.id)), cots=sup.filter(r=>/^cot/.test(r.id)); if(wcs.length) spt.push(row(`WCs, women and men (${wcs.length} rooms)`,wcs.reduce((a,r)=>a+r.area,0),'wc')); if(cots.length) spt.push(row(`Cot and supply storage (${cots.length} rooms)`,cots.reduce((a,r)=>a+r.area,0),'cot'));
  const others=sup.filter(r=>!wcs.includes(r)&&!cots.includes(r)), clin=others.filter(r=>BOH.has(r.id)&&r.id!=='uwc'), refu=others.filter(r=>!clin.includes(r));
  for(const [lab,g] of [['Clinic support rooms',clin],['Refuge support rooms',refu]]){ if(g.length>1) spt.push(row(`${lab} · ${g.length} rooms`,g.reduce((a,r)=>a+r.area,0),null,g.map(r=>`${nm(r)} ${n0(r.area)} m²`).join(' · '))); else g.forEach(r=>spt.push(row(nm(r),r.area,G[r.id]?r.id:null))); }
  const area=Object.fromEntries(rs.map(r=>[r.id,r])); for(const [lab,ids] of Object.entries(d.dcGroups||{})){ const m=ids.map(i=>area[i]).filter(Boolean); const a=m.reduce((t,r)=>t+r.area,0); if(a) dc.push(row(lab,a,null,m.length>1?m.map(r=>`${nm(r)} ${n0(r.area)} m²`).join(' · '):null)); }
  const by=a=>a.sort((p,q)=>q.area-p.area); return {pub:by(pub),spt:by(spt),dc:by(dc)}; }

function roomsHTML(d){ const S=groups(d), PX=1.6, CLIP=560;
  const bar=(r,fill)=>{ const w=Math.min(CLIP,r.area*PX), clip=r.area*PX>CLIP, min=r.g&&r.g[0]!=null?r.g[0]:null, mw=min!=null?Math.min(CLIP,min*PX):null, low=min!=null&&r.area<min-0.05;
    return `<div class="c7-r"><div class="c7-l"><b>${esc(r.label)}</b><span>${n0(r.area)} m²</span></div><div class="c7-bw"><div class="c7-b" style="width:${(w/CLIP*100).toFixed(1)}%;background:${fill}">${clip?'<i>//</i>':''}</div>${mw!=null?`<div class="c7-t" style="left:${(mw/CLIP*100).toFixed(1)}%" title="guidance minimum ${n0(min)} m²"></div>`:''}</div>
      <div class="c7-w">${r.g?`${low?`<b class="c7-low">Below guidance: </b>`:''}${esc(r.g[1])}<small>${esc(r.g[2])}</small>`:''}${r.drawer?`<details><summary>▸ ${esc(r.label.split(' · ')[1]||'the rooms')}</summary><p>${esc(r.drawer)}</p></details>`:''}</div></div>`; };
  const sum=a=>a.reduce((t,r)=>t+r.area,0), sec=(t,a,fill)=>a.length?`<h4>${esc(t)} <span>${n0(sum(a))} m²</span></h4>${a.map(r=>bar(r,typeof fill==='function'?fill(r):fill)).join('')}`:'';
  return `<p class="c7-n">Bar length is floor area (clipped at the right edge where marked //). A tick marks the guidance minimum where one exists. Cores, circulation and loading are left out: the guidance doesn’t size them.</p>
    ${sec('Public program',S.pub,PROG)}${sec('Public support',S.spt,SUP)}${sec('Data-centre rooms',S.dc,r=>/^Data hall/.test(r.label)?HALL:DCS)}
    <p class="c7-n">Rooms and areas: the reference layout for 339. Guidance minimums and why-lines: the tool’s room guidance for the emergency hub (clause numbers only, no code text), as read for this card. “Project assumption” = a value set for this project, not an outside source.</p>`; }

const CSS=`<style>.c7 h3{margin:18px 0 4px;font-size:18px;font-weight:600;color:${INK}} .c7 h4{margin:14px 0 4px;font-size:14px;font-weight:600;color:${INK}} .c7 h4 span{font-weight:400;color:${INK2}} .c7-n{font-size:12px;color:${INK2};margin:4px 0}
 .c7{min-width:0;max-width:100%} .c7-r{display:grid;grid-template-columns:200px minmax(0,1fr) 260px;gap:10px;align-items:center;padding:4px 0;border-bottom:1px solid #F1F2F5} .c7-l b{display:block;font-size:13px;color:${INK};font-weight:600} .c7-l span{font-size:12px;color:${INK2}}
 .c7-bw{position:relative;height:16px} .c7-b{height:16px;border-radius:2px;position:relative;border:1px solid rgba(30,42,71,.12)} .c7-b i{position:absolute;right:4px;top:-1px;font-style:normal;color:#fff;font-weight:700} .c7-t{position:absolute;top:-3px;width:2px;height:22px;background:${INK}}
 .c7-w{font-size:12.5px;color:${INK2};line-height:1.35} .c7-w small{display:block;font-size:12px;color:#5E6782} .c7-low{color:${LOW}} .c7-w details summary{cursor:pointer;color:${INK}} .c7-w details p{margin:2px 0 0}
 .c7-d{font-size:12.5px;color:${INK2}} .c7-d summary{cursor:pointer;color:${INK}} @media (max-width:820px){ .c7-r{grid-template-columns:1fr} }</style>`;

async function html(){ const d=await get(); if(!d) return ''; return `${CSS}<section class="c7"><h3>Where the power and heat go</h3><p class="c7-n">In a year. Every watt the building draws ends up as heat; the question is where it goes.</p>${heatFlow({MW:+d.MW,D:null,of:'the reference layout’s'})}<h3>The rooms, to scale</h3>${roomsHTML(d)}</section>`; }
 
const s2=v=>{ v=+v; if(!(v>0)) return '0'; const p=Math.pow(10,Math.floor(Math.log10(v))-1); return (Math.round(v/p)*p).toLocaleString('en-CA'); };
const HCOP=[3.1,3.6];    
const VIO='#7A4FE0', RED='#1E2A47';    
function heatFlow(o){ const R=(BD.eng&&BD.eng.R)||{}, P=R.pue||[1.4,1.55], LF=R.lfR||[0.4,0.6], MW=+o.MW; if(!(MW>0)) return '';
  const h=8760, S=[MW*h*LF[0],MW*h*LF[1]], F=[S[0]*P[0],S[1]*P[1]], L=[F[0]-S[0],F[1]-S[1]], D=Array.isArray(o.D)&&o.D[1]>0?o.D:null;
  const N=D?[Math.max(0,S[0]-D[1]),Math.max(0,S[1]-D[0])]:null, E=D?[D[0]/HCOP[1],D[1]/HCOP[0]]:null;
  const Wv=980, top=46, K=230/F[1], xA=170, xB=390, xC=610, nw=14, gap=26;
  const hF=F[1]*K, hS=S[1]*K, hL=L[1]*K, hD=D?Math.max(1.2,D[1]*K):0, hN=hS-(D?D[1]*K:0);
  const yA=top, yBs=top, yBl=top+hS+gap, yCd=top-18, yCn=yCd+hD+(D?14:0), yCr=yBl+12;
  const band=(x0,a0,b0,x1,a1,b1,fill,op,dash)=>{ const m=(x0+x1)/2; return '<path d="M'+x0+','+a0+'C'+m+','+a0+' '+m+','+a1+' '+x1+','+a1+'L'+x1+','+b1+'C'+m+','+b1+' '+m+','+b0+' '+x0+','+b0+'Z" fill="'+(dash?'none':fill)+'" fill-opacity="'+(op||1)+'"'+(dash?' stroke="'+fill+'" stroke-width="1.4" stroke-dasharray="4 3"':'')+'/>'; };
  const node=(x,y,hh,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+nw+'" height="'+Math.max(1.2,hh)+'" fill="'+fill+'"/>';
  const T=(x,y,str,o2)=>{ o2=o2||{}; return '<text class="hf-t" x="'+x+'" y="'+y+'" font-size="'+(o2.sz||15)+'" font-weight="'+(o2.w||400)+'" fill="'+(o2.c||INK)+'" text-anchor="'+(o2.a||'start')+'">'+esc(str)+'</text>'; };
  const num=(x,y,n,c)=>'<g class="hf-n"><circle cx="'+x+'" cy="'+y+'" r="11" fill="#fff" stroke="'+(c||INK)+'" stroke-width="1.4"/><text x="'+x+'" y="'+y+'" dominant-baseline="central" font-size="14" font-weight="600" fill="'+(c||INK)+'" text-anchor="middle">'+n+'</text></g>';
  const out=['<defs><pattern id="c7h" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="'+HFILL+'"/><line x1="0" y1="0" x2="0" y2="10" stroke="'+HLINE+'" stroke-width="4"/></pattern></defs>'], key=[];
   
  out.push(node(xA,yA,hF,ELEC), band(xA+nw,yA,yA+hS,xB,yBs,yBs+hS,ELEC,1), band(xA+nw,yA+hS,yA+hF,xB,yBl,yBl+hL,ELEC,1), node(xB,yBs,hS,HALL), node(xB,yBl,hL,DCS));
  key.push(['Power in',s2(F[0])+'–'+s2(F[1])+' MWh a year (servers × PUE '+P[0]+'–'+P[1]+')'],['Servers',MW.toFixed(2)+' MW · '+s2(S[0])+'–'+s2(S[1])+' MWh a year; all of it becomes heat'],['Cooling and power losses',s2(L[0])+'–'+s2(L[1])+' MWh a year']);
  out.push(num(xA-22,yA+hF/2,1), T(xA-40,yA+hF/2-6,'Power in',{a:'end',w:600}), T(xA-40,yA+hF/2+14,s2(F[0])+'–'+s2(F[1]),{a:'end',sz:13,c:INK2}), T(xA-40,yA+hF/2+31,'MWh a year',{a:'end',sz:13,c:INK2}));
  out.push(num(xB+nw/2,yBs-16,2), T(xB+nw/2,yBs-34,'Servers '+MW.toFixed(2)+' MW',{a:'middle',w:600,sz:14}), num(xB+nw/2,yBl+hL+18,3), T(xB+nw/2,yBl+hL+48,'Cooling and power losses',{a:'middle',sz:13,c:INK2}));
   
  if(D){ out.push(band(xB+nw,yBs,yBs+D[1]*K,xC,yCd,yCd+hD,VIO,1), node(xC,yCd,hD,VIO));
    const bw=84, hx=Math.round((xB+nw+xC)/2-bw/2), hy=Math.round((yBs+yCd)/2)-12; out.push('<rect x="'+hx+'" y="'+hy+'" width="'+bw+'" height="24" rx="3" fill="#fff" stroke="'+VIO+'" stroke-width="1.4"/>', T(hx+bw/2,hy+16,'heat pump',{a:'middle',sz:12,c:VIO,w:600}), '<path d="M'+(hx+bw/2)+','+(hy-22)+' L'+(hx+bw/2)+','+hy+'" stroke="'+ELEC+'" stroke-width="2.2"/>', T(hx+bw/2+8,hy-12,'+ electricity '+s2(E[0])+'–'+s2(E[1])+' MWh',{sz:11,c:INK2}));
    out.push(num(xC+nw+16,yCd+hD/2,4,VIO), T(xC+nw+32,yCd+hD/2-4,'To the public floors',{w:600,c:VIO}), T(xC+nw+32,yCd+hD/2+14,Math.round(+D[0]).toLocaleString('en-CA')+'–'+Math.round(+D[1]).toLocaleString('en-CA')+' MWh a year, all of their heat need',{sz:13,c:INK2}));
    key.push(['To the public floors',Math.round(+D[0]).toLocaleString('en-CA')+'–'+Math.round(+D[1]).toLocaleString('en-CA')+' MWh a year, all of their heat need, with a heat pump (COP '+HCOP[0].toFixed(1)+'–'+HCOP[1].toFixed(1)+'; electricity in about '+s2(E[0])+'–'+s2(E[1])+' MWh a year)']);
    out.push(band(xB+nw,yBs+D[1]*K,yBs+hS,xC,yCn,yCn+hN,'url(#c7h)',1), band(xB+nw,yBs+D[1]*K,yBs+hS,xC,yCn,yCn+hN,VIO,1,true), '<rect x="'+xC+'" y="'+yCn+'" width="'+nw+'" height="'+hN+'" fill="url(#c7h)" stroke="'+VIO+'" stroke-width="1.4" stroke-dasharray="4 3"/>');    
    out.push(num(xC+nw+16,yCn+hN/2,5,VIO), T(xC+nw+32,yCn+hN/2-4,'Could go to neighbours (up to)',{w:600,c:VIO}), T(xC+nw+32,yCn+hN/2+14,'up to about '+s2(N[0])+'–'+s2(N[1])+' MWh a year',{sz:13,c:INK2}), T(xC+nw+32,yCn+hN/2+31,'if the cooling runs through water; less with outside air',{sz:13,c:INK2}));
    key.push(['Could go to neighbours (up to)','up to about '+s2(N[0])+' to '+s2(N[1])+' MWh a year, if the cooling runs through water. Less if it cools with outside air. If no one takes it, it is thrown away at the plant too.']); }
  else { out.push(band(xB+nw,yBs,yBs+hS,xC,yCn,yCn+hS,'url(#c7h)',1), '<path d="M'+(xB+nw)+','+yBs+'C'+((xB+nw+xC)/2)+','+yBs+' '+((xB+nw+xC)/2)+','+yCn+' '+xC+','+yCn+'M'+(xB+nw)+','+(yBs+hS)+'C'+((xB+nw+xC)/2)+','+(yBs+hS)+' '+((xB+nw+xC)/2)+','+(yCn+hS)+' '+xC+','+(yCn+hS)+'" fill="none" stroke="'+VIO+'" stroke-width="1.4" stroke-dasharray="6 4"/>', '<rect x="'+xC+'" y="'+yCn+'" width="'+nw+'" height="'+hS+'" fill="url(#c7h)" stroke="'+VIO+'" stroke-width="1.4" stroke-dasharray="4 3"/>', num(xC+nw+16,yCn+hS/2,4,VIO), T(xC+nw+32,yCn+hS/2-4,'The servers’ heat',{w:600,c:VIO}), T(xC+nw+32,yCn+hS/2+14,'the public floors’ share: not known',{sz:13,c:INK2}));
    key.push(['The servers’ heat','how much of it the public floors use is not known for this layout']); }
   
  out.push(band(xB+nw,yBl,yBl+hL,xC,yCr,yCr+hL,LOSS,1), node(xC,yCr,hL,LOSS), num(xC+nw+16,yCr+hL/2,D?6:5,RED), T(xC+nw+32,yCr+hL/2-4,'Thrown away at the plant',{w:600,c:RED}), T(xC+nw+32,yCr+hL/2+14,s2(L[0])+'–'+s2(L[1])+' MWh a year of losses',{sz:13,c:INK2}), T(xC+nw+32,yCr+hL/2+31,'plus any server heat not sent on',{sz:13,c:INK2}));
  key.push(['Thrown away at the plant',s2(L[0])+'–'+s2(L[1])+' MWh a year: the cooling and power losses, as heat, plus any server heat not sent on to the public floors or neighbours']);
  const H=Math.max(yCr+hL,yBl+hL)+70;
  const svg='<svg class="hf" data-fit="1" viewBox="0 0 '+Wv+' '+H+'" role="img" aria-label="Where the power and heat go in a year, to scale in MWh" style="width:100%;height:auto;font-family:\'IBM Plex Sans\',system-ui,sans-serif">'+out.join('')+'</svg>';
  const list='<ol class="hf-key">'+key.map(([k,v])=>'<li><b>'+esc(k)+'</b> '+esc(v)+'</li>').join('')+'</ol>';
  const where=o.where?'<p class="hf-where"><b>Where the spare heat could go.</b> '+esc(o.where)+'</p>':'';
  const foot='<details class="hf-how"><summary>How it is worked out</summary><p class="c7-n">Bands to scale in MWh a year, drawn at the upper end (load factor '+LF[1]+', PUE '+P[1]+'). Servers '+MW.toFixed(2)+' MW is '+esc(o.of||'this layout’s')+' IT load. '+(D?'The public floors’ heat need is the layout’s own estimate; the heat pump’s COP '+HCOP[0].toFixed(1)+'–'+HCOP[1].toFixed(1)+' is from the Danish Energy Agency’s technology data, sheet 40 (August 2026; waste-heat heat pumps to 70 °C: 3.1 at 1 MW, 3.6 at 3 MW). ':'')+'Rounded; parts may not add exactly. Whatever heat is not sent on is thrown away at the plant.</p></details>';
  return '<style>.hf-where{margin:12px 0 4px;padding:8px 10px;border-left:3px solid '+VIO+';background:#F6F3FD;font-size:13.5px;line-height:1.5;color:'+INK+'}.hf-how{margin:8px 0 0}.hf-how summary{cursor:pointer;font-size:12.5px;color:'+INK2+'}.hf-key{margin:10px 0 0;padding-left:1.4em;font-size:13px;line-height:1.5;color:'+INK+'}.hf-key li{margin:0 0 4px}@media (min-width:761px){.hf-key{display:none}}@media (max-width:760px){.hf .hf-t{display:none}.hf .hf-n circle{r:28px;stroke-width:3px}.hf .hf-n text{font-size:34px}}</style>'+svg+list+where+foot; }
 
function heatA2(o){ const R=(BD.eng&&BD.eng.R)||{}, P=R.pue||[1.4,1.55], LF=R.lfR||[0.4,0.6], MW=+o.MW, D=o.D, h=8760;
  const S=[MW*h*LF[0],MW*h*LF[1]], F=[S[0]*P[0],S[1]*P[1]], L=[F[0]-S[0],F[1]-S[1]], N=[Math.max(0,S[0]-D[1]),Math.max(0,S[1]-D[0])], E=[D[0]/HCOP[1],D[1]/HCOP[0]], r=a=>s2(a[0])+'–'+s2(a[1]);
  const fig={powerIn:r(F),servers:MW.toFixed(2)+' MW',losses:r(L),pub:Math.round(+D[0]).toLocaleString('en-CA')+'–'+Math.round(+D[1]).toLocaleString('en-CA'),hpElec:r(E),nb:r(N),nbWhere:o.where||'',wet:!!o.wet,u:{powerIn:F[1],servers:S[1],losses:L[1],pub:D[1],hpElec:E[1],nb:N[1],rej:L[1]}};    
  const note='<details class="hf-how"><summary>How it is worked out</summary><p class="c7-n">Power in = servers × PUE '+P[0]+'–'+P[1]+'; yearly figures use a load factor of '+LF[0]+'–'+LF[1]+'; bands to scale in MWh a year at the upper end. Servers '+MW.toFixed(2)+' MW is '+esc(o.of||'this layout’s')+' IT load. The public floors’ heat need is the layout’s own estimate; the heat pump’s COP '+HCOP[0].toFixed(1)+'–'+HCOP[1].toFixed(1)+' is from the Danish Energy Agency’s technology data, sheet 40 (August 2026; waste-heat heat pumps to 70 °C: 3.1 at 1 MW, 3.6 at 3 MW); its electricity = heat delivered ÷ COP. “Could go to neighbours” = the servers’ heat less the public floors’ need, if the cooling runs through water. Whatever heat is not sent on is thrown away at the plant. Rounded to 2 significant figures; parts may not add exactly.</p></details>';
  return '<style>.hf-how{margin:8px 0 0}.hf-how summary{cursor:pointer;font-size:12.5px;color:'+INK2+'}.c7{width:100%}.hf2{min-height:240px;width:100%;align-self:stretch;box-sizing:border-box}</style><div class="hf2" data-hd="'+esc(JSON.stringify(fig))+'"></div>'+note; }
let HDT=null; const HRO=typeof ResizeObserver!=='undefined'?new ResizeObserver(es=>{ es.forEach(e=>{ const el=e.target, w=Math.round(e.contentRect.width); if(w>=200&&el.dataset.w!==String(w)) draw1(el,w); }); }):null;
function draw1(el,w){ el.dataset.w=String(w); try{ window.heatDiagram(el,'A',JSON.parse(el.dataset.hd)); }catch(e){ console.warn('heat diagram',e); } }
function hdRun(){ if(!window.heatDiagram) return; document.querySelectorAll('.hf2[data-hd]').forEach(el=>{ if(HRO&&!el.dataset.ro){ el.dataset.ro='1'; HRO.observe(el); } const w=el.clientWidth; if(w<200||el.dataset.w===String(w)) return; draw1(el,w); }); }
try{ new MutationObserver(()=>{ if(document.querySelector('.hf2[data-hd]:not([data-w])')) hdRun(); }).observe(document.documentElement,{childList:true,subtree:true}); addEventListener('resize',()=>{ clearTimeout(HDT); HDT=setTimeout(()=>{ document.querySelectorAll('.hf2[data-w]').forEach(el=>{ if(el.dataset.w!==String(el.clientWidth)) delete el.dataset.w; }); hdRun(); },150); }); }catch(e){}
function heat(o){ if(!(+o.MW>0)) return ''; if(Array.isArray(o.D)&&o.D[1]>0&&window.heatDiagram) return CSS+'<section class="c7">'+heatA2(o)+'</section>';
  return CSS+'<section class="c7"><h3>Where the power and heat go</h3><p class="c7-n">'+(o.who?esc(o.who)+'. ':'')+'In a year. Every watt the building draws ends up as heat; the question is where it goes.</p>'+heatFlow(o)+'</section>'; }
 
function flow(MW,who){ if(!(+MW>0)) return ''; return `${CSS}<section class="c7"><h3>Where the power goes</h3><p class="c7-n">${who?esc(who)+'. ':''}At full load. Every watt the building draws ends up as heat; the question is how much of it the public floors use.</p>${energy({MW:+MW,of:'this layout’s'})}</section>`; }
BD.f1card7={html,flow,heat,s2,ref:get};
})();
