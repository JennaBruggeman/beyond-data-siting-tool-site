 
(function(){
const BD=window.BD=window.BD||{};
const INK='#1E2A47', INK2='#4A5672', LINE='#C9CED8', HALL='#C9D2E2', RACK='#3D5185', RACKIN='#2C3A63', SRV='#6B7389', LED='#9BE0A0', KEY='#CC746C';
const KW=[7.1,8], RATE=740, RK={w:0.6,d:1.2,h:2.0};
const nf=n=>Math.round(n).toLocaleString('en-CA'), r1=n=>(Math.round(n*10)/10).toFixed(1), rnd=n=>n>=200?Math.round(n/10)*10:n>=50?Math.round(n/5)*5:Math.round(n);

 
async function figures(x){ const lb=BD.f1best&&BD.f1best.forLot?await BD.f1best.forLot(x):null; if(!lb||lb.source==='rough'||!lb.plan) return null;
  let H=null, MW=+lb.MW||null, from='zones', S=[];
  try{ if(x.city==='edm'){ const L=BD.f1edm&&BD.f1edm.layout?await BD.f1edm.layout(lb.plan):null; if(L){ MW=MW||+L.MW; H=0;     for(const s of L.storeys||[]){ let a=0; for(const z of s.zones||[]) if(z.zone==='hall') a+=+z.areaM2||0; if(a) S.push({st:s.st,area:a,rects:null}); H+=a; } } }
    else { const P=BD.f1best.planData?await BD.f1best.planData(lb,x):null; if(P){ MW=MW||+P.MW; H=0;     for(const s of P.storeys||[]){ const R=[]; for(const z of s.zones||[]) if(z.zone==='hall') for(const r of z.rects||[]) R.push(r); const a=R.reduce((t,r)=>t+(r[1]-r[0])*(r[3]-r[2]),0); if(a) S.push({st:s.st,area:a,rects:R}); H+=a; } } } }catch(e){ H=null; }
  if(!MW) return null; if(!H){ H=MW*RATE; from='rate'; S=[]; }
  if(BD.f1twin&&BD.f1twin.hdOnly(Object.assign({plan:lb.plan},lb))){ const racks=Math.ceil(MW*1000/30), cduUnits=Math.ceil(MW/1.516)+1, cduM2=cduUnits*(0.91+1.1)*1.57, IT=Math.max(0,H-cduM2);    
    const T={id:lb.plan,MW,racks,rackKW:30,cduUnits,cduM2,hallM2:H,hallITM2:IT,hallM2Base:H,freedM2:0,freedPublicM2:0,freedStorageM2:0,publicCoreUpM2:0,perStorey:[],typology:lb.typology,hdOnly:true};
    return {H,IT,MW,per:[IT/racks,IT/racks],racks:[racks,racks],from:'hd',S,city:x.city,twin:T,hdOnly:true,base:H}; }
  if(BD.f1twin&&BD.f1twin.on()){ const T=await BD.f1twin.get(lb.plan,x.city);    
    if(T){ const S2=(T.perStorey||[]).filter(q=>q.hallM2>0).map(q=>({st:q.st,area:+q.hallM2,rects:x.city==='edm'?null:((q.rects&&q.rects.hall)||null)}));
      const IT=T.hallITM2!=null?+T.hallITM2:+T.hallM2, HL=T.hallITM2!=null?+T.hallM2:+T.hallM2+(+T.cduM2||0);    
      let north=null; try{ if(x.city==='van'&&BD.f1place&&x.sel){ const site=await BD.f1place.siteHere(x), pl=await BD.f1place.placeOf(x.sel.id,lb.plan,'van').catch(()=>null); if(site&&Array.isArray(site.north)){ const n=site.north, m=pl&&pl.place&&pl.place.m||[1,0,0,1], det=(m[0]*m[3]-m[1]*m[2])||1; north=[(m[3]*n[0]-m[1]*n[1])/det,(-m[2]*n[0]+m[0]*n[1])/det]; } } }catch(e){}    
      return {H:HL,IT,MW:+MW||+T.MW,twinMW:+T.MW,    per:[IT/T.racks,IT/T.racks],racks:[T.racks,T.racks],from:'twin',S:S2,city:x.city,twin:T,base:+T.hallM2Base||H,north}; }
    var noTwin=true; }
  const per=[H/MW*KW[0]/1000, H/MW*KW[1]/1000], racks=[MW*1000/KW[1], MW*1000/KW[0]];    
  return {H,MW,per,racks,from,S,city:x.city,noTwin:!!noTwin,id:lb.plan}; }
 
const ownRate=F=>{ const q=F&&F.MW?F.H/F.MW:RATE; return Math.abs(q-RATE)<=RATE*0.02?null:{q:Math.round(q),why:/^V339|^board/i.test(F.id||'')?'the earlier planning ratio; the library layouts use '+RATE:'this layout’s own ratio; the tool’s rate is '+RATE}; };

 
const plainRect=(R,area)=>{ const W=Math.max(...R.map(r=>r[1])), D=Math.max(...R.map(r=>r[3])); if(!(W>0&&D>0&&area>0)) return R; const w=Math.sqrt(area*W/D), d=area/w; return [[0,w,0,d]]; };
 
function hallShape(F){ const s=F.S.slice().sort((a,b)=>b.area-a.area)[0];
  if(!s||!s.rects){ const a=s?s.area:F.H, w=Math.sqrt(a*1.6), d=a/w; return {st:s&&s.st,rects:[[0,w,0,d]],area:a,approx:true,n:F.S.length||1}; }
  let R=s.rects.map(r=>[r[2],r[3],r[0],r[1]]); const x0=Math.min(...R.map(r=>r[0])), y0=Math.min(...R.map(r=>r[2])); R=R.map(r=>[r[0]-x0,r[1]-x0,r[2]-y0,r[3]-y0]);
  const W=Math.max(...R.map(r=>r[1])), D=Math.max(...R.map(r=>r[3])); if(D>W*1.15) R=R.map(r=>[r[2],r[3],W-r[1],W-r[0]]);
  return {st:s.st,rects:plainRect(R,s.area),area:s.area,approx:false,n:F.S.length}; }

 
function spread(sh,want){ const R=sh.rects, inR=(x,y)=>R.some(r=>x>=r[0]-1e-6&&x<=r[1]+1e-6&&y>=r[2]-1e-6&&y<=r[3]+1e-6), inBox=(x,y,w,h)=>inR(x,y)&&inR(x+w,y)&&inR(x,y+h)&&inR(x+w,y+h)&&inR(x+w/2,y+h/2);
  const W=Math.max(...R.map(r=>r[1])), D=Math.max(...R.map(r=>r[3])), BW=5*RK.w, BDP=2*RK.d+1.2;
  const place=c=>{ const out=[], nx=Math.floor(W/c), ny=Math.floor(D/c), ox=(W-nx*c)/2, oy=(D-ny*c)/2; for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const x=ox+i*c+(c-BW)/2, y=oy+j*c+(c-BDP)/2; if(inBox(x,y,BW,BDP)) out.push([x,y]); } return out; };
  let lo=Math.max(BW,BDP)+0.6, hi=Math.max(W,D), best=place(lo);
  for(let k=0;k<40;k++){ const c=(lo+hi)/2, b=place(c); if(Math.abs(b.length*10-want)<Math.abs(best.length*10-want)) best=b; if(b.length*10>want) lo=c; else hi=c; }
  const racks=[]; for(const [x,y] of best){ for(let i=0;i<5;i++){ racks.push([x+i*RK.w,y]); racks.push([x+i*RK.w,y+RK.d+1.2]); } }
  return racks; }

function hallSvg(sh,racks){ const W=Math.max(...sh.rects.map(r=>r[1])), D=Math.max(...sh.rects.map(r=>r[3])), pxm=Math.min(16,420/W), pad=6, w=W*pxm+2*pad, X=v=>(pad+v*pxm).toFixed(1), out=[];
  for(const r of sh.rects) out.push(`<rect x="${X(r[0])}" y="${X(r[2])}" width="${((r[1]-r[0])*pxm+0.6).toFixed(1)}" height="${((r[3]-r[2])*pxm+0.6).toFixed(1)}" fill="${HALL}"/>`);    
  for(const [x,y] of racks) out.push(`<rect x="${X(x)}" y="${X(y)}" width="${(RK.w*pxm-0.5).toFixed(1)}" height="${(RK.d*pxm).toFixed(1)}" fill="${RACK}"/>`);
  const opts=[5,10,20,25,50], m=opts.filter(v=>v*pxm<=w*0.4).pop()||5, bw=m*pxm, by=D*pxm+2*pad+8;
  out.push(`<rect x="${pad}" y="${by}" width="${(bw/2).toFixed(1)}" height="5" fill="${INK}"/><rect x="${(pad+bw/2).toFixed(1)}" y="${by}" width="${(bw/2).toFixed(1)}" height="5" fill="#fff" stroke="${INK}" stroke-width="1"/><text x="${pad}" y="${by+20}" font-size="13" fill="${INK2}">0</text><text x="${(pad+bw).toFixed(1)}" y="${by+20}" font-size="13" fill="${INK2}" text-anchor="end">${m} m</text>`);
  return `<svg class="rk-p" viewBox="0 0 ${w.toFixed(0)} ${(by+26).toFixed(0)}" role="img" aria-label="The data hall to scale with ${racks.length} racks spread over it" font-family="IBM Plex Sans, system-ui, sans-serif">${out.join('')}</svg>`; }

function rackSvg(){ const s=120, W=RK.w*s, H=RK.h*s, x=10, y=8, n=21, uh=(H-14)/n, out=[`<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${RACK}"/><rect x="${x+5}" y="${y+7}" width="${W-10}" height="${H-14}" fill="${RACKIN}"/>`];
  for(let i=0;i<n;i++){ const yy=y+7+i*uh; out.push(`<rect x="${x+9}" y="${(yy+1.5).toFixed(1)}" width="${W-18}" height="${(uh-3).toFixed(1)}" fill="${SRV}"/><rect x="${x+13}" y="${(yy+uh/2-2).toFixed(1)}" width="6" height="4" fill="${LED}"/>`); }
  return `<svg class="rk-p rk-rack" viewBox="0 0 ${W+20} ${H+16}" role="img" aria-label="One server rack, front: servers stacked" font-family="IBM Plex Sans, system-ui, sans-serif">${out.join('')}</svg>`; }

const CSS=`.rk-tp{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0 28px;align-items:start} .rk-g{display:grid;grid-template-columns:minmax(0,2.4fr) 64px minmax(0,0.75fr) 64px minmax(0,1fr);gap:8px;align-items:center;width:100%}
.rk-c{min-width:0;text-align:center}.rk-c .rk-p{display:block;width:100%;height:auto;margin:0 auto}.rk-c .rk-rack{max-width:150px}
.rk-cap{font-size:18px;font-weight:600;color:${INK};margin:12px 0 0;line-height:1.3}
.rk-op{font-size:56px;font-weight:700;color:${INK};text-align:center;line-height:1;user-select:none}
.rk-mw{border:1px solid ${LINE};padding:28px 10px;text-align:center}.rk-mw b{display:block;font-size:52px;font-weight:600;color:${KEY};line-height:1}.rk-mw span{display:block;margin-top:8px;font-size:15px;color:${INK2}}
.rk-how{margin-top:18px;font-size:13px;color:${INK}}.rk-how summary{cursor:pointer;color:${INK2}}.rk-how p{margin:6px 0;max-width:72ch}.rk-how b{font-weight:600}
.rk-cq{container-type:inline-size;width:100%} .f1v-draw>div:has(.rk-cq){width:100%;align-self:stretch} @container (max-width:700px){.rk-cq .rk-c .rk-w{display:none}.rk-cq .rk-c .rk-n{display:block;max-width:420px}.rk-g{display:block}.rk-op{font-size:44px;margin:12px 0}.rk-c .rk-rack{max-width:110px}}   /* 333c */
.rk-c .rk-n{display:none}@media (max-width:700px){.rk-c .rk-w{display:none}.rk-c .rk-n{display:block;max-width:360px}.rk-g{display:block}.rk-op{font-size:44px;margin:12px 0}.rk-c .rk-rack{max-width:110px}}`;
function css(){ if(document.getElementById('rk-css')) return; const s=document.createElement('style'); s.id='rk-css'; s.textContent=CSS; document.head.appendChild(s); }

 
function storeyShapes(F){ const L=F.S.length?F.S:[{st:null,area:F.H,rects:null}];
  return L.map(s=>{ if(!s.rects){ const w=Math.sqrt(s.area*1.6), d=s.area/w; return {st:s.st,rects:[[0,w,0,d]],area:s.area,approx:true}; }
    let R=s.rects.map(r=>[r[2],r[3],r[0],r[1]]); const x0=Math.min(...R.map(r=>r[0])), y0=Math.min(...R.map(r=>r[2])); R=R.map(r=>[r[0]-x0,r[1]-x0,r[2]-y0,r[3]-y0]);
    const W=Math.max(...R.map(r=>r[1])), D=Math.max(...R.map(r=>r[3])); if(D>W*1.15) R=R.map(r=>[r[2],r[3],W-r[1],W-r[0]]); return {st:s.st,rects:plainRect(R,s.area),area:s.area,approx:false}; }); }
function hallsSvg(list,narrow){ const gap=narrow?0:9, ws=list.map(o=>Math.max(...o.sh.rects.map(r=>r[1]))), ds=list.map(o=>Math.max(...o.sh.rects.map(r=>r[3]))), avail=narrow?340:(list.length>1?520:420);
  const pxm=Math.min(16,narrow?avail/Math.max(...ws):(avail-gap*16*(list.length-1))/ws.reduce((a,b)=>a+b,0)), pad=6, out=[]; let ox=pad, oy=pad, maxH=0, W=0;
  list.forEach((o,k)=>{ const w=ws[k]*pxm, h=ds[k]*pxm, X=v=>(ox+v*pxm).toFixed(1), Y=v=>(oy+v*pxm).toFixed(1);
    for(const r of o.sh.rects) out.push(`<rect x="${X(r[0])}" y="${Y(r[2])}" width="${((r[1]-r[0])*pxm+0.6).toFixed(1)}" height="${((r[3]-r[2])*pxm+0.6).toFixed(1)}" fill="${HALL}"/>`);
    for(const [x,y] of o.racks) out.push(`<rect x="${X(x)}" y="${Y(y)}" width="${(RK.w*pxm-0.5).toFixed(1)}" height="${(RK.d*pxm).toFixed(1)}" fill="${RACK}"/>`);
    if(list.length>1) out.push(`<text x="${ox.toFixed(1)}" y="${(oy+h+20).toFixed(1)}" font-size="14" font-weight="600" fill="${INK}">${o.label}</text>`);
    if(narrow){ oy+=h+(list.length>1?34:12); W=Math.max(W,w); if(k<list.length-1){ out.push(`<text x="${(pad+170).toFixed(1)}" y="${(oy+18).toFixed(1)}" font-size="34" font-weight="700" fill="${INK}" text-anchor="middle">+</text>`); oy+=34; } }
    else { maxH=Math.max(maxH,h); ox+=w; if(k<list.length-1){ out.push(`<text x="${(ox+gap*8).toFixed(1)}" y="${(pad+Math.min(...ds)*pxm/2+12).toFixed(1)}" font-size="40" font-weight="700" fill="${INK}" text-anchor="middle">+</text>`); ox+=gap*16; } W=ox; } });
  const by=narrow?oy+4:pad+maxH+(list.length>1?34:8), opts=[5,10,20,25,50], m=opts.filter(v=>v*pxm<=Math.max(60,W*0.3)).pop()||5, bw=m*pxm;
  out.push(`<rect x="${pad}" y="${by}" width="${(bw/2).toFixed(1)}" height="5" fill="${INK}"/><rect x="${(pad+bw/2).toFixed(1)}" y="${by}" width="${(bw/2).toFixed(1)}" height="5" fill="#fff" stroke="${INK}" stroke-width="1"/><text x="${pad}" y="${by+20}" font-size="13" fill="${INK2}">0</text><text x="${(pad+bw).toFixed(1)}" y="${by+20}" font-size="13" fill="${INK2}" text-anchor="end">${m} m</text>`);
  const n=list.reduce((t,o)=>t+o.racks.length,0);
  return `<svg class="rk-p ${narrow?'rk-n':'rk-w'}" viewBox="0 0 ${(W+2*pad+(list.length>1?110:0)).toFixed(0)} ${(by+26).toFixed(0)}" role="img" aria-label="The data hall to scale with ${n} racks spread over it${list.length>1?', '+list.length+' storeys':''}" font-family="IBM Plex Sans, system-ui, sans-serif">${out.join('')}</svg>`; }
 
function rackLiquidSvg(){ const s=120, W=RK.w*s, H=RK.h*s, x=10, y=8, n=21, uh=(H-14)/n, out=[`<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${RACK}"/><rect x="${x+5}" y="${y+7}" width="${W-10}" height="${H-14}" fill="${RACKIN}"/>`];
  for(let i=0;i<n;i++){ const yy=y+7+i*uh; out.push(`<rect x="${x+9}" y="${(yy+1.5).toFixed(1)}" width="${W-30}" height="${(uh-3).toFixed(1)}" fill="${SRV}"/><rect x="${x+13}" y="${(yy+uh/2-2).toFixed(1)}" width="6" height="4" fill="${LED}"/>`,`<line x1="${x+W-21}" y1="${(yy+uh/2).toFixed(1)}" x2="${x+W-9}" y2="${(yy+uh/2).toFixed(1)}" stroke="#2F7FD1" stroke-width="1.5"/>`); }
  out.push(`<rect x="${x+W-11}" y="${y+4}" width="4" height="${H-8}" fill="#2F7FD1"/><rect x="${x+W-6}" y="${y+4}" width="4" height="${H-8}" fill="#D64534"/>`,
    `<rect x="${x+W+16}" y="${y+H-70}" width="44" height="70" fill="#B9C5DA"/><text x="${x+W+38}" y="${y+H-30}" font-size="11" fill="${INK}" text-anchor="middle">CDU</text>`,
    `<path d="M${x+W-2},${y+H-60} H${x+W+16}" stroke="#2F7FD1" stroke-width="3"/><path d="M${x+W-2},${y+H-50} H${x+W+16}" stroke="#D64534" stroke-width="3"/>`);
  return `<svg class="rk-p rk-rack" viewBox="0 0 ${W+80} ${H+16}" role="img" aria-label="One liquid-cooled server rack: coolant lines to each server and a coolant distribution unit beside it" font-family="IBM Plex Sans, system-ui, sans-serif">${out.join('')}</svg>`; }

 
function outerEdges(L){ const E=[], ov=(a0,a1,b0,b1)=>[Math.max(a0,b0),Math.min(a1,b1)], cut=(segs,c0,c1)=>segs.flatMap(([a,b])=>c1<=a||c0>=b?[[a,b]]:[[a,Math.min(b,c0)],[Math.max(a,c1),b]].filter(([x,y])=>y-x>0.05));
  L.forEach((r,i)=>{ const sides=[['u',r[0],r[2],r[3],-1],['u',r[1],r[2],r[3],1],['v',r[2],r[0],r[1],-1],['v',r[3],r[0],r[1],1]];
    for(const [ax,at,s0,s1,dir] of sides){ let segs=[[s0,s1]]; L.forEach((q,j)=>{ if(j===i) return; const qa=ax==='u'?(dir<0?q[1]:q[0]):(dir<0?q[3]:q[2]); if(Math.abs(qa-at)>0.05) return; const [c0,c1]=ax==='u'?[q[2],q[3]]:[q[0],q[1]]; segs=cut(segs,c0,c1); }); for(const [a,b] of segs) E.push(ax==='u'?[at,at,a,b]:[a,b,at,at]); } }); return E; }
function twinPlan(T,NO){     { const SS=T&&T.secondStair&&Array.isArray(T.secondStair.rect)?T.secondStair:null; if(SS) T=Object.assign({},T,{perStorey:(T.perStorey||[]).map(q=>q&&q.rects&&!((q.rects.secondStair||[]).length)&&q.st<=(+SS.topStorey||99)?Object.assign({},q,{rects:Object.assign({},q.rects,{secondStair:[SS.rect]})}):q)}); }    
   const st=(T.perStorey||[]).filter(q=>q.rects&&((q.rects.hall||[]).length||(q.rects.freedStorage||[]).length||(q.rects.freedPublic||[]).length)); if(!st.length) return '';
  const typ=T.typology, M=BD.f1mass, pubC=(BD.TOK&&BD.TOK.pubOf?BD.TOK.pubOf(typ).program:'#F28C38'), coreC=M&&M.colour?M.colour('core-public',typ):'#8C93A0', STOR='#E3E6EB', R=q=>[].concat(q.rects.hall||[],q.rects.cdu||[],q.rects.freedPublic||[],q.rects.freedStorage||[],q.rects.publicCoreUp||[],q.rects.secondStair||[]);
  return '<div class="rk-tp">'+st.map(q=>{ const A=R(q); const u0=Math.min(...A.map(r=>r[0])),u1=Math.max(...A.map(r=>r[1])),v0=Math.min(...A.map(r=>r[2])),v1=Math.max(...A.map(r=>r[3])), k=Math.min(760/(v1-v0),520/(u1-u0)), W=(v1-v0)*k, H=(u1-u0)*k, SB=10*k;    
    const rr=(L,fill)=>(L||[]).map(r=>`<rect x="${((r[2]-v0)*k).toFixed(1)}" y="${((u1-r[1])*k).toFixed(1)}" width="${((r[3]-r[2])*k).toFixed(1)}" height="${((r[1]-r[0])*k).toFixed(1)}" fill="${fill}" stroke="${fill}" stroke-width="0.6"/>`).join('');
    const sep=T.sepMovesToHallEdge&&(q.rects.freedPublic||[]).length?outerEdges(q.rects.freedPublic).map(e=>`<line x1="${((e[2]-v0)*k).toFixed(1)}" y1="${((u1-e[0])*k).toFixed(1)}" x2="${((e[3]-v0)*k).toFixed(1)}" y2="${((u1-e[1])*k).toFixed(1)}" stroke="#C0262D" stroke-width="2"/>`).join(''):'';
    const has=key=>(q.rects[key]||[]).length>0, sw=c=>`<span style="display:inline-block;width:10px;height:10px;background:${c};vertical-align:middle"></span>`;
    return `<figure style="margin:14px 0 0"><svg viewBox="-2 -2 ${(W+4).toFixed(0)} ${(H+34).toFixed(0)}" width="100%" style="max-width:${(W+4).toFixed(0)}px;display:block" role="img" aria-label="Storey ${q.st} of the twin: the kept hall, the freed floor and the public stair and lift">${rr(q.rects.freedStorage,STOR)}${rr(q.rects.freedPublic,pubC)}${rr(q.rects.hall,HALL)}${rr(q.rects.cdu,'#B9C5DA')}${rr(q.rects.publicCoreUp,coreC)}${rr(q.rects.secondStair,coreC)}${(q.rects.secondStair||[]).map(r=>`<text x="${(((r[2]+r[3])/2-v0)*k).toFixed(1)}" y="${((u1-(r[0]+r[1])/2)*k+4).toFixed(1)}" font-size="11" font-weight="600" fill="#FFFFFF" text-anchor="middle">2</text>`).join('')}${sep}<rect x="0" y="${(H+10).toFixed(1)}" width="${(SB/2).toFixed(1)}" height="4" fill="#1E2A47"/><rect x="${(SB/2).toFixed(1)}" y="${(H+10).toFixed(1)}" width="${(SB/2).toFixed(1)}" height="4" fill="#fff" stroke="#1E2A47" stroke-width="0.7"/><text x="0" y="${(H+28).toFixed(1)}" font-size="12" fill="#4A5672">0</text><text x="${SB.toFixed(1)}" y="${(H+28).toFixed(1)}" font-size="12" fill="#4A5672" text-anchor="middle">10 m</text>${(()=>{ if(!NO) return ''; const L=Math.hypot(NO[0],NO[1])||1, dx=NO[1]/L, dy=-NO[0]/L, cx=W-16, cy=H+18, r=11; return `<g aria-label="North"><line x1="${(cx-dx*r).toFixed(1)}" y1="${(cy-dy*r).toFixed(1)}" x2="${(cx+dx*r).toFixed(1)}" y2="${(cy+dy*r).toFixed(1)}" stroke="#1E2A47" stroke-width="1.4"/><path d="M${(cx+dx*r).toFixed(1)} ${(cy+dy*r).toFixed(1)} L${(cx+dx*(r-6)-dy*4).toFixed(1)} ${(cy+dy*(r-6)+dx*4).toFixed(1)} L${(cx+dx*(r-6)+dy*4).toFixed(1)} ${(cy+dy*(r-6)-dx*4).toFixed(1)} Z" fill="#1E2A47"/><text x="${(cx-18).toFixed(1)}" y="${(cy+4).toFixed(1)}" font-size="12" font-weight="600" fill="#1E2A47" text-anchor="end">N</text></g>`; })()}</svg><figcaption style="font-size:13px;color:${INK2};margin-top:6px">Storey ${q.st} of the twin, from above: ${[sw(HALL)+' kept hall',has('freedPublic')?sw(pubC)+' freed, public flex':'',has('freedStorage')?sw(STOR)+' freed, data-centre storage':'',has('publicCoreUp')?sw(coreC)+' public stair and lift, extended up':'',has('secondStair')?sw(coreC)+' “2”: second public stair, enclosed, down to an outside door':'',sep?'<span style="display:inline-block;width:12px;height:0;border-top:2px solid #C0262D;vertical-align:middle"></span> 2 h fire separation':''].filter(Boolean).join(' · ')}</figcaption></figure>`; }).join('')+'</div>'; }
async function build(x){ css(); const F=await figures(x);
  if(!F) return {draw:'<p class="f1v-empty">No layout fits this lot, so there is no data hall to fill.</p>',lead:'How many server racks the data hall holds, and the power they draw.'};
  const HD=!!F.twin, T=F.twin;    
  const sh=hallShape(F), mid=(F.racks[0]+F.racks[1])/2, want=Math.round(mid*sh.area/F.H), racks=spread(sh,want), rr=HD?nf(T&&T.racks!=null?T.racks:rnd(F.racks[0])):nf(rnd(F.racks[0]))+'–'+nf(rnd(F.racks[1]));    
  const SS=storeyShapes(F), list=SS.map(s=>{ const n=Math.round(mid*s.area/F.H), r=spread(s,n); return {sh:s,racks:r,label:'Storey '+s.st+': '+nf(s.area)+' m², about '+nf(HD?n:rnd(n))+' racks'}; });
  const op=s=>`<div class="rk-op" aria-hidden="true">${s}</div>`;
  const draw=`${HD?`<p class="f1c-note" style="margin:0 0 10px">${F.hdOnly?(BD.f1twin.on()?BD.f1twin.HD_DRAWN_LINE:BD.f1twin.HD_ONLY_LINE):BD.f1twin.LINE}</p>`:F.noTwin?'<p class="f1c-note" style="margin:0 0 10px">This layout has no 30 kW twin: the smaller hall would leave a piece too narrow to use. Shown with today’s air-cooled racks.</p>':''}<div class="rk-cq"><div class="rk-g">
    <div class="rk-c">${hallsSvg(list,false)}${hallsSvg(list,true)}<p class="rk-cap">${nf(F.H)} m² of data hall${list.length>1?' on '+list.length+' storeys':''} · about ${rr} racks</p></div>
    ${op('×')}
    <div class="rk-c">${HD?rackLiquidSvg():rackSvg()}<p class="rk-cap">${HD?'about 30 kW each, liquid-cooled':'7.1–8 kW each, on average'}</p></div>
    ${op('=')}
    <div class="rk-c"><div class="rk-mw"><b>${F.MW.toFixed(2)}</b><span>MW of server power</span></div></div>
  </div></div>`;
  const freed=HD&&F.hdOnly?`<p class="rk-note" style="font-size:13.5px;color:#1E2A47;margin:16px 0 0;max-width:72ch">The hall is ${nf(F.H)} m², including ${r1(T.cduM2)} m² for ${T.cduUnits} coolant distribution units (one spare)${F.IT>F.MW*150*1.02?`; about ${nf(F.MW*150)} m² of rack floor is needed at 150 m² a MW, and ${nf(F.IT)} m² is drawn`:''}.</p>`:HD?`<p class="rk-note" style="font-size:13.5px;color:#1E2A47;margin:16px 0 0;max-width:72ch">The hall shrinks from ${nf(F.base)} m² to ${nf(F.H)} m², including ${r1(T.cduM2)} m² for ${T.cduUnits} coolant distribution units${F.IT>F.MW*150*1.02?` (about ${nf(F.MW*150)} m² of rack floor is needed at 150 m² a MW; ${nf(F.IT)} m² is kept, in whole bays)`:''}. ${+T.publicCoreUpM2?`The public stair and lift continue up through the old hall (${nf(T.publicCoreUpM2)} m²). `:''}${(g=>{ const parts=[[+T.freedPublicM2||0,'public flex space'],[+T.freedStorageM2||0,'data-centre storage'],[g,T.secondStair?'for a second public stair':'not assigned']].filter(q=>q[0]>0.5).map(q=>`${nf(q[0])} m² ${q[1]}`); return parts.length?`${nf(T.freedM2)} m² is freed: ${parts.length>1?parts.slice(0,-1).join(', ')+' and '+parts[parts.length-1]:parts[0]}`:'No floor is freed'; })((+T.freedM2||0)-(+T.freedPublicM2||0)-(+T.freedStorageM2||0))}${T.freedPublicM2?'. Each public piece has two ways out by those stairs, and the 2 h fire separation moves to the new hall edge':' (no public stair reaches it from two sides, so it stays storage)'}.${((T.secondStair&&Array.isArray(T.secondStair.rect))||(T.newStairs&&T.newStairs.length))?' A second public stair ('+(T.secondStair&&T.secondStair.placedAs==='corner'?'at a corner, ':T.secondStair&&T.secondStair.placedAs?'on an edge, ':'')+'enclosed, straight down to an outside door) gives this floor two exits, so the freed floor can be public.':''}</p>${F.city==='edm'?'':twinPlan(T,F.north||null)}`:'';
  if(HD&&F.hdOnly){ return {draw:draw+freed+`<details class="rk-how"><summary>How it is worked out</summary>
    <p><b>Racks</b> = server power ÷ 30 kW = ${F.MW.toFixed(2)} MW × 1,000 ÷ 30 = ${nf(T.racks)}${Math.abs(F.MW*1000/30-T.racks)>0.05?', rounded up':''}. <b>Hall</b> = this layout’s data-hall zones, drawn at about 150 m² per MW for liquid-cooled racks. <b>Coolant distribution units</b> = one per 1.5 MW plus one spare, each 0.91 × 1.57 m with a 1.1 m aisle in front.</p>
    <p><b>Floor per rack, about ${r1(F.per[0])} m², all in</b>: the rack floor ÷ the racks. There is no air-cooled version of this layout to compare with.</p></details>`,
    lead:'How many server racks the data hall holds, and the power they draw.',
    hero:[{v:'about '+nf(T.racks),l:'30 kW racks in the hall'},{v:F.MW.toFixed(2)+' MW',l:'server power of this layout'}],
    keyHtml:`<p class="f1c-note">${nf(T.racks)} racks × 30 kW gives this layout’s ${F.MW.toFixed(2)} MW on ${nf(F.H)} m² of hall.</p>`,rows:[],
    src:[BD.f1twin.RACK_SRC,BD.f1twin.HALL_SRC,BD.f1twin.CDU_SRC,'Hall area and shape: this layout’s data-hall zones (a layout drawn only for 30 kW racks).']}; }
  if(HD){ return {draw:draw+freed+`<details class="rk-how"><summary>How it is worked out</summary>
    <p><b>Racks</b> = server power ÷ 30 kW = ${F.MW.toFixed(2)} MW × 1,000 ÷ 30 = ${nf(T.racks)}${Math.abs(F.MW*1000/30-T.racks)>0.05?', rounded up':''}. <b>Rack floor</b> = ${F.MW.toFixed(2)} MW × 150 m² per MW, kept in whole bays at the end nearest the data-centre stair, so it can come out over (${nf(F.IT)} m² here); the hall adds the coolant distribution units (${nf(F.H)} m² in all). Old hall = kept hall + public stair and lift + freed floor.</p>
    <p><b>Floor per rack, about ${r1(F.per[0])} m², all in</b>: the rack floor ÷ the racks. The building, its storeys, stairs, plant and fire separations stay as they are; the plant is still sized for air cooling, so it is overstated for a liquid-cooled hall.</p>
    <p><b>The drawing:</b> ${F.city==='edm'?'the kept hall drawn as a rectangle of the same area (Edmonton public data has areas, not shapes); ':''}${nf(T.racks)} racks at true size (600 × 1200 mm) spread over the kept hall. A picture of the count, not a rack layout.</p></details>`,
    lead:'How many server racks the data hall holds, and the power they draw.',
    hero:[{v:'about '+nf(T.racks),l:'30 kW racks in the kept hall'},{v:F.MW.toFixed(2)+' MW',l:'server power, the same as the air-cooled layout'}    ],
    keyHtml:`<p class="f1c-note">${nf(T.racks)} racks × 30 kW = ${(T.racks*0.03).toFixed(2)} MW, enough for the layout’s ${F.MW.toFixed(2)} MW, on ${nf(F.H)} m² of hall instead of ${nf(F.base)} m².</p>`,rows:[],
    src:[BD.f1twin.RACK_SRC,BD.f1twin.HALL_SRC,BD.f1twin.CDU_SRC,'Public flex needs two ways out: '+(F.city==='edm'?'National Building Code – 2023 Alberta Edition':'Vancouver Building By-law 2025')+', s. 3.4.2.1(1), at least two exits from a floor area; a freed piece becomes public only where it touches two extended public stairs (the one-exit exception is not used).','Freed floor: the old hall minus the kept hall and CDUs, public flex where two extended public stairs reach it and it is at least 3 m across, with the 2 h fire separation moved to the new hall edge; else data-centre storage.','Kept hall shape: this layout’s data-hall zones, cut at the end away from the data-centre stair'+(F.city==='edm'?'; Edmonton public data gives areas only':'')+'.']}; }
  const how=`<p class="rk-note" style="font-size:13.5px;color:#1E2A47;margin:16px 0 0;max-width:72ch">Racks here are today’s air-cooled racks, about 7–8 kW each.${F.noTwin?'':` For the 30 kW liquid-cooled version, choose “High-density twin” under Rack density ${F.city==='edm'?'in the typology library':'on card 3'}.`}</p><details class="rk-how"><summary>How it is worked out</summary>
    <p><b>Racks</b> = hall area ÷ floor per rack. <b>Server power</b> = racks × kW per rack.</p>
    <p><b>Floor per rack, about ${r1(F.per[0])}–${r1(F.per[1])} m², all in</b>: the rack, its share of the hot and cold aisles, room air units, cross aisles, walkways and power. It is our arithmetic from two figures: ${(o=>o?`this layout’s ${nf(F.H)} m² of data hall for ${F.MW.toFixed(2)} MW, ${nf(o.q)} m² per MW (${o.why})`:`the tool’s ${RATE} m² of data hall per MW`)(ownRate(F))} × 7.1–8 kW per rack.</p>
    <p><b>7.1–8 kW per rack, on average</b>: Uptime Institute, Global Data Center Survey 2024, p. 10. An industry survey, so a claim.</p>
    <p><b>The drawing:</b> ${sh.approx?'the hall is drawn as a rectangle of the same area'+(list.length>1?' on each storey':'')+', because the Edmonton public data has hall areas, not shapes; ':(list.length>1?'each storey with hall, side by side at one scale; ':'')}${list.reduce((t,o)=>t+o.racks.length,0)} racks drawn at true size (Vertiv VR3300, 600 × 1200 mm), in blocks of 10 back to back across a hot aisle, spread evenly so each takes its share of the floor. Room air units, aisles and power are inside that share, not drawn. A picture of the count, not a rack layout.</p>
    <p>Published rack-floor figures alone (2.3–2.8 m² a rack, rack and aisles only) leave out the cooling units and cross aisles, so they would give about twice the racks and twice the power for the same hall.</p></details>`;
  return {draw:draw+how,
    lead:'How many server racks the data hall holds, and the power they draw.',
    hero:[{v:'about '+rr,l:'racks fit in the data hall'},{v:F.MW.toFixed(2)+' MW',l:'server power of this layout'}],
    keyHtml:`<p class="f1c-note">Racks × kW per rack gives this layout’s ${F.MW.toFixed(2)} MW, because the tool sizes server power from the hall area.</p>`,rows:[],
    src:['Data-hall area and shape: this layout’s data-hall zones'+(F.from==='rate'?' (no zones in the record: the layout’s MW × '+RATE+' m² per MW)':'')+(F.city==='edm'?'; Edmonton public data gives areas only, so the hall is drawn as a rectangle of the same area':'')+'.',
      'Data-hall floor per MW, '+RATE+' m²: the median of 9 air-cooled data halls, from operator figures (the tool’s register; a claim, trust 50).'+((o=>o?' This layout works at '+nf(o.q)+' m² per MW ('+o.why+').':'')(ownRate(F))),
      'Power per rack, 7.1–8 kW on average: Uptime Institute, Global Data Center Survey 2024, p. 10 (industry survey; a claim, trust 50).',
      'Floor per rack, '+r1(F.per[0])+'–'+r1(F.per[1])+' m²: our arithmetic from the two figures above (trust 50, the lower of its inputs).',
      'Rack size: Vertiv VR3300, 600 × 1200 × 2000 mm (maker brochure 06/25).']}; }
BD.f1racks={build,figures,twinPlan};    
(function wire(n){ const C=BD.f1cards; if(!C||!C.add){ if((n||0)<100) setTimeout(()=>wire((n||0)+1),100); return; } C.add('architecture','How many racks fit',{build}); })();
})();
