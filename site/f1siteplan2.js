 
(function(){
const BD=window.BD=window.BD||{};
const C={paper:'#FFFFFF',lotFill:'#FBFAF7',lotLine:'#1E2A47',band:'#E6E3DC',bandText:'#4A4F57',bldg:'#2B2F36',yard:'#E8EDF4',yardLine:'#8C99AE',
  eq:'#FFFFFF',eqLine:'#3D5185',court:'#F2EDE3',courtLine:'#B5A588',route:'#3D5185',farm:'#D9EBC7',farmText:'#3E6B2E',fg:'#EDF0E8',fgLine:'#8E9A82',dim:'#4A5672',ink:'#1E2A47',mute:'#6B7389',accent:'#CC746C'};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n1=v=>(Math.round(v*10)/10).toFixed(1), n0=v=>Math.round(+v||0).toLocaleString('en-CA');
const DOOR={'public entry':['P','Public entry'],'public exit':['E','Public exit'],'exit stair discharge':['S','Stair exit'],'dock door':['L','Loading dock'],'staff entry or data-centre exit':['DC','Staff or data-centre door']};
const doorOf=k=>DOOR[k]||(k?[String(k).charAt(0).toUpperCase(),k]:['D','Door']);    
const EQ={gen:['G','Generator'],pad:['T','Transformer pad'],chiller:['C','Chiller']};
function render2(S,o){ o=o||{}; if(!S||!S.lot) return '';
  if(Array.isArray(S.plant)&&S.plant.some(q=>q&&!q.kind)) S=Object.assign({},S,{plant:S.plant.map(q=>q&&!q.kind?Object.assign({},q,{kind:/generator/i.test(q.name||'')||/^[gh]\d/i.test(q.id||'')?'gen':/transformer|kVA/i.test(q.name||'')||/^t\d/i.test(q.id||'')?'pad':/chiller/i.test(q.name||'')||/^c\d/i.test(q.id||'')?'chiller':q.kind}):q)});    
  const fs=o.fs||12, W=o.W||900;
  const lot=S.lot, us=lot.map(p=>p[0]), vs=lot.map(p=>p[1]), U0=Math.min(...us), U1=Math.max(...us), V0=Math.min(...vs), V1=Math.max(...vs);
  const FPR=(S.footprint||[]).length&&Array.isArray(S.footprint[0][0])?S.footprint:[S.footprint||[]], fp=FPR.flat(), fu=fp.map(p=>p[0]), fv=fp.map(p=>p[1]), FU0=Math.min(...fu), FU1=Math.max(...fu), FV0=Math.min(...fv), FV1=Math.max(...fv);
  const hasLane=(S.lanes||[]).length>0, band=7;    
  const mL=fs*7.2, mR=fs*2, mT=fs*1.5, mB=fs*7.5;   
  const NBR=(S.neighbours||[]).filter(r=>Array.isArray(r)&&r.length>2), PV=NBR.length?Math.min(24,Math.max(10,(V1-V0)*0.25)):0, PU=NBR.length?Math.min(18,Math.max(8,(U1-U0)*0.2)):0;    
  const spanV=V1-V0+2*PV, spanU=(U1-U0)+band+(hasLane?band:0)+2+PU;
  const k=Math.min((W-mL-mR)/spanV,(o.H?(o.H-mT-mB-fs*6):1e9)/spanU);
  const X=v=>mL+(v-V0+PV)*k, Y=u=>mT+(PU+(hasLane?band+1:0)+(U1-u))*k;
  const P=q=>`${X(q[1]).toFixed(1)},${Y(q[0]).toFixed(1)}`, ring=R=>'M'+R.map(P).join('L')+'Z';
  const rect=(r,fill,stroke,sw,extra)=>{ const x=X(Math.min(r[2],r[3])), y=Y(Math.max(r[0],r[1])), w=Math.abs(r[3]-r[2])*k, h=Math.abs(r[1]-r[0])*k; return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${sw||1}"`:''}${extra||''}/>`; };
  const out=[], top=[];
   
  if(NBR.length){ const nid='nb'+Math.random().toString(36).slice(2,7), x0=X(V0-PV), x1=X(V1+PV); out.push(`<clipPath id="${nid}"><path clip-rule="evenodd" d="M${x0.toFixed(1)},0H${x1.toFixed(1)}V${Y(U0).toFixed(1)}H${x0.toFixed(1)}Z${ring(lot)}"/></clipPath><g data-nb="1" clip-path="url(#${nid})">${NBR.map(R=>`<path d="${ring(R)}" fill="#E4E6EB" stroke="#C9CDD6" stroke-width="0.6"/>`).join('')}</g>`); }    
  const yS0=Y(U0), yS1=Y(U0-band); out.push(`<rect x="${X(V0-PV).toFixed(1)}" y="${(yS0+0.5).toFixed(1)}" width="${(spanV*k).toFixed(1)}" height="${(yS1-yS0).toFixed(1)}" fill="${C.band}"/>`);
  const STREET={x:X((V0+V1)/2),y:(yS0+yS1)/2,t:o.street||'Street',x0:X(V0),x1:X(V1)};    
  if(hasLane){ const yL1=Y(U1), yL0=Y(U1+band); out.push(`<rect x="${X(V0-PV).toFixed(1)}" y="${yL0.toFixed(1)}" width="${(spanV*k).toFixed(1)}" height="${(yL1-yL0-0.5).toFixed(1)}" fill="${C.band}"/><text x="${X((V0+V1)/2).toFixed(1)}" y="${((yL0+yL1)/2+fs*0.38).toFixed(1)}" font-size="${fs*0.95}" fill="${C.bandText}" text-anchor="middle">${esc((S.lanes[0]&&S.lanes[0].label)||'Lane')}</text>`); }
   
  out.push(`<path d="${ring(lot)}" fill="${C.lotFill}"/>`);
   
  if(S.frontGarden){ const cid='sp2c'+Math.random().toString(36).slice(2,8);    
    out.push(`<clipPath id="${cid}"><path d="${ring(lot)}"/></clipPath><path clip-path="url(#${cid})" d="${ring(S.frontGarden.ring)}" fill="${C.fg}" stroke="${C.fgLine}" stroke-width="0.8" stroke-dasharray="3 2"/>`); }
   
  if(S.farm&&(S.farm.rects||[]).length){ S.farm.rects.forEach(r=>out.push(rect(r,C.farm))); const big=S.farm.rects.slice().sort((a,b)=>Math.abs((b[1]-b[0])*(b[3]-b[2]))-Math.abs((a[1]-a[0])*(a[3]-a[2])))[0];
    if(Math.abs(big[3]-big[2])*k>fs*9&&Math.abs(big[1]-big[0])*k>fs*2.4) out.push(`<text x="${X((big[2]+big[3])/2).toFixed(1)}" y="${(Y((big[0]+big[1])/2)+fs*0.35).toFixed(1)}" font-size="${fs*0.9}" fill="${C.farmText}" text-anchor="middle">Suggested urban farm</text>`); }
   
  const yr=(S.yard&&S.yard.rings)||[];     yr.forEach(R=>out.push(`<path d="${ring(R)}" fill="${C.yard}" stroke="${C.yardLine}" stroke-width="0.8"/>`));
  if(S.court) out.push(rect(S.court,C.court,C.courtLine,0.8,' stroke-dasharray="4 3"'));
   
  for(const q of (S.plant||[]).filter(q=>!q.roof&&Array.isArray(q.rect))){ out.push(rect(q.rect,C.eq,C.eqLine,1)); const t=(EQ[q.kind]||[String(q.kind||'?').charAt(0).toUpperCase()])[0], r=q.rect, w=Math.abs(r[3]-r[2])*k, h=Math.abs(r[1]-r[0])*k;
    if(Math.min(w,h)>fs*0.95) out.push(`<text x="${X((r[2]+r[3])/2).toFixed(1)}" y="${(Y((r[0]+r[1])/2)+fs*0.33).toFixed(1)}" font-size="${fs*0.85}" font-weight="600" fill="${C.eqLine}" text-anchor="middle" data-eqt="1">${t}</text>`); }    
   
   
  if(o.art&&Array.isArray(S.zones1)&&S.zones1.length&&BD.f1mass){ const M=BD.f1mass, lab=[], PLB=[], cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
    for(const z of S.zones1){ const zn=z.zone==='clinic'?'public-program':z.zone, col=/circ/.test(zn)?(/dc/.test(zn)?'#E9EDF5':'#E4E1DA'):M.colour(zn,S.typology), nm=cap(M.NAME[zn]||String(zn).replace(/-/g,' '));
      const parts=(z.rings&&z.rings.length)?z.rings:(z.rects||[]).map(r=>[[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]]);
      for(const R of parts){ if(!R||R.length<3) continue; out.push(`<path d="${ring(R)}" fill="${col}" stroke="#FFFFFF" stroke-width="0.8"/>`);
        const a=Math.abs(R.reduce((s,p,i)=>{ const q=R[(i+1)%R.length]; return s+p[0]*q[1]-q[0]*p[1]; },0)/2), xs=R.map(p=>X(p[1])), ys=R.map(p=>Y(p[0])), x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
        if(!/circ|core/.test(zn)){ const dk=/^(dc|hall|core|plant)/.test(zn)||/public-program/.test(zn), SP=R.map(p=>[X(p[1]),Y(p[0])]), tw=nm.length*fs*0.56+6, aw=(n0(a)+' m²').length*fs*0.5+6;    
          const inP=(x,y)=>{ let c=false; for(let i=0,j=SP.length-1;i<SP.length;j=i++){ const [xi,yi]=SP[i],[xj,yj]=SP[j]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) c=!c; } return c; };
          const cands=[[(x0+x1)/2,(y0+y1)/2]].concat((z.rects||[]).map(r=>({c:[X((r[2]+r[3])/2),Y((r[0]+r[1])/2)],A:Math.abs((r[1]-r[0])*(r[3]-r[2]))})).sort((p,q)=>q.A-p.A).map(q=>q.c));
          const fits=(cx,cy,w,t,b)=>{ const bx=[cx-w/2,cy-t,cx+w/2,cy+b]; if(![[bx[0],bx[1]],[bx[2],bx[1]],[bx[0],bx[3]],[bx[2],bx[3]],[cx,cy]].every(q=>inP(q[0],q[1]))) return null; if(PLB.some(q=>bx[0]<q[2]&&q[0]<bx[2]&&bx[1]<q[3]&&q[1]<bx[3])) return null; return bx; };
          let done=false; for(const two of [true,false]){ if(done) break; for(const [cx,cy] of cands){ const w=two?Math.max(tw,aw):tw, bx=fits(cx,cy,w,fs*1.05,two?fs*1.3:fs*0.35); if(!bx) continue; PLB.push(bx); done=true;
            lab.push(`<text x="${cx.toFixed(1)}" y="${(cy-fs*0.15).toFixed(1)}" text-anchor="middle" font-size="${fs*0.9}" font-weight="600" fill="${dk?'#FFFFFF':C.ink}">${esc(nm)}</text>`+(two?`<text x="${cx.toFixed(1)}" y="${(cy+fs*0.95).toFixed(1)}" text-anchor="middle" font-size="${fs*0.8}" fill="${dk?'#FFFFFF':C.ink}">${n0(a)} m²</text>`:'')); break; } } } } }
    out.push(`<path d="${FPR.map(ring).join('')}" fill="none" stroke="${C.bldg}" stroke-width="1.6"/>`); out.push(...lab); }
  else
  out.push(`<path d="${FPR.map(ring).join('')}" fill="${C.bldg}" stroke="${C.bldg}" stroke-width="0.6"/>`);
   
  out.push(`<path d="${ring(lot)}" fill="none" stroke="${C.lotLine}" stroke-width="1.1"/>`);
  if(S.yardLines&&S.yardLines.length) out.push(`<g data-yards="1">${S.yardLines.map(q=>`<path d="M${P(q.a)}L${P(q.b)}" stroke="${C.lotLine}" stroke-width="1" stroke-dasharray="7 5" fill="none"/>`).join('')}</g>`);    
   
  const docks=(S.doors||[]).filter(d=>/dock/.test(d.kind)); let route=null;
  if(Array.isArray(S.drive)&&S.drive.length>1) route=S.drive.map(q=>q.slice()); else if(hasLane&&docks.length){ const d=docks.slice().sort((a,b)=>b.p[0]-a.p[0])[0]; route=[[U1+band*0.5,d.p[1]],[d.p[0]+0.8,d.p[1]]]; }
  if(route){ out.push(`<defs><marker id="sp2arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${(fs*0.55).toFixed(1)}" markerHeight="${(fs*0.55).toFixed(1)}" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0,0L10,5L0,10Z" fill="${C.route}"/></marker></defs><path d="M${route.map(P).join('L')}" fill="none" stroke="${C.route}" stroke-width="${(fs*0.15).toFixed(1)}" stroke-dasharray="${fs*0.6} ${fs*0.4}" marker-end="url(#sp2arr)"/>`); }
   
  const cu=(FU0+FU1)/2, cv=(FV0+FV1)/2, tags=[], ts=Math.max(0.62,Math.min(1,k/9));    
  for(const d of S.doors||[]){ const [t,lab]=doorOf(d.kind), main=d.kind==='public entry';
    const alongV=d.wall==='v';  
    let nu=0, nv=0; if(alongV) nu=d.p[0]<cu?-1:1; else nv=d.p[1]<cv?-1:1;
    const tick=1.4, rr=(main?fs*0.95:fs*0.72)*ts*(doorOf(d.kind)[0].length>1?1.25:1), off=tick+rr/k+0.35; const a=[d.p[0]-nu*0.2,d.p[1]-nv*0.2], b=[d.p[0]+nu*tick,d.p[1]+nv*tick];
    out.push(`<line x1="${X(a[1]).toFixed(1)}" y1="${Y(a[0]).toFixed(1)}" x2="${X(b[1]).toFixed(1)}" y2="${Y(b[0]).toFixed(1)}" stroke="${main?C.accent:C.ink}" stroke-width="${main?2.4:1.6}"/>`);
    let tx=X(d.p[1]+nv*off), ty=Y(d.p[0]+nu*off); const r=rr;
    for(let g=0;g<20;g++){ const hit=tags.find(q=>Math.hypot(q.x-tx,q.y-ty)<q.r+r+2); if(!hit) break; if(alongV) tx+=(tx>=hit.x?1:-1)*(hit.r+r+2-Math.abs(tx-hit.x)); else ty+=(ty>=hit.y?1:-1)*(hit.r+r+2-Math.abs(ty-hit.y)); }
    for(let g=0;g<4&&tags.some(q=>Math.hypot(q.x-tx,q.y-ty)<q.r+r+2);g++){ if(alongV) ty+=(nu<0?1:-1)*(2*r+2); else tx+=(nv<0?-1:1)*(2*r+2); }    
    tx=Math.min(Math.max(tx,r+1),W-r-1); ty=Math.max(ty,r+1); tags.push({x:tx,y:ty,r,t,main,ts,al:alongV}); }   /* SWEEP-ART-9: kept inside the frame */
  for(const q of tags) top.push(`<g data-dtag="${q.al?'h':'v'}"><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${q.r.toFixed(1)}" fill="${q.main?C.accent:'#FFFFFF'}" stroke="${q.main?C.accent:C.ink}" stroke-width="1"/><text x="${q.x.toFixed(1)}" y="${(q.y+fs*q.ts*(q.main?0.36:0.28)).toFixed(1)}" font-size="${(q.main?fs*1.0:fs*0.75)*q.ts*(q.t.length>1?0.85:1)}" font-weight="600" fill="${q.main?'#FFFFFF':C.ink}" text-anchor="middle">${q.t}</text></g>`);
   
  const sb=[['front',FU0-U0,[ (U0+FU0)/2, cv ]],['rear',U1-FU1,[ (FU1+U1)/2, cv ]],['side',FV0-V0,[ cu, (V0+FV0)/2 ]],['side',V1-FV1,[ cu, (FV1+V1)/2 ]]];
  const placed=[]; for(const q of (S.plant||[]).filter(q=>!q.roof&&Array.isArray(q.rect))){ const r=q.rect, xa=X(Math.min(r[2],r[3])), xb=X(Math.max(r[2],r[3])), ya=Y(Math.max(r[0],r[1])), yb=Y(Math.min(r[0],r[1])); placed.push({x:(xa+xb)/2,y:(ya+yb)/2,w:Math.abs(xb-xa)-14,h:Math.abs(yb-ya)}); }    
  const clear=(x,y,w,h)=>!tags.some(q=>Math.abs(q.x-x)<w/2+q.r+2&&Math.abs(q.y-y)<h/2+q.r+2)&&!placed.some(b=>Math.abs(b.x-x)<(w+b.w)/2+14&&Math.abs(b.y-y)<(h+b.h)/2+2);
  { const YR=(S.yard&&S.yard.rings)||[], inR=(R,p)=>{ let c=false; for(let i=0,j=R.length-1;i<R.length;j=i++){ const a=R[i],b=R[j]; if(((a[1]>p[1])!==(b[1]>p[1]))&&(p[0]<(b[0]-a[0])*(p[1]-a[1])/((b[1]-a[1])||1e-9)+a[0])) c=!c; } return c; }, inY=p=>YR.some(R=>inR(R,p));    
    if(YR.length) for(const d of S.doors||[]){ if(!/exit|entry/.test(d.kind||'')) continue; const alongV=d.wall==='v'; let nu=0,nv=0; if(alongV) nu=d.p[0]<cu?-1:1; else nv=d.p[1]<cv?-1:1;
      if(!inY([d.p[0]+nu*0.6,d.p[1]+nv*0.6])) continue; let t=0.6; while(t<80&&inY([d.p[0]+nu*t,d.p[1]+nv*t])) t+=0.25; const e=[d.p[0]+nu*t,d.p[1]+nv*t];
      out.push(`<line x1="${X(d.p[1]).toFixed(1)}" y1="${Y(d.p[0]).toFixed(1)}" x2="${X(e[1]).toFixed(1)}" y2="${Y(e[0]).toFixed(1)}" stroke="${C.ink}" stroke-width="${Math.max(1.2,1.1*k).toFixed(1)}" stroke-opacity="0.18"/><line x1="${X(d.p[1]).toFixed(1)}" y1="${Y(d.p[0]).toFixed(1)}" x2="${X(e[1]).toFixed(1)}" y2="${Y(e[0]).toFixed(1)}" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="4 3"/>`);
      const mx=X((d.p[1]+e[1])/2), my=Y((d.p[0]+e[0])/2), lt='exit path', lw=lt.length*fs*0.75*0.72, lh=fs*0.75*1.2, horiz=!alongV, off=lh;
      for(const [px,py] of horiz?[[mx,my-off],[mx,my+off]]:[[mx+lw/2+6,my],[mx-lw/2-6,my]]) if(clear(px,py,lw,lh)){ placed.push({x:px,y:py,w:lw,h:lh}); top.push(`<text x="${px.toFixed(1)}" y="${(py+fs*0.26).toFixed(1)}" font-size="${fs*0.75}" fill="${C.dim}" text-anchor="middle">${lt}</text>`); break; } } }
  const slide=(x,y,w,h,horiz,lo,hi)=>{ for(let i=0;i<=24;i++){ const d=(i%2?1:-1)*Math.ceil(i/2)*w*0.25, px=horiz?x+d:x, py=horiz?y:y+d; if(horiz?(px-w/2<lo||px+w/2>hi):(py-h/2<lo||py+h/2>hi)) continue; if(clear(px,py,w,h)){ placed.push({x:px,y:py,w,h}); return [px,py]; } } return null; };
  let STREETY=STREET.y; { const sf=fs*1.05, w=STREET.t.length*sf*0.6, h=sf; let at=null; for(const dy of [0,sf*0.6,-sf*0.6]){ at=slide(STREET.x,STREET.y+dy,w,h,true,STREET.x0+4,STREET.x1-4); if(at) break; } if(!at) for(const dy of [0,sf*0.6,-sf*0.6]){ at=slide(STREET.x,STREET.y+dy,w,h,true,4,W-4); if(at) break; }     at=at||[STREET.x,STREET.y]; STREETY=at[1]+sf*0.6; top.push(`<text x="${at[0].toFixed(1)}" y="${(at[1]+sf*0.36).toFixed(1)}" font-size="${sf}" font-weight="600" fill="${C.bandText}" text-anchor="middle" letter-spacing="0.04em">${esc(STREET.t)}</text>`); }
  if(S.frontGarden&&k>=4){ const R=S.frontGarden.ring, gu=(Math.min(...R.map(p=>p[0]))+Math.max(...R.map(p=>p[0])))/2, g0=Math.min(...R.map(p=>p[1])), g1=Math.max(...R.map(p=>p[1])), dep=(Math.max(...R.map(p=>p[0]))-Math.min(...R.map(p=>p[0])))*k, t='Public front garden', w=t.length*fs*0.8*0.72, h=fs*0.8*1.2;    
    if(dep>h*1.3){ const at=slide(X((g0+g1)/2-(g1-g0)*0.25),Y(gu),w,h,true,X(g0)+4,X(g1)-4); if(at) top.push(`<text x="${at[0].toFixed(1)}" y="${(at[1]+fs*0.28).toFixed(1)}" font-size="${fs*0.8}" fill="${C.mute}" text-anchor="middle">${t}</text>`); } }
  if(!S.simplified&&k>=7) for(const [n,m,at] of sb) if(m>=2.5&&(n==='side'?m<15:true)&&((n==='front'||n==='rear')?m*k>fs*1.4:m*k>fs*4.2)){ const t=`${n} ${n1(m)} m`, w=t.length*fs*0.78*0.52, h=fs*0.78, horiz=n!=='side';
    const p=slide(X(at[1]),Y(at[0]),w,h,horiz,horiz?X(FV0):Y(FU1),horiz?X(FV1):Y(FU0)); if(p) top.push(`<text x="${p[0].toFixed(1)}" y="${(p[1]+fs*0.3).toFixed(1)}" font-size="${fs*0.78}" fill="${C.dim}" text-anchor="middle" data-yl="${horiz?'h':'v'}" data-lo="${(horiz?X(FV0):Y(FU1)).toFixed(1)}" data-hi="${(horiz?X(FV1):Y(FU0)).toFixed(1)}">${t}</text>`); }    
   
  const dimH=(v0,v1,y,label)=>`<line x1="${X(v0).toFixed(1)}" y1="${y.toFixed(1)}" x2="${X(v1).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${C.dim}" stroke-width="0.8"/>${[v0,v1].map(v=>`<line x1="${X(v).toFixed(1)}" y1="${(y-fs*0.4).toFixed(1)}" x2="${X(v).toFixed(1)}" y2="${(y+fs*0.4).toFixed(1)}" stroke="${C.dim}" stroke-width="0.8"/>`).join('')}<text x="${X((v0+v1)/2).toFixed(1)}" y="${(y-fs*0.35).toFixed(1)}" font-size="${fs*0.9}" fill="${C.dim}" text-anchor="middle">${esc(label)}</text>`;
  const dimV=(u0,u1,x,label)=>`<line x1="${x.toFixed(1)}" y1="${Y(u0).toFixed(1)}" x2="${x.toFixed(1)}" y2="${Y(u1).toFixed(1)}" stroke="${C.dim}" stroke-width="0.8"/>${[u0,u1].map(u=>`<line x1="${(x-fs*0.4).toFixed(1)}" y1="${Y(u).toFixed(1)}" x2="${(x+fs*0.4).toFixed(1)}" y2="${Y(u).toFixed(1)}" stroke="${C.dim}" stroke-width="0.8"/>`).join('')}<text transform="translate(${(x-fs*0.45).toFixed(1)},${Y((u0+u1)/2).toFixed(1)}) rotate(-90)" font-size="${fs*0.9}" fill="${C.dim}" text-anchor="middle">${esc(label)}</text>`;
  const yb=Math.max(yS1+fs*1.6,STREETY+fs*1.3,...tags.filter(q=>q.y>Y(FU0)).map(q=>q.y+q.r+fs*1.1));         out.push(dimH(FV0,FV1,yb,'Building '+n1(FV1-FV0)+' m'), dimH(V0,V1,yb+fs*1.9,'Frontage '+n1(V1-V0)+' m'));
  const xl=Math.min(X(V0)-fs*1.6,...tags.filter(q=>q.x<X(FV0)).map(q=>q.x-q.r-fs*1.1));     out.push(dimV(FU0,FU1,xl,'Building '+n1(FU1-FU0)+' m'), dimV(U0,U1,xl-fs*1.9,'Lot depth '+n1(U1-U0)+' m'));
   
  const yN=yb+fs*4.2, nx=mL+fs*0.6; const ang=S.north?Math.atan2(-S.north[0],S.north[1]):-Math.PI/2;
  const ax=Math.cos(ang), ay=Math.sin(ang), L=fs*1.5; out.push(`<g transform="translate(${nx.toFixed(1)},${(yN+fs*0.6).toFixed(1)})"><path d="M${(ax*L).toFixed(1)},${(ay*L).toFixed(1)}L${(-ay*L*0.35).toFixed(1)},${(ax*L*0.35).toFixed(1)}L${(ay*L*0.35).toFixed(1)},${(-ax*L*0.35).toFixed(1)}Z" fill="${C.ink}"/><text x="${(ax*L*1.55).toFixed(1)}" y="${(ay*L*1.55+fs*0.35).toFixed(1)}" font-size="${fs*0.9}" font-weight="600" fill="${C.ink}" text-anchor="middle">N</text></g>`);
  const sbm=[10,20,25,50,100,200,250,500,1000].find(m=>m*k>Math.max(W*0.12,fs*4))||1000, sx=nx+fs*3.5; out.push(`<rect x="${sx.toFixed(1)}" y="${(yN+fs*0.2).toFixed(1)}" width="${(sbm*k/2).toFixed(1)}" height="${(fs*0.35).toFixed(1)}" fill="${C.ink}"/><rect x="${(sx+sbm*k/2).toFixed(1)}" y="${(yN+fs*0.2).toFixed(1)}" width="${(sbm*k/2).toFixed(1)}" height="${(fs*0.35).toFixed(1)}" fill="#FFFFFF" stroke="${C.ink}" stroke-width="0.8"/><text x="${sx.toFixed(1)}" y="${(yN+fs*1.6).toFixed(1)}" font-size="${fs*0.8}" fill="${C.dim}">0</text><text x="${(sx+sbm*k).toFixed(1)}" y="${(yN+fs*1.6).toFixed(1)}" font-size="${fs*0.8}" fill="${C.dim}" text-anchor="end">${sbm} m</text>`);
  const H=Math.max(yN+fs*2.6,yN+fs*0.6+ay*L*1.55+fs*0.75);    
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" width="100%" role="img" aria-label="${esc(o.label||'Site plan')}" font-family="IBM Plex Sans, system-ui, sans-serif" style="display:block">${out.join('')}${top.join('')}</svg>`;
   
  const cnt={}; (S.doors||[]).forEach(d=>{ const t=doorOf(d.kind); cnt[t[0]]=cnt[t[0]]||[t[1],0]; cnt[t[0]][1]++; });
  const eqc={}; if(S.plantCounts){ const pc=S.plantCounts; if(pc.generator) eqc.G=['Generator',pc.generator]; if(pc.transformerPad) eqc.T=['Transformer pad',pc.transformerPad]; if(pc.chiller) eqc.C=['Chiller',pc.chiller]; } (S.plant||[]).filter(q=>!q.roof).forEach(q=>{ const t=EQ[q.kind]||[String(q.kind||'?').charAt(0).toUpperCase(),q.kind]; eqc[t[0]]=eqc[t[0]]||[t[1],0]; eqc[t[0]][1]++; });
  const sw=(fill,stroke,dash)=>`<span style="display:inline-block;width:${fs*1.1}px;height:${fs*0.8}px;background:${fill};${stroke?`border:1px ${dash?'dashed':'solid'} ${stroke};`:''}vertical-align:-1px;margin-right:5px"></span>`;
  const tag=(t,main)=>`<span style="display:inline-flex;align-items:center;justify-content:center;min-width:${fs*1.25}px;height:${fs*1.25}px;border-radius:50%;border:1px solid ${main?C.accent:C.ink};background:${main?C.accent:'#fff'};color:${main?'#fff':C.ink};font-size:${fs*0.68}px;font-weight:600;margin-right:4px;padding:0 2px">${t}</span>`;
  const items=[sw(C.bldg)+'Building, storey 1',(S.yard&&S.yard.area)?sw(C.yard,C.yardLine)+'Plant yard · '+(BD.yardTxt?BD.yardTxt(S.yard):''):'',Object.keys(eqc).length?sw('#fff',C.eqLine)+(S.simplified?'Equipment in the yard (positions not drawn): ':'Equipment: ')+Object.entries(eqc).map(([t,v])=>`${t} ${v[1]} ${v[0].toLowerCase()}${v[1]>1?'s':''}`).join(', '):'',S.court?sw(C.court,C.courtLine,true)+'Truck court':'',route?`<span style="display:inline-block;width:${fs*1.6}px;border-top:2px dashed ${C.route};vertical-align:3px;margin-right:5px"></span>Truck route${S.driveLabel?': '+esc(S.driveLabel.toLowerCase()):''}`:'',S.frontGarden?sw(C.fg,C.fgLine,true)+`Public front garden${S.frontGarden.area?' · '+n0(S.frontGarden.area)+' m²':''}`:'',S.farm&&S.farm.m2?sw(C.farm)+`Suggested urban farm · about ${n0(S.farm.m2)} m²`:'',NBR.length?sw('#E4E6EB')+'Neighbouring buildings':''].filter(Boolean);    
  const doorsRow=S.simplified?'Doors: not in the public Edmonton data.':`Doors (${(S.doors||[]).length}): `+Object.entries(cnt).map(([t,v])=>`${tag(t,t==='P')}${v[1]} ${v[0].toLowerCase()}${v[1]>1&&!/door$/.test(v[0])?'s':v[1]>1?'s':''}`).join(' &nbsp; ');
  const key=`<div class="sp2-key" style="display:flex;flex-wrap:wrap;gap:6px 18px;font-size:${fs}px;color:${C.ink};margin:10px 0 4px;align-items:center">${items.map(t=>`<span>${t}</span>`).join('')}</div><div class="sp2-key" style="font-size:${fs}px;color:${C.ink};display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center">${doorsRow}</div>`;
  const src=`<p class="sp2-src" style="font-size:${fs*0.85}px;color:${C.mute};margin:8px 0 0">${esc([o.noCredit?null:S.credit,S.note].filter(Boolean).join(' '))}${S.simplified?'':` Setbacks measured from the drawing: front ${n1(FU0-U0)} m, rear ${n1(U1-FU1)} m, sides ${n1(FV0-V0)} m (left) and ${n1(V1-FV1)} m (right).`}</p>`;
  if(o.art&&o.keyOut){ const zk=Array.isArray(S.zones1)&&BD.f1mass&&BD.f1mass.legend?BD.f1mass.legend([{st:1,zones:S.zones1}],S.typology):'';    
    o.keyOut.html=zk+items.filter(Boolean).slice(1).map(t=>`<span>${t}</span>`).join('')+`<span>${doorsRow}</span>`; o.keyOut.src=[o.noCredit?null:S.credit,S.note].filter(Boolean).join(' ')+(S.simplified?'':` Setbacks measured from the drawing: front ${n1(FU0-U0)} m, rear ${n1(U1-FU1)} m, sides ${n1(FV0-V0)} m (left) and ${n1(V1-FV1)} m (right).`); return `<div class="sp2">${svg}</div>`; }
  return `<div class="sp2">${svg}${key}${src}</div>`; }
function fromEdm(L,Y){ const w=L.widthM, d=L.depthM, s1=(Y.storeys||[]).find(q=>q.st===1)||{}, fp=+s1.areaM2||0, ya=+(Y.yard&&Y.yard.areaM2)||0, ta=+(Y.yard&&Y.yard.truckCourtM2)||0;
  const m=Math.min(6,w*0.04,d*0.04); let bw=Math.min(w-2*m,Math.max(Math.sqrt(fp*1.4),fp/(d*0.45))), bd=fp/bw; if(bd>d-2*m){ bd=d-2*m; bw=Math.min(w-2*m,fp/bd); }
  let bx=(w-bw)/2, by=m; let yw=bw, yd=ya/yw; if(by+bd+yd>d-m){ yd=Math.max(1,d-m-(by+bd)); yw=Math.min(w-2*m,ya/yd); } let yx=(w-yw)/2, yy=by+bd, tw=Math.sqrt(ta); let tx=Math.min(w-m-tw,yx+yw+2); if(tx<m) tx=m; const ty=yy;
  const U=y=>y-d/2, V=x=>x-w/2;    
  return {simplified:true,lot:[[U(0),V(0)],[U(0),V(w)],[U(d),V(w)],[U(d),V(0)]],footprint:[[[U(by),V(bx)],[U(by),V(bx+bw)],[U(by+bd),V(bx+bw)],[U(by+bd),V(bx)]]],
    yard:{rings:[[[U(yy),V(yx)],[U(yy),V(yx+yw)],[U(yy+yd),V(yx+yw)],[U(yy+yd),V(yx)]]],area:ya,pctOfLot:(()=>{ const A=+(L.outlineAreaM2||L.areaM2)||0; return A>0&&ya>0?Math.round(ya/A*1000)/10:null; })()}    ,court:ta?[U(ty),U(ty+tw),V(tx),V(tx+tw)]:null,plant:[],plantCounts:Y.plant||null,doors:[],lanes:[],north:null,
    credit:'Simplified lot shape at its size (the lot outline is not published here); building, plant yard and truck court drawn as blocks at their own areas, placed schematically.'}; }
BD.f1siteplan2={render:render2,fromEdm};
})();
