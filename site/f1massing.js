 
(function(){
const BD=window.BD=window.BD||{};
const HUE={emergency_hub:['#F28C38','#FBC9A0'],shelter_laundry:['#F2C230','#F9E3A0'],community_pool:['#2EC4B6','#BCECE8'],warm_bath:['#8B5E3C','#DACBC1'],heat_cascade:['#F4A6B8','#F9D0DA'],aquaponics:['#6CC24A','#CDEBB8'],conservatory:['#ABBC33','#E4EABE'],food_hub:['#C9A26B','#E8D5BC']};
const BASE={hall:'#8C9DBD',dc:'#B9C5DA',circulation:'#E4E0D8','circ-pub':'#E4E0D8','circ-dc':'#D5DCEA','core-public':'#8E949C','core-dc':'#3D5185',loading:'#ABA59C',plant:'#6B7590',unassigned:'#E9ECF1',flex:null};    
const DCSIDE=new Set(['hall','dc','core-dc','loading','plant','circ-dc']), PUBSIDE=new Set(['public','public-program','public-support','clinic','core-public','circ-pub','flex','circulation']);
const NAME={'public-program':'public program','public-support':'public support','circ-pub':'public circulation','circ-dc':'data-centre circulation','circulation-dc':'data-centre circulation',hall:'data hall',dc:'data-centre support',public:'public program',clinic:'health room',circulation:'circulation','core-public':'public stairs and lifts','core-dc':'data-centre stairs and lifts',loading:'loading',plant:'plant','shell-dc':'data-centre support','heat-recovery':'heat-recovery room',unassigned:'data-centre support'};    
const tint=(hex,f)=>{ const n=parseInt(hex.slice(1),16); return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*f).toString(16).padStart(2,'0')).join(''); };
const TK=()=>BD.TOK||{pubProgram:'#F28C38',pubSupport:'#FDE5D0'};
const colour=(z,typ)=>{ const t=TK(), pp=t.pubOf?t.pubOf(typ):{program:t.pubProgram,support:t.pubSupport}; if(z==='public'||z==='flex'||z==='clinic'||z==='public-program') return pp.program; if(z==='public-support') return pp.support;     if(z==='shell-dc') return BASE.dc||'#E9ECF1'; return BASE[z]||'#E9ECF1'; };        
const shade=(hex,f)=>{ const n=parseInt(hex.slice(1),16); return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*f))).toString(16).padStart(2,'0')).join(''); };
const ORDER=['ghost','unassigned','circulation','circ-pub','circ-dc','loading','plant','dc','shell-dc','hall','heat-recovery','clinic','public-support','public','public-program','core-public','core-dc'];    
let UID=0;
 
function grid(st){ const us=new Set(), vs=new Set(); for(const z of st.zones) for(const r of z.rects){ us.add(+r[0].toFixed(3)); us.add(+r[1].toFixed(3)); vs.add(+r[2].toFixed(3)); vs.add(+r[3].toFixed(3)); }
  const U=[...us].sort((a,b)=>a-b), V=[...vs].sort((a,b)=>a-b), cell=[];
  for(let i=0;i<U.length-1;i++){ cell[i]=[]; const cu=(U[i]+U[i+1])/2; for(let j=0;j<V.length-1;j++){ const cv=(V[j]+V[j+1])/2; let own=null, rank=-1;
      for(const z of st.zones){ const k=ORDER.indexOf(z.zone); for(const r of z.rects) if(cu>r[0]-1e-6&&cu<r[1]+1e-6&&cv>r[2]-1e-6&&cv<r[3]+1e-6&&k>=rank){ own=z.zone; rank=k; } }
      cell[i][j]=own; } }
   
  const inRing=(x,y,R)=>{ let c=false; for(let i=0,j=R.length-1;i<R.length;j=i++){ const [xi,yi]=R[i],[xj,yj]=R[j]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) c=!c; } return c; };
  const CR=st.circulation; if(CR) for(let i=0;i<cell.length;i++) for(let j=0;j<(cell[i]||[]).length;j++){ if(cell[i][j]!=='circulation') continue; const cu=(U[i]+U[i+1])/2, cv=(V[j]+V[j+1])/2; if((CR.secure||[]).some(R=>inRing(cu,cv,R))) cell[i][j]='circ-dc'; else if((CR.public||[]).some(R=>inRing(cu,cv,R))) cell[i][j]='circ-pub'; }
   
  for(let pass=0;pass<3;pass++) for(let i=0;i<cell.length;i++) for(let j=0;j<(cell[i]||[]).length;j++){ if(cell[i][j]!=='unassigned') continue; const n={};
    for(const [a,b] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){ const z=cell[a]&&cell[a][b]; if(z&&z!=='unassigned'&&!/^core/.test(z)) n[z]=(n[z]||0)+1; } const best=Object.entries(n).sort((x,y)=>y[1]-x[1])[0]; if(best) cell[i][j]=best[0]; }
  return {U,V,cell}; }
 
const norm=storeys=>{ const split=storeys.some(s=>s.zones.some(z=>z.zone==='circulation-dc')); return storeys.map(s=>Object.assign({},s,{zones:s.zones.map(z=>Object.assign({},z,{zone:z.zone==='circulation-dc'?'circ-dc':(split&&z.zone==='circulation'?'circ-pub':z.zone)}))})); };
 
function turnQ(storeys,o,q){ const R=storeys.flatMap(s=>s.zones.flatMap(z=>z.rects||[])); if(!R.length) return [storeys,o]; const c=[(Math.min(...R.map(r=>r[0]))+Math.max(...R.map(r=>r[1])))/2,(Math.min(...R.map(r=>r[2]))+Math.max(...R.map(r=>r[3])))/2];
  const P=(u,v)=>{ let du=u-c[0], dv=v-c[1]; for(let i=0;i<q;i++){ const t=du; du=-dv; dv=t; } return [c[0]+du,c[1]+dv]; }, pt=p=>{ const w=P(+p[0],+p[1]); return p.length>2?[w[0],w[1],...p.slice(2)]:w; };
  const rc=r=>{ if(!Array.isArray(r)||r.length<4) return r; const A=P(r[0],r[2]), B=P(r[1],r[3]); const o2=[Math.min(A[0],B[0]),Math.max(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[1],B[1])]; return r.length>4?o2.concat(r.slice(4)):o2; }, rg=R=>Array.isArray(R)?R.map(ring=>Array.isArray(ring)?ring.map(pt):ring):R;
  const seg=g=>Array.isArray(g)&&g.length===4&&g.every(n=>typeof n==='number')?(A=>{ const B=P(g[2],g[3]); return [A[0],A[1],B[0],B[1]]; })(P(g[0],g[1])):g;
  const circ=C=>{ if(!C||typeof C!=='object') return C; const o3={}; for(const [k,v] of Object.entries(C)) o3[k]=Array.isArray(v)&&v.length&&Array.isArray(v[0])&&Array.isArray(v[0][0])?rg(v):v; return o3; };
  const sep=S=>{ if(!S||typeof S!=='object') return S; const o3={}; for(const [k,v] of Object.entries(S)) o3[k]=!Array.isArray(v)?v:v.map(g=>Array.isArray(g)&&Array.isArray(g[0])?g.map(pt):seg(g)); return o3; };
  const st2=storeys.map(s=>Object.assign({},s,{zones:s.zones.map(z=>Object.assign({},z,{rects:(z.rects||[]).map(rc)},z.rings?{rings:rg(z.rings)}:{}))},s.circulation?{circulation:circ(s.circulation)}:{},s.separations?{separations:sep(s.separations)}:{}));
  const o2=Object.assign({},o,{rot:0});
  if(Array.isArray(o.plant)) o2.plant=o.plant.map(u=>u&&Array.isArray(u.rect)?Object.assign({},u,{rect:rc(u.rect)},Array.isArray(u.rectStored)?{rectStored:rc(u.rectStored)}:{}):u);
  if(o.yard) o2.yard=Object.assign({},o.yard,o.yard.rings?{rings:rg(o.yard.rings)}:{},o.yard.truckCourt&&Array.isArray(o.yard.truckCourt.rect)?{truckCourt:Object.assign({},o.yard.truckCourt,{rect:rc(o.yard.truckCourt.rect)})}:{});
  if(Array.isArray(o.court)) o2.court=rc(o.court);
  if(Array.isArray(o.context)) o2.context=o.context.map(b=>b&&Array.isArray(b.ring)?Object.assign({},b,{ring:b.ring.map(pt)}):b);
  if(o.lot) o2.lot=Array.isArray(o.lot[0])?o.lot.map(pt):o.lot; if(Array.isArray(o.lotLine)) o2.lotLine=o.lotLine.map(pt); if(Array.isArray(o.ground)) o2.ground=o.ground.map(g=>g&&Array.isArray(g.ring)?Object.assign({},g,{ring:g.ring.map(pt)}):g);
  return [st2,o2]; }
function render(storeys,o){ o=o||{}; const tcol=(z,t)=>(o.zoneFill&&o.zoneFill[z]!=null)?o.zoneFill[z]:(o.tint&&Array.isArray(o.tint.zones)&&o.tint.zones.includes(z))?(o.tint.fill||'#CC746C'):colour(z,t);     storeys=norm(storeys);
  { const qd=o.rot?Math.round(o.rot/(Math.PI/2)):0, q=((qd%4)+4)%4; if(q&&Math.abs(o.rot-qd*Math.PI/2)<1e-6){ [storeys,o]=turnQ(storeys,o,q); } }     const typ=o.typology, T=o.t!=null?Math.max(0,Math.min(1,o.t)):(o.exploded?1:0), ex=T>0, k=o.k||5, C=Math.cos(Math.PI/6), S=Math.sin(Math.PI/6), id='m'+(++UID);
  const sts=storeys.slice().sort((a,b)=>a.z0-b.z0), Hmax=Math.max(...sts.map(s=>s.z1-s.z0));
   
  const all=sts.flatMap(s=>s.zones.flatMap(z=>z.rects||[])); if(!all.length) return '<p class="f1c-note">This layout has no storey shapes to draw.</p>';
  const uR=Math.max(...all.map(r=>r[1]))-Math.min(...all.map(r=>r[0])), vR=Math.max(...all.map(r=>r[3]))-Math.min(...all.map(r=>r[2]));
  const gap=o.gap||Math.max(Hmax*1.15,(uR+vR)*S*(o.spread||1.02)), thick=o.thick||0.9;        
  const RC=[(Math.min(...all.map(r=>r[0]))+Math.max(...all.map(r=>r[1])))/2,(Math.min(...all.map(r=>r[2]))+Math.max(...all.map(r=>r[3])))/2], cR=Math.cos(o.rot||0), sR=Math.sin(o.rot||0);
  const rot=(u,v)=>o.rot?[RC[0]+(u-RC[0])*cR-(v-RC[1])*sR,RC[1]+(u-RC[0])*sR+(v-RC[1])*cR]:[u,v];    
  const pq=(u,v,z)=>{ [u,v]=rot(u,v); return [o.plan?v*k:(u-v)*C*k, o.plan?-u*k:(u+v)*S*k-z*k]; };    
  let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9; const pr=(u,v,z)=>{ [u,v]=rot(u,v); const x=o.plan?v*k:(u-v)*C*k, y=o.plan?-u*k:(u+v)*S*k-z*k;     X0=Math.min(X0,x); X1=Math.max(X1,x); Y0=Math.min(Y0,y); Y1=Math.max(Y1,y); return [x,y]; };     const out=[], labels=[];
  const poly=(pts,fill,stroke,sw,extra)=>{ const q=pts.map(p=>pr(...p)); for(const [x,y] of q){ X0=Math.min(X0,x); X1=Math.max(X1,x); Y0=Math.min(Y0,y); Y1=Math.max(Y1,y); }
    out.push(`<polygon points="${q.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${sw||0.6}" stroke-linejoin="round"`:` stroke="${fill}" stroke-width="0.4"`}${extra||''}/>`); };
   
  const YL=[], TG=[], CL=[];     { const yz=sts.length?sts[0].z0*(1-T):0, Y=o.yard, eq=(o.plant||[]).filter(q=>!q.roof&&q.rect);
    let rings=Y&&Y.rings&&Y.rings.length?Y.rings:null;     if(!rings&&eq.length){ const A=eq.map(q=>q.rect), m=1.5; rings=[[[Math.min(...A.map(r=>r[0]))-m,Math.min(...A.map(r=>r[2]))-m],[Math.max(...A.map(r=>r[1]))+m,Math.min(...A.map(r=>r[2]))-m],[Math.max(...A.map(r=>r[1]))+m,Math.max(...A.map(r=>r[3]))+m],[Math.min(...A.map(r=>r[0]))-m,Math.max(...A.map(r=>r[3]))+m]]]; }
    const ct=(Y&&Y.truckCourt&&Y.truckCourt.rect)||o.court; if(ct) poly([[ct[0],ct[2],yz],[ct[1],ct[2],yz],[ct[1],ct[3],yz],[ct[0],ct[3],yz]],'#DEE0E4','#8A94AA',0.6,' data-court="1"'); if(ct&&o.yardLabel!==false){ const c=pr((ct[0]+ct[1])/2,(ct[2]+ct[3])/2,yz); CL.push({x:c[0],y:c[1]}); }    
    if(Array.isArray(o.ground)) for(const g of o.ground) if(g&&g.ring&&g.ring.length>2) poly(g.ring.map(q=>[q[0],q[1],0]),g.fill||'#D6E9C6',null,0,' data-ground="1"');    
    if(Array.isArray(o.lotLine)&&o.lotLine.length>2){ const q=o.lotLine.map(p=>pr(p[0],p[1],0)); for(const [x,y] of q){ X0=Math.min(X0,x); X1=Math.max(X1,x); Y0=Math.min(Y0,y); Y1=Math.max(Y1,y); } out.push(`<polygon points="${q.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="none" stroke="#4A5672" stroke-width="1.3" vector-effect="non-scaling-stroke" data-lot="1"/>`); }    
    if(rings){ for(const R of rings) poly(R.map(q=>[q[0],q[1],yz]),'#C9CCD1','#8A94AA',0.6,' data-yard="1"');
      if(o.yardLabel!==false){ const all=rings.flat().map(q=>pr(q[0],q[1],yz)), P0=o.yardFigures?all.reduce((m,q)=>q[0]>m[0]?q:m):o.plan?[(Math.min(...all.map(q=>q[0]))+Math.max(...all.map(q=>q[0])))/2,Math.min(...all.map(q=>q[1]))]:all.reduce((m,q)=>q[1]>m[1]?q:m);             YL.push({x:P0[0],y:P0[1],t:['Plant yard',Y&&Y.area?(BD.yardTxt?BD.yardTxt(Y,{short:true}):''):'']    .filter(Boolean).join(' \u00b7 ')});         } } }
   
  const PU=(o.plantBoxes===false?[]:(o.plant||[])).filter(q=>q&&Array.isArray(q.rect)&&q.rect.length===4&&!(q.roof&&T>0)), PLB=[];
  const fpAll=sts.length?sts[0].zones.flatMap(z=>z.rects||[]):[], bc=fpAll.length?fpAll.reduce((a,r)=>a+(r[0]+r[1]+r[2]+r[3])/2,0)/fpAll.length:0;
  const ubox=q=>{ const [u0,u1,v0,v1]=q.rect, z0=q.roof?(+q.z||0):(sts.length?sts[0].z0*(1-T):0), h=+q.heightM>0?+q.heightM:0, z1=z0+(h||0.05);
    poly([[u1,v0,z0],[u1,v1,z0],[u1,v1,z1],[u1,v0,z1]],o.plantTint?'#B35F58':'#9AA0A8',null,0,' data-plant="'+(q.kind||'')+'"'); poly([[u0,v1,z0],[u1,v1,z0],[u1,v1,z1],[u0,v1,z1]],o.plantTint?'#C06A62':'#B4B9C1',null,0,' data-plant="'+(q.kind||'')+'"');
    poly([[u0,v0,z1],[u1,v0,z1],[u1,v1,z1],[u0,v1,z1]],(o.plantTint||(h?'#C9CDD3':'#B4B9C1')),null,0,' data-plant="'+(q.kind||'')+'"');
    if(o.plan){ const kd=q.kind||(/generator/i.test(q.name||'')||/^g\d/i.test(q.id||'')?'gen':/transformer|kVA/i.test(q.name||'')||/^t\d/i.test(q.id||'')?'pad':/chiller/i.test(q.name||'')||/^c\d/i.test(q.id||'')?'chiller':''), L={gen:'G',pad:'T',chiller:'C'}[kd];   /* eq letters, as the site plan */
      if(L){ const c=pr((u0+u1)/2,(v0+v1)/2,z1), a=pr(u0,v0,z1), b=pr(u1,v1,z1), fs=Math.max(7,Math.min(11,Math.min(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))*0.7)); out.push(`<text x="${c[0].toFixed(1)}" y="${(c[1]+fs*0.35).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-family="IBM Plex Sans,system-ui,sans-serif" font-weight="600" fill="#3A4256" data-eq="${kd}">${L}</text>`); } } };
  const front=q=>(q.rect[0]+q.rect[1]+q.rect[2]+q.rect[3])/2>bc;
  PU.filter(q=>!front(q)).sort((a,b)=>(a.rect[0]+a.rect[2])-(b.rect[0]+b.rect[2])).forEach(ubox);
   
  const CTXB=[]; const CTX=[], ctxDraw=(list,front)=>{ for(const b of list){ let R=b.ring.map(q=>rot(q[0],q[1])); let A=0; for(let i=0;i<R.length;i++){ const j=(i+1)%R.length; A+=R[i][0]*R[j][1]-R[j][0]*R[i][1]; } if(A<0) R=R.slice().reverse();
      const P=(q,z)=>{ const x=(q[0]-q[1])*C*k, y=(q[0]+q[1])*S*k-z*k; return x.toFixed(1)+','+y.toFixed(1); }, h=Math.max(3,b.h||6), f=[];
      for(let i=0;i<R.length-1;i++){ const a=R[i], c=R[i+1], nx=c[1]-a[1], ny=-(c[0]-a[0]); if(nx+ny<=0) continue; f.push([a[0]+a[1]+c[0]+c[1],`<polygon points="${P(a,0)} ${P(c,0)} ${P(c,h)} ${P(a,h)}" fill="${nx>ny?'#DCDFE4':'#E6E8EC'}" stroke="#D0D4DB" stroke-width="0.3"/>`]); }
      { const xs=[], ys=[]; for(const q of R) for(const z of [0,h]){ const t=P(q,z).split(','); xs.push(+t[0]); ys.push(+t[1]); } CTXB.push({i:out.length,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}); }    
      f.sort((p,q)=>p[0]-q[0]); out.push(`<g data-ctx="1"${front?' opacity="0.5"':''}>${f.map(z=>z[1]).join('')}<polygon points="${R.map(q=>P(q,h)).join(' ')}" fill="${b.roof||'#F1F2F5'}" stroke="#D0D4DB" stroke-width="0.3"/></g>`); } };
  if(o.context){ const dc=RC[0]+RC[1]; const ds=b=>{ const c=b.ring.reduce((t,q)=>[t[0]+q[0]/b.ring.length,t[1]+q[1]/b.ring.length],[0,0]); const r=rot(c[0],c[1]); return r[0]+r[1]; };
    const near=o.context.filter(b=>{ const c=b.ring[0]; return Math.hypot(c[0]-RC[0],c[1]-RC[1])<(o.ctxR||140); }).map(b=>[ds(b),b]).sort((p,q)=>p[0]-q[0]);
    ctxDraw(near.filter(x=>x[0]<dc).map(x=>x[1])); CTX.push(...near.filter(x=>x[0]>=dc).map(x=>x[1])); }
  const corners=[], HZ=[], FPA=[]; let PREV=null;
  const solid=(Q,z0,z1,col)=>{ const o2=[]; const c=[Q.reduce((a,q)=>a+q[0],0)/Q.length,Q.reduce((a,q)=>a+q[1],0)/Q.length]; const F=[];
    for(let i=0;i<Q.length;i++){ const a=Q[i], b=Q[(i+1)%Q.length], nu=b[1]-a[1], nv=-(b[0]-a[0]), mid=[(a[0]+b[0])/2,(a[1]+b[1])/2], out=(mid[0]-c[0])*nu+(mid[1]-c[1])*nv>0?1:-1, fu=nu*out, fv=nv*out;
      if(fu+fv>1e-9){ const d=mid[0]+mid[1]; F.push({d,pts:[pr(a[0],a[1],z0),pr(b[0],b[1],z0),pr(b[0],b[1],z1),pr(a[0],a[1],z1)],f:shade(col,fu>fv?0.82:0.7)}); } }    
    F.sort((p,q)=>p.d-q.d).forEach(f=>o2.push('<polygon points="'+f.pts.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')+'" fill="'+f.f+'" stroke="'+f.f+'" stroke-width="0.4"/>'));
    o2.push('<polygon points="'+Q.map(q=>pr(q[0],q[1],z1)).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')+'" fill="'+col+'" stroke="'+shade(col,0.8)+'" stroke-width="0.5"/>'); return o2.join(''); };    
  sts.forEach((st,si)=>{ out.push(`<g class="f1m-st" data-st="${st.st}">`);    
    const G=grid(st), zbE=si*(gap+thick), zb=st.z0+(zbE-st.z0)*T, zt=st.z1+(zbE+thick-st.z1)*T, {U,V,cell}=G, ni=U.length-1, nj=V.length-1, own=(i,j)=>i>=0&&j>=0&&i<ni&&j<nj?cell[i][j]:null; HZ.push({st,zt});
    if(o.shafts&&T>0.5&&PREV){ const cores=st.zones.filter(z=>/^core/.test(z.zone)); let sh=''; for(const pz of PREV.cores) for(const r of pz.rects){ const hit=cores.some(z=>z.zone===pz.zone&&z.rects.some(q=>Math.min(q[1],r[1])-Math.max(q[0],r[0])>0.3&&Math.min(q[3],r[3])-Math.max(q[2],r[2])>0.3)); if(!hit) continue; sh+=solid([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]],PREV.zt,zb,tcol(pz.zone==='core-public'?'core-public':'core-dc',typ)); }
      if(sh) out.push('<g data-shafts="1">'+sh+'</g>'); }    
     
     
    const faces=[];
    for(let i=0;i<ni;i++){ let run=null; for(let j=0;j<=nj;j++){ const z=j<nj?cell[i][j]:null, vis=z&&!own(i+1,j), c=vis?tcol(z,typ):null;
        if(run&&(c!==run.c)){ faces.push({d:U[i+1]+(V[run.j0]+V[j])/2,pts:[[U[i+1],V[run.j0],zb],[U[i+1],V[j],zb],[U[i+1],V[j],zt],[U[i+1],V[run.j0],zt]],f:shade(T>0.5&&/^core/.test(run.z||'')?'#B9BFCB':run.c,0.86),z:run.z}); run=null; }
        if(c&&!run) run={j0:j,c,z}; } }
    for(let j=0;j<nj;j++){ let run=null; for(let i=0;i<=ni;i++){ const z=i<ni?cell[i][j]:null, vis=z&&!own(i,j+1), c=vis?tcol(z,typ):null;
        if(run&&(c!==run.c)){ faces.push({d:V[j+1]+(U[run.i0]+U[i])/2,pts:[[U[run.i0],V[j+1],zb],[U[i],V[j+1],zb],[U[i],V[j+1],zt],[U[run.i0],V[j+1],zt]],f:shade(T>0.5&&/^core/.test(run.z||'')?'#B9BFCB':run.c,0.94),z:run.z}); run=null; }
        if(c&&!run) run={i0:i,c,z}; } }
    if(!o.plan) faces.sort((a,b)=>a.d-b.d).forEach(f=>poly(f.pts,f.f,null,null,` data-zf="${f.z||''}"`));    
     
    const byZ={}; for(let i=0;i<ni;i++) for(let j=0;j<nj;j++){ const z=cell[i][j]; if(!z) continue; const q=[[U[i],V[j],zt],[U[i+1],V[j],zt],[U[i+1],V[j+1],zt],[U[i],V[j+1],zt]].map(p=>pr(...p)); (byZ[z]=byZ[z]||[]).push('M'+q.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L')+'Z'); }
    for(const z of ORDER) if(byZ[z]){ const c=tcol(z,typ); out.push(`<path data-z="${z}" d="${byZ[z].join('')}" fill="${c}" stroke="${c}" stroke-width="0.5"/>`); if(z==='circulation'||z==='circ-pub') out.push(`<path d="${byZ[z].join('')}" fill="url(#${id}d)"/>`); if(z==='circ-dc') out.push(`<path d="${byZ[z].join('')}" fill="url(#${id}n)"/>`); }
     
    for(const z of ['core-public','core-dc']) if(byZ[z]) out.push(`<path data-hatch="1" d="${byZ[z].join('')}" fill="url(#${id}${z==='core-dc'?'hw':'hk'})"/>`);
     
    if(st.circulation&&o.circ!==false){ const ring=R=>'M'+R.map(q=>pr(q[0],q[1],zt)).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join('L')+'Z';
      for(const [k,fill,pat] of [['public','#E4E0D8','d'],['secure','#D5DCEA','n']]) for(const R of (st.circulation[k]||[])){ if(!R||R.length<3) continue; const d=ring(R); out.push(`<path data-circ="${k}" d="${d}" fill="${fill}"/><path data-circ="${k}" data-dots="1" d="${d}" fill="url(#${id}${pat})"/>`); if(k==='secure') out.push(`<path d="${d}" fill="none" stroke="#3D5185" stroke-width="0.9" data-security="1"/>`); } }
     
    const edge=[]; for(let i=0;i<ni;i++) for(let j=0;j<nj;j++){ if(!cell[i][j]) continue; const E=(a,b)=>{ const p=pr(...a), q=pr(...b); edge.push(`M${p[0].toFixed(1)},${p[1].toFixed(1)}L${q[0].toFixed(1)},${q[1].toFixed(1)}`); };
      if(!own(i-1,j)) E([U[i],V[j],zt],[U[i],V[j+1],zt]); if(!own(i+1,j)) E([U[i+1],V[j],zt],[U[i+1],V[j+1],zt]); if(!own(i,j-1)) E([U[i],V[j],zt],[U[i+1],V[j],zt]); if(!own(i,j+1)) E([U[i],V[j+1],zt],[U[i+1],V[j+1],zt]); }
    out.push(`<path d="${edge.join('')}" fill="none" stroke="#1E2A47" stroke-width="0.7" stroke-linecap="round"/>`);
     
    if(o.fire!==false){ const red=[], navy=[], FP=[], SEP=st.separations&&(st.separations.fire2h||st.separations.enclosures)?st.separations:null; const L=(a,b,arr)=>{ const p=pr(...a), q=pr(...b); arr.push(`M${p[0].toFixed(1)},${p[1].toFixed(1)}L${q[0].toFixed(1)},${q[1].toFixed(1)}`); };
      const kind=(x,y)=>{ const z=own(x,y); return !z?null:DCSIDE.has(z)?'dc':PUBSIDE.has(z)?'pub':null; };
      for(let i=0;i<ni;i++) for(let j=0;j<nj;j++){ const z=cell[i][j]; if(!z) continue;
        for(const [di,dj] of [[1,0],[0,1]]){ const z2=own(i+di,j+dj); if(!z2||z2===z) continue; const a=di?[U[i+1],V[j],zt]:[U[i],V[j+1],zt], b=[U[i+1],V[j+1],zt];
          const k1=kind(i,j), k2=kind(i+di,j+dj), core=/^core/.test(z)||/^core/.test(z2);
          if(!SEP&&(core||(k1&&k2&&k1!==k2))){ L(a,b,red); if(!core) FP.push([a,b]); } else if((z==='circ-pub'&&z2==='circ-dc')||(z==='circ-dc'&&z2==='circ-pub')) L(a,b,navy); } }
       
      if(SEP){ const CLIPE=o.clipEnclosures!=null?!!o.clipEnclosures:!(BD.FLAG_CLIP_ENC===false||(typeof location!=='undefined'&&/[?&]clipEnc=0\b/.test(location.search)));    
        const cu=x=>CLIPE?Math.min(U[U.length-1],Math.max(U[0],x)):x, cv=x=>CLIPE?Math.min(V[V.length-1],Math.max(V[0],x)):x;
        for(const g of SEP.fire2h||[]){ const a=[cu(g[0]),cv(g[1]),zt], b=[cu(g[2]),cv(g[3]),zt]; if(a[0]===b[0]&&a[1]===b[1]) continue; L(a,b,red); FP.push([a,b]); }    
        for(const R of SEP.enclosures||[]) for(let q=0;q<R.length;q++) L([cu(R[q][0]),cv(R[q][1]),zt],[cu(R[(q+1)%R.length][0]),cv(R[(q+1)%R.length][1]),zt],red); }
      else for(let i=0;i<ni;i++) for(let j=0;j<nj;j++){ const z=cell[i][j]; if(!z||!/^core/.test(z)) continue;
        if(!own(i-1,j)) L([U[i],V[j],zt],[U[i],V[j+1],zt],red); if(!own(i+1,j)) L([U[i+1],V[j],zt],[U[i+1],V[j+1],zt],red); if(!own(i,j-1)) L([U[i],V[j],zt],[U[i+1],V[j],zt],red); if(!own(i,j+1)) L([U[i],V[j+1],zt],[U[i+1],V[j+1],zt],red); }
      if(o.fireSolid&&FP.length){ const lo=T>0.5?zt:zb, hi=T>0.5?zt+Math.max(1.5,(st.z1-st.z0)*0.5):zt, h=(o.fireT||0.3)/2, fc=typeof o.fireSolid==='string'?o.fireSolid:'#C0262D';
        out.push('<g data-firesolid="1">'+FP.map(([a,b])=>{ const du=b[0]-a[0], dv=b[1]-a[1], L=Math.hypot(du,dv)||1, nu=-dv/L*h, nv=du/L*h; return solid([[a[0]+nu,a[1]+nv],[b[0]+nu,b[1]+nv],[b[0]-nu,b[1]-nv],[a[0]-nu,a[1]-nv]],lo,hi,fc); }).join('')+'</g>'); }    
      else if(o.firePlane&&FP.length){ const lo=T>0.5?zt:zb, hi=T>0.5?zt+Math.max(1.5,(st.z1-st.z0)*0.5):zt, fc=typeof o.firePlane==='string'?o.firePlane:'#C0262D';    
        FPA.push(`<g data-fireplane="1" fill="${fc}" fill-opacity="0.55">`+FP.map(([a,b])=>{ const P=[pr(a[0],a[1],lo),pr(b[0],b[1],lo),pr(b[0],b[1],hi),pr(a[0],a[1],hi)]; return `<polygon points="${P.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')}"/>`; }).join('')+'</g>'); }
      if(navy.length) out.push(`<path d="${navy.join('')}" fill="none" stroke="#3D5185" stroke-width="0.9"/>`);
      if(red.length) out.push(`<path d="${red.join('')}" fill="none" stroke="#C0262D" stroke-width="1.3" stroke-linecap="round" data-fire="1"/>`); }
     
    if(T>0.5){ const area={}; for(const z of st.zones) for(const r of z.rects) area[z.zone]=(area[z.zone]||0)+(r[1]-r[0])*(r[3]-r[2]); const main=Object.entries(area).filter(([z])=>!/core|circulation/.test(z)).sort((a,b)=>b[1]-a[1])[0];
      const byN={}; for(const [z,a] of Object.entries(area)) if(!/core|circ/.test(z)){ const n=NAME[z]||z; byN[n]=(byN[n]||0)+a; }    
      const ranked=Object.entries(byN).sort((a,b)=>b[1]-a[1]), top=ranked.slice(0,2), pubz=ranked.find(([n])=>n===NAME['public-program']); if(pubz&&!top.includes(pubz)) top.push(pubz); const two=top.map(([n])=>n).join(', ');    
      const lp=pr(U[0],V[nj],zt); if(o.labels!==false) labels.push({x:lp[0],y:lp[1],n:st.st,t:two});
      corners.push({st,zb,zt,G}); }
    if(o.tags) for(const g of o.tags) if(g.st===st.st){ const P0=pr(g.u,g.v,zt); TG.push({x:P0[0],y:P0[1],t:g.t,st:st.st}); }
    out.push('</g>'); PREV={zt,cores:st.zones.filter(z=>/^core/.test(z.zone))}; });    
  PU.filter(front).sort((a,b)=>(a.rect[0]+a.rect[2])-(b.rect[0]+b.rect[2])).forEach(ubox);    
  if(PU.length&&o.plantLabels===true){ const KN={gen:['generator','generators'],pad:['transformer pad','transformer pads'],chiller:['chiller','chillers']}, by={};
    for(const q of PU){ (by[q.kind]=by[q.kind]||[]).push(q); }
    for(const [k,L] of Object.entries(by)){ const nm=KN[k]||[k,k+'s'], n=L.length, szL=L.map(q=>{ const m=String(q.name||'').match(/([\d,]+)\s*(kW|kVA)/); if(!m) return null; const v=+m[1].replace(/,/g,''); return m[2]==='kW'&&v>=1000?(v/1000).toLocaleString('en-CA')+' MW':v.toLocaleString('en-CA')+' '+m[2]; }).filter(Boolean), sz=[...new Set(szL)], szc=sz.map(z=>szL.filter(q=>q===z).length+' at '+z);
      const dim=k==='chiller'?(()=>{ const r=L[0].rect, a=Math.abs(r[1]-r[0]), b=Math.abs(r[3]-r[2]); return Math.min(a,b).toFixed(1)+' × '+Math.max(a,b).toFixed(1)+' m'; })():'';
      const roof=L.filter(q=>q.roof).length, t=n+' '+(n===1?nm[0]:nm[1])+(sz.length===1?', '+sz[0]+' each':sz.length>1?': '+szc.join(', '):dim?', '+dim+' each':'')+(roof?' ('+roof+' on a roof)':'');
      const top=L.reduce((m,q)=>{ const c=pr((q.rect[0]+q.rect[1])/2,(q.rect[2]+q.rect[3])/2,(q.roof?(+q.z||0):(sts.length?sts[0].z0*(1-T):0))+(+q.heightM||0)); return !m||c[0]>m[0]?c:m; },null); PLB.push({x:top[0],y:top[1],t}); } }
  if(CTX.length&&!o.ctxCullFront) ctxDraw(CTX,true);    
   
   
  let guides=''; if(T>0.5&&corners.length>1){ const inside=(u,v,G)=>{ const {U,V,cell}=G; let i=U.findIndex((x,k)=>k<U.length-1&&u>=U[k]-1e-6&&u<=U[k+1]+1e-6), j=V.findIndex((x,k)=>k<V.length-1&&v>=V[k]-1e-6&&v<=V[k+1]+1e-6);
      if(i<0||j<0) return false; for(const di of [0,-1]) for(const dj of [0,-1]){ const a=i+di+(u>U[i]+1e-6?0:0), b=j+dj; if(cell[a]&&cell[a][b]) return true; } for(const di of [0,1]) for(const dj of [0,1]){ const a=i-1+di, b=j-1+dj; if(a>=0&&b>=0&&cell[a]&&cell[a][b]) return true; } return false; };
    const top=corners[corners.length-1].G, cand=[]; for(let i=0;i<top.U.length;i++) for(let j=0;j<top.V.length;j++){ const u=top.U[i], v=top.V[j]; if(corners.every(c=>inside(u,v,c.G))) cand.push([u,v]); }
    if(cand.length){ const L=cand.reduce((m,q)=>(q[0]-q[1])<(m[0]-m[1])?q:m), Rr=cand.reduce((m,q)=>(q[0]-q[1])>(m[0]-m[1])?q:m), seg=[];
      for(const [u,v] of (L===Rr?[L]:[L,Rr])) for(let k=0;k<corners.length-1;k++){ const p=pr(u,v,corners[k].zt), q=pr(u,v,corners[k+1].zb); seg.push(`M${p[0].toFixed(1)},${p[1].toFixed(1)}L${q[0].toFixed(1)},${q[1].toFixed(1)}`); }
      guides=`<path d="${seg.join('')}" stroke="#8A94AA" stroke-width="0.7" stroke-dasharray="3 3" fill="none" data-guide="1"/>`; } }
  if(FPA.length) out.push(...FPA);    
  if(o.heatPath){ const HP=typeof o.heatPath==='object'?o.heatPath:{}, HC='#7A4FE0', bw=(HP.w||2.5)*k;    
    const cen=z=>{ let b=null; for(const h of HZ){ let A=0,cu=0,cv=0; for(const q of h.st.zones) if(q.zone===z) for(const r of q.rects){ const a=(r[1]-r[0])*(r[3]-r[2]); A+=a; cu+=a*(r[0]+r[1])/2; cv+=a*(r[2]+r[3])/2; } if(A>0&&(!b||A>b.A)) b={A,u:cu/A,v:cv/A,z:h.zt}; } return b; };
    const pts=[cen('hall'),cen('heat-recovery'),cen('public-program')||cen('public')].filter(Boolean);
    if(pts.length>=2){ const P=q=>pr(q.u,q.v,q.z), d=pts.map((q,i)=>(i?'L':'M')+P(q).map(x=>x.toFixed(1)).join(',')).join('');
      out.push('<g data-heatpath="1"><path d="'+d+'" fill="none" stroke="'+HC+'" stroke-width="'+bw.toFixed(1)+'" stroke-linejoin="round" stroke-linecap="round" stroke-opacity="0.9"/>');
      const ring=HP.lot||(o.ground&&o.ground[0]&&o.ground[0].ring), last=pts[pts.length-1];
      if(ring&&ring.length>2){ let best=null; for(let i=0;i<ring.length;i++){ const a=ring[i], c=ring[(i+1)%ring.length], du=c[0]-a[0], dv=c[1]-a[1], L2=du*du+dv*dv||1, t=Math.max(0,Math.min(1,((last.u-a[0])*du+(last.v-a[1])*dv)/L2)), u=a[0]+t*du, v=a[1]+t*dv, dd=(u-last.u)**2+(v-last.v)**2; if(!best||dd<best.dd) best={u,v,dd}; }
        const p=P(last), q=pr(best.u,best.v,0), hid=id+'hp';
        out.push('<defs><pattern id="'+hid+'" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#F3EEFD"/><rect width="2" height="6" fill="'+HC+'" fill-opacity="0.55"/></pattern></defs>'
          +'<path d="M'+p.map(x=>x.toFixed(1)).join(',')+'L'+q.map(x=>x.toFixed(1)).join(',')+'" fill="none" stroke="url(#'+hid+')" stroke-width="'+bw.toFixed(1)+'" stroke-linecap="butt"/>'
          +'<path d="M'+p.map(x=>x.toFixed(1)).join(',')+'L'+q.map(x=>x.toFixed(1)).join(',')+'" fill="none" stroke="'+HC+'" stroke-width="1.2" stroke-dasharray="5 3"/>'); }
      out.push('</g>'); } }
  if(!o.labelCol&&!o.plan&&!o.yardFigures) for(const l of YL){ const f=o.fs||12, hw=Math.max(l.t.length,(l.t2||'').length)*f*0.27; for(const L of labels){ const xr=L.x-f*2.2, y0=L.y-f*1.4, y1=L.y+f*(o.labelWrap?4.4:2.6), ty=l.y+f*1.9; if(l.x-hw<xr+f*0.4&&ty+f*0.3>y0&&ty-f<y1) l.y=y1+f*1.3-f*1.9; } }    
  const ylab=YL.map(l=>{ const f=(o.fs||12); const side=!!o.yardFigures, up=!side&&!!o.plan, hw=Math.max(l.t.length,(l.t2||'').length)*f*0.27, tx=side?Math.max(l.x+f*0.6,X1+f*0.8):l.x, ty=side?l.y+f*0.35:up?l.y-f*0.7:l.y+f*1.9;     if(side){ const w=Math.max(l.t.length,(l.t2||'').length,(l.t3||'').length)*f*0.54; X1=Math.max(X1,tx+w); Y1=Math.max(Y1,ty+f*2.6); }     else if(up){ X0=Math.min(X0,l.x-hw); X1=Math.max(X1,l.x+hw); Y0=Math.min(Y0,ty-f*1.2); } else { X0=Math.min(X0,l.x-hw); X1=Math.max(X1,l.x+hw); Y1=Math.max(Y1,l.y+f*(l.t2?3.5:2.3)); } return `${side?`<line x1="${l.x.toFixed(1)}" y1="${l.y.toFixed(1)}" x2="${(tx-f*0.3).toFixed(1)}" y2="${l.y.toFixed(1)}" stroke="#8A94AA" stroke-width="0.8"/><circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="1.8" fill="#1E2A47"/>`:''}<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${side?'start':'middle'}" font-size="${f.toFixed(1)}" fill="#4A5672" stroke="#fff" stroke-width="${(f*0.3).toFixed(1)}" paint-order="stroke" stroke-linejoin="round" font-family="IBM Plex Sans,system-ui,sans-serif">${l.t}${l.t2?`<tspan x="${tx.toFixed(1)}" dy="${(f*1.2).toFixed(1)}">${l.t2}</tspan>`:''}${l.t3?`<tspan x="${tx.toFixed(1)}" dy="${(f*1.2).toFixed(1)}">${l.t3}</tspan>`:''}</text>`; }).join('');
  let pyl=-1e9; const plab=PLB.sort((a,b)=>a.y-b.y).map(l=>{ const f=(o.fs||12)*0.9, tx=X1+f*0.8, ty=Math.max(l.y,pyl+f*1.5); pyl=ty; const w=l.t.length*f*0.56; X1=Math.max(X1,tx+w+4); Y1=Math.max(Y1,ty+f*0.5);
    return '<path d="M'+l.x.toFixed(1)+','+l.y.toFixed(1)+' L'+(tx-f*0.3).toFixed(1)+','+ty.toFixed(1)+'" fill="none" stroke="#8A94AA" stroke-width="0.8"/><circle cx="'+l.x.toFixed(1)+'" cy="'+l.y.toFixed(1)+'" r="'+(f*0.15).toFixed(1)+'" fill="#4A5672"/><text x="'+tx.toFixed(1)+'" y="'+(ty+f*0.35).toFixed(1)+'" font-size="'+f.toFixed(1)+'" fill="#4A5672" data-plantlab="1">'+l.t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</text>'; }).join('');    
  const clab=CL.map(l=>{ const f=(o.fs||12)*(o.labelCol?1.05:0.9), tx=Math.max(l.x+f*3,X1+f*0.6); X1=Math.max(X1,tx+f*0.56*11+4); return `<line x1="${l.x.toFixed(1)}" y1="${l.y.toFixed(1)}" x2="${(tx-f*0.3).toFixed(1)}" y2="${l.y.toFixed(1)}" stroke="#8A94AA" stroke-width="0.8"/><circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="1.6" fill="#1E2A47"/><text x="${tx.toFixed(1)}" y="${(l.y+f*0.35).toFixed(1)}" text-anchor="start" font-size="${f.toFixed(1)}" fill="#1E2A47" font-family="IBM Plex Sans,system-ui,sans-serif" data-courtlabel="1">Truck court</text>`; }).join('');    
  const tlab=o.labelCol?'':TG.map(l=>{ const f=(o.fs||12)*0.9; X1=Math.max(X1,l.x-f+l.t.length*f*0.56); return `<text x="${(l.x-f).toFixed(1)}" y="${(l.y-f*0.7).toFixed(1)}" text-anchor="start" font-size="${f.toFixed(1)}" font-weight="600" fill="#1E2A47" stroke="#fff" stroke-width="${(f*0.22).toFixed(1)}" paint-order="stroke" font-family="IBM Plex Sans,system-ui,sans-serif" data-tag="1">${l.t}</text>`; }).join('');
  const fs=o.fs||12; const XG=X0; const WR=t=>{ if(!o.labelWrap) return [t]; const out=[]; for(const w of String(t).split(', ')){ const k=out.length-1; if(k>=0&&(out[k]+', '+w).length<=o.labelWrap) out[k]+=', '+w; else out.push(w); } return out.map((q,i)=>i<out.length-1?q+',':q); };    
  if(o.labelWrap&&!o.labelCol){ let pb=-1e9; labels.slice().sort((a,b)=>a.y-b.y).forEach(l=>{ l.y0=l.y; if(l.y-fs*1.4<pb) l.y=pb+fs*1.4; pb=l.y+fs*2+(WR(l.t).length-1)*fs*1.1+fs*0.5; Y1=Math.max(Y1,pb); }); }    
  const lab=labels.map(l=>{ const x=o.labelCol?XG-fs*0.9:l.x-fs*2.2, LT=WR(l.t), ML=Math.max(...LT.map(q=>q.length));     X0=Math.min(X0,x-Math.max(8,ML)*fs*0.56); Y0=Math.min(Y0,l.y-fs*1.4); return `<line x1="${(o.labelCol?x+fs*0.4:l.x-fs*1.8).toFixed(1)}" y1="${l.y.toFixed(1)}" x2="${(l.x-4).toFixed(1)}" y2="${(l.y0!=null?l.y0:l.y).toFixed(1)}" stroke="#8A94AA" stroke-width="0.8"/><text x="${x.toFixed(1)}" y="${(l.y-2).toFixed(1)}" text-anchor="end" font-size="${fs*1.08}" font-weight="600" fill="#1E2A47" stroke="#fff" stroke-width="${(fs*0.28).toFixed(1)}" paint-order="stroke" stroke-linejoin="round" font-family="IBM Plex Sans,system-ui,sans-serif">Storey ${l.n}</text><text x="${x.toFixed(1)}" y="${(l.y+fs*(o.labelWrap?2:1.3)).toFixed(1)}" text-anchor="end" font-size="${fs}" fill="#4A5672" stroke="#fff" stroke-width="${(fs*0.28).toFixed(1)}" paint-order="stroke" stroke-linejoin="round" font-family="IBM Plex Sans,system-ui,sans-serif">${LT.length>1?LT.map((q,i)=>`<tspan x="${x.toFixed(1)}" dy="${i?(fs*1.1).toFixed(1):0}">${q}</tspan>`).join(''):l.t}</text>`+(o.labelCol?TG.filter(t=>t.st===l.n).map((t,ti)=>{ const ty=l.y+fs*(2.25+(LT.length-1)*1.1+ti*1.15); X0=Math.min(X0,x-t.t.length*fs*0.56); return `<line x1="${(x+fs*0.4).toFixed(1)}" y1="${(ty-fs*0.35).toFixed(1)}" x2="${t.x.toFixed(1)}" y2="${t.y.toFixed(1)}" stroke="#1E2A47" stroke-width="0.7" stroke-dasharray="2 2"/><circle cx="${t.x.toFixed(1)}" cy="${t.y.toFixed(1)}" r="${(fs*0.18).toFixed(1)}" fill="#1E2A47"/><text x="${x.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="end" font-size="${fs}" font-weight="600" fill="#1E2A47" stroke="#fff" stroke-width="${(fs*0.28).toFixed(1)}" paint-order="stroke" font-family="IBM Plex Sans,system-ui,sans-serif" data-tag="1">${t.t}</text>`; }).join(''):''); }).join('');      
  let dimS='', EXT=null; if(o.plan&&o.dims){ if(!o.rot){ try{ EXT=planExtras(sts[0],o.other||null,(u,v)=>[v*k,-u*k],k,o.fs||12,o.otherSt,'',{inOnly:!!o.coreIn}); for(const [x,y] of EXT.pts){ X0=Math.min(X0,x); X1=Math.max(X1,x); Y0=Math.min(Y0,y); Y1=Math.max(Y1,y); } dimS+=EXT.svg; }catch(e){ EXT=null; } }   
    const R=sts.flatMap(s=>s.zones.flatMap(z=>z.rects||[])).map(r=>{ const c=[rot(r[0],r[2]),rot(r[1],r[2]),rot(r[0],r[3]),rot(r[1],r[3])]; return [Math.min(...c.map(q=>q[0])),Math.max(...c.map(q=>q[0])),Math.min(...c.map(q=>q[1])),Math.max(...c.map(q=>q[1]))]; }); if(R.length){ const u0=Math.min(...R.map(r=>r[0])), u1=Math.max(...R.map(r=>r[1])), v0=Math.min(...R.map(r=>r[2])), v1=Math.max(...R.map(r=>r[3])), P=(u,v)=>[v*k,-u*k], f=o.fs||12, C='#4A5672', n1=x=>(Math.round(x*10)/10).toFixed(1);    
    const yb=Y1+f*1.6, [xa]=P(u0,v0), [xb]=P(u0,v1), xl=X0-f*1.6, [,ya]=P(u1,v0), [,yz]=P(u0,v0), T=(x1,y1,x2,y2)=>`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${C}" stroke-width="0.9"/>`;
    dimS+=T(xa,yb,xb,yb)+T(xa,yb-f*0.4,xa,yb+f*0.4)+T(xb,yb-f*0.4,xb,yb+f*0.4)+`<text x="${((xa+xb)/2).toFixed(1)}" y="${(yb-f*0.45).toFixed(1)}" text-anchor="middle" font-size="${f}" fill="${C}" font-family="IBM Plex Sans,system-ui,sans-serif">Width ${n1(v1-v0)} m</text>`;
    dimS+=T(xl,ya,xl,yz)+T(xl-f*0.4,ya,xl+f*0.4,ya)+T(xl-f*0.4,yz,xl+f*0.4,yz)+`<text transform="translate(${(xl-f*0.45).toFixed(1)},${((ya+yz)/2).toFixed(1)}) rotate(-90)" text-anchor="middle" font-size="${f}" fill="${C}" font-family="IBM Plex Sans,system-ui,sans-serif">Depth ${n1(u1-u0)} m</text>`;
    const ys=yb+f*2.2, sb=10*k; dimS+=`<rect x="${xa.toFixed(1)}" y="${ys.toFixed(1)}" width="${(sb/2).toFixed(1)}" height="${(f*0.35).toFixed(1)}" fill="#1E2A47"/><rect x="${(xa+sb/2).toFixed(1)}" y="${ys.toFixed(1)}" width="${(sb/2).toFixed(1)}" height="${(f*0.35).toFixed(1)}" fill="#fff" stroke="#1E2A47" stroke-width="0.7"/><text x="${xa.toFixed(1)}" y="${(ys+f*1.4).toFixed(1)}" font-size="${f*0.9}" fill="${C}" font-family="IBM Plex Sans,system-ui,sans-serif">0</text><text x="${(xa+sb).toFixed(1)}" y="${(ys+f*1.4).toFixed(1)}" text-anchor="middle" font-size="${f*0.9}" fill="${C}" font-family="IBM Plex Sans,system-ui,sans-serif">10 m</text>`;
     
    const GR=[['Data hall',z=>z==='hall'],    ['Public program',z=>/^(public|public-program|clinic)$/.test(z)]], rot4=r=>{ const c=[rot(r[0],r[2]),rot(r[1],r[2]),rot(r[0],r[3]),rot(r[1],r[3])]; return [Math.min(...c.map(q=>q[0])),Math.max(...c.map(q=>q[0])),Math.min(...c.map(q=>q[1])),Math.max(...c.map(q=>q[1]))]; };
    let xr=X1+f*1.4, yt=Y0-f*1.4; const FT='font-family="IBM Plex Sans,system-ui,sans-serif"';
    GR.forEach(([nm,test])=>{ const Rz=sts.flatMap(s=>s.zones.filter(z=>test(z.zone)).flatMap(z=>(z.rects||[]).map(rot4))); if(!Rz.length) return; const a0=Math.min(...Rz.map(r=>r[0])), a1=Math.max(...Rz.map(r=>r[1])), b0=Math.min(...Rz.map(r=>r[2])), b1=Math.max(...Rz.map(r=>r[3]));
      const [,yA]=P(a1,0), [,yB]=P(a0,0), [xA]=P(0,b0), [xB]=P(0,b1);
      dimS+=T(xr,yA,xr,yB)+T(xr-f*0.4,yA,xr+f*0.4,yA)+T(xr-f*0.4,yB,xr+f*0.4,yB)+`<text transform="translate(${(xr+f*1.05).toFixed(1)},${((yA+yB)/2).toFixed(1)}) rotate(-90)" text-anchor="middle" font-size="${f*0.9}" fill="${C}" ${FT}>${nm} ${n1(a1-a0)} m</text>`; xr+=f*2.3;
      dimS+=T(xA,yt,xB,yt)+T(xA,yt-f*0.4,xA,yt+f*0.4)+T(xB,yt-f*0.4,xB,yt+f*0.4)+`<text x="${((xA+xB)/2).toFixed(1)}" y="${(yt-f*0.45).toFixed(1)}" text-anchor="middle" font-size="${f*0.9}" fill="${C}" ${FT}>${nm} ${n1(b1-b0)} m</text>`; yt-=f*2.0; });
    X1=Math.max(X1,xr); Y0=Math.min(Y0,yt);
    { const CR=sts.flatMap(s=>s.zones.filter(z=>/^core/.test(z.zone)).flatMap(z=>(z.rects||[]).map(rot4))); if(CR.length){ const big=CR.reduce((m,r)=>(r[1]-r[0])*(r[3]-r[2])>(m[1]-m[0])*(m[3]-m[2])?r:m), a=big[3]-big[2], b=big[1]-big[0];
      if(o.notesOut) o.notesOut.cores=`Cores (stairs and lifts): ${CR.length}; the largest ${n1(Math.max(a,b))} × ${n1(Math.min(a,b))} m`; else { dimS+=`<text x="${xa.toFixed(1)}" y="${(ys+f*2.9).toFixed(1)}" font-size="${f*0.9}" fill="${C}" ${FT}>Cores (stairs and lifts): ${CR.length}; the largest ${n1(Math.max(a,b))} × ${n1(Math.min(a,b))} m</text>`; Y1=Math.max(Y1,ys+f*3.6); } } }
    if(EXT&&o.notesOut) o.notesOut.lines=[EXT.stepTxt,...(EXT.more||[])].filter(Boolean); else if(EXT){ [EXT.stepTxt,...(EXT.more||[])].filter(Boolean).forEach((t,i)=>{ dimS+=`<text x="${xa.toFixed(1)}" y="${(ys+f*(4.2+i*1.25)).toFixed(1)}" font-size="${f*0.9}" fill="${C}" ${FT}>${t}</text>`; Y1=Math.max(Y1,ys+f*(4.9+i*1.25)); }); }   
    if(Array.isArray(o.north)&&o.north.length===2){ const L=Math.hypot(o.north[0],o.north[1])||1, dx=o.north[1]/L, dy=-o.north[0]/L, cx=X1+f*1.6, cy=Y0+f*2.2, r=f*1.1; dimS+=`<path d="M${(cx+dx*r).toFixed(1)},${(cy+dy*r).toFixed(1)} L${(cx-dy*r*0.45-dx*r*0.6).toFixed(1)},${(cy+dx*r*0.45-dy*r*0.6).toFixed(1)} L${(cx+dy*r*0.45-dx*r*0.6).toFixed(1)},${(cy-dx*r*0.45-dy*r*0.6).toFixed(1)}Z" fill="#1E2A47"/><text x="${(cx+dx*r*1.7).toFixed(1)}" y="${(cy+dy*r*1.7+f*0.35).toFixed(1)}" text-anchor="middle" font-size="${f*0.9}" font-weight="600" fill="#1E2A47" font-family="IBM Plex Sans,system-ui,sans-serif">N</text>`; X1=Math.max(X1,cx+r*2.2); }
    Y1=Math.max(Y1,ys+f*1.8); X0=Math.min(X0,xl-f*1.6); } }
  if(o.boxOut) o.boxOut.b=[X0,X1,Y0,Y1]; if(Array.isArray(o.minBox)){ X0=Math.min(X0,o.minBox[0]); X1=Math.max(X1,o.minBox[1]); Y0=Math.min(Y0,o.minBox[2]); Y1=Math.max(Y1,o.minBox[3]); }   /* SWEEP-ART-16: one frame for every storey */
  if(o.ctxPad){ const w=X1-X0, h=Y1-Y0; X0-=w*o.ctxPad; X1+=w*o.ctxPad; Y0-=h*o.ctxPad*0.6; Y1+=h*o.ctxPad*0.6; }
  /*rfx*/ if(o.frameB&&typeof all!=='undefined'&&all.length){ let a=1e9,b=-1e9,c=1e9,d=-1e9; const H0=typeof Hmax!=='undefined'&&isFinite(Hmax)?Hmax:0, add=(u,v,z)=>{ const q=pq(u,v,z); a=Math.min(a,q[0]); b=Math.max(b,q[0]); c=Math.min(c,q[1]); d=Math.max(d,q[1]); };
    for(const r of all) for(const [u,v] of [[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]]){ add(u,v,0); add(u,v,H0); } for(const R of ((o.yard&&o.yard.rings)||[])) for(const p of R) add(p[0],p[1],0);
    const m=o.frameB*Math.max(b-a,d-c), fx=[a-m,b+m,c-m*0.7,d+m*0.7], cx=(a+b)/2, cy=(c+d)/2;
    /* take in the three nearest neighbours drawn, never past the full-lot frame */ for(const [,e] of CTXB.map(e=>[Math.hypot((e.x0+e.x1)/2-cx,(e.y0+e.y1)/2-cy),e]).sort((p,q)=>p[0]-q[0]).slice(0,3)){ fx[0]=Math.min(fx[0],e.x0-m*0.2); fx[1]=Math.max(fx[1],e.x1+m*0.2); fx[2]=Math.min(fx[2],e.y0-m*0.2); fx[3]=Math.max(fx[3],e.y1+m*0.2); }
    X0=Math.max(X0,fx[0]); X1=Math.min(X1,fx[1]); Y0=Math.max(Y0,fx[2]); Y1=Math.min(Y1,fx[3]); }
  if(o.ctxFit) for(const e of CTXB) if(e.x0<X0-6||e.x1>X1+6||e.y0<Y0-6||e.y1>Y1+6) out[e.i]='';    
  const pad=6+(+o.padEm||0)*(o.fs||12), defs=`<defs><pattern id="${id}d" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.65" fill="#1E2A47"/></pattern><pattern id="${id}n" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.65" fill="#3D5185"/></pattern><pattern id="${id}hw" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><line x1="0" y1="0" x2="0" y2="3" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="0.8"/></pattern><pattern id="${id}hk" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><line x1="0" y1="0" x2="0" y2="3" stroke="#1E2A47" stroke-opacity=".35" stroke-width="0.8"/></pattern></defs>`;
  return `<svg viewBox="${(X0-pad).toFixed(0)} ${(Y0-pad).toFixed(0)} ${(X1-X0+2*pad).toFixed(0)} ${(Y1-Y0+2*pad).toFixed(0)}"${o.w?` width="${o.w}"`:''}${o.h?` height="${o.h}"`:''} role="img" aria-label="${o.label||(ex?'The plan, storey by storey':'The building\u2019s massing')}">${defs}${guides}${out.join('')}${lab}${ylab}${clab}${plab}${tlab}${dimS}</svg>`; }
 
function legend(storeys,typ,shares,yard,plant){ storeys=norm(storeys).map(s=>Object.assign({},s,{zones:s.zones.map(z=>Object.assign({},z,{zone:z.zone==='clinic'||z.zone==='public-program'?'public':z.zone}))}));     let seen=[...new Set(storeys.flatMap(s=>s.zones.map(z=>z.zone)))].filter(z=>z!=='unassigned').flatMap(z=>z==='circulation'&&storeys.some(s=>s.circulation)?['circ-pub']:[z]); if(storeys.some(s=>s.circulation&&(s.circulation.secure||[]).length)&&!seen.includes('circ-dc')) seen.push('circ-dc'); if(storeys.some(s=>s.circulation&&(s.circulation.public||[]).length)&&!seen.includes('circ-pub')) seen.push('circ-pub'); const pct={}; for(const z of (shares&&shares.byZone)||[]) pct[z.zone]=z.pct; if(pct.circulation!=null&&pct['circ-pub']==null) pct['circ-pub']=pct.circulation; if(pct['circulation-dc']!=null) pct['circ-dc']=pct['circulation-dc']; for(const k of ['clinic','public-program']) if(pct[k]!=null){ pct.public=+(((pct.public||0)+pct[k]).toFixed(1)); delete pct[k]; }
  { const byName={}; seen=seen.filter(z=>{ const n=String(NAME[z]||z).toLowerCase(); if(byName[n]==null){ byName[n]=z; return true; } const k=byName[n]; if(pct[z]!=null) pct[k]=+(((pct[k]||0)+pct[z]).toFixed(1)); return false; }); }    
  return seen.sort((a,b)=>(pct[b]||0)-(pct[a]||0)).map(z=>`<span class="f1m-lg"><svg width="12" height="12" aria-hidden="true"><rect x=".5" y=".5" width="11" height="11" rx="2" fill="${colour(z,typ)}" stroke="rgba(30,42,71,.35)"/>${/circ/.test(z)?'<circle cx="3.5" cy="3.5" r=".8" fill="#1E2A47"/><circle cx="8" cy="3.5" r=".8" fill="#1E2A47"/><circle cx="3.5" cy="8" r=".8" fill="#1E2A47"/><circle cx="8" cy="8" r=".8" fill="#1E2A47"/>':''}</svg>${(NAME[z]||z).replace(/^./,c=>c.toUpperCase())}${pct[z]!=null?' '+pct[z]+' %':(z==='circ-dc'?' (in support)':'')}</span>`).join('')+`<span class="f1m-lg"><svg width="16" height="12" aria-hidden="true"><line x1="1" y1="6" x2="15" y2="6" stroke="#3D5185" stroke-width="1.6"/></svg>Security line, where data-centre circulation meets public</span><span class="f1m-lg"><svg width="16" height="12" aria-hidden="true"><line x1="1" y1="6" x2="15" y2="6" stroke="#C0262D" stroke-width="2"/></svg>Fire separation, stair and lift enclosures</span>${yard?`<span class="f1m-lg"><svg width="12" height="12" aria-hidden="true"><rect x=".5" y=".5" width="11" height="11" rx="2" fill="#C9CCD1" stroke="#8A94AA"/></svg>Plant yard (outdoor, at grade)${yard&&yard.area?' \u00b7 '+(BD.yardTxt?BD.yardTxt(yard):''):''}</span><span class="f1m-lg"><svg width="12" height="12" aria-hidden="true"><rect x=".5" y=".5" width="11" height="11" rx="2" fill="#DEE0E4" stroke="#8A94AA"/></svg>Truck court${yard&&yard.truckCourt&&yard.truckCourt.area?' \u00b7 '+Math.round(yard.truckCourt.area).toLocaleString('en-CA')+' m\u00b2'+(yard.truckCourt.pctOfLot!=null?' \u00b7 '+yard.truckCourt.pctOfLot+' % of the lot':''):''}</span>`:''}${(plant||[]).length?plantLines(plant).map(l=>`<span class="f1m-lg"><svg width="12" height="12" aria-hidden="true"><rect x=".5" y=".5" width="11" height="11" rx="2" fill="#9AA0A8"/><text x="6" y="9" text-anchor="middle" font-size="8" font-family="IBM Plex Sans,system-ui,sans-serif" font-weight="600" fill="#fff">${({gen:'G',pad:'T',chiller:'C'})[l.kind]||''}</text></svg>${l.t}</span>`).join(''):''}`; }
 
function plantLines(plant){ const KN={gen:['generator','generators'],pad:['transformer pad','transformer pads'],chiller:['chiller','chillers']}, by={};
  const kindOf=q=>q.kind||(/generator/i.test(q.name||'')||/^g\d/i.test(q.id||'')?'gen':/transformer|kVA/i.test(q.name||'')||/^t\d/i.test(q.id||'')?'pad':/chiller/i.test(q.name||'')||/^c\d/i.test(q.id||'')?'chiller':'other');    
  KN.other=['piece of other equipment','pieces of other equipment'];
  for(const q of (plant||[]).filter(q=>q&&Array.isArray(q.rect))){ const k=kindOf(q); (by[k]=by[k]||[]).push(q); }
  return Object.entries(by).map(([k,L])=>{ const nm=KN[k]||[k,k+'s'], n=L.length, szL=L.map(q=>{ const m=String(q.name||'').match(/([\d,]+)\s*(kW|kVA)/); if(!m) return null; const v=+m[1].replace(/,/g,''); return m[2]==='kW'&&v>=1000?(v/1000).toLocaleString('en-CA')+' MW':v.toLocaleString('en-CA')+' '+m[2]; }).filter(Boolean), sz=[...new Set(szL)], szc=sz.map(z=>szL.filter(q=>q===z).length+' at '+z);
    const dim=k==='chiller'?(()=>{ const r=L[0].rect, a=Math.abs(r[1]-r[0]), b=Math.abs(r[3]-r[2]); return Math.min(a,b).toFixed(1)+' × '+Math.max(a,b).toFixed(1)+' m'; })():'', roof=L.filter(q=>q.roof).length, flat=L.every(q=>!(+q.heightM>0));
    return {kind:k,t:n+' '+(n===1?nm[0]:nm[1])+(sz.length===1?', '+sz[0]+' each':sz.length>1?': '+szc.join(', '):dim?', '+dim+' each':'')+(roof?' ('+roof+' on a roof)':'')+(flat?' (footprint only: no height held)':'')}; }); }
 
function fromRooms(S,H,zoneOf){ const sts=Object.keys(S).map(Number).sort((a,b)=>a-b); let z=0; return sts.map((st,i)=>{ const h=(H&&H[i])||4; const z0=z; z+=h; const by={};
  for(const rm of S[st]){ const zn=zoneOf(rm); if(!zn) continue; (by[zn]=by[zn]||[]).push(...(rm.r||[])); } return {st,z0,z1:z,zones:Object.entries(by).map(([zone,rects])=>({zone,rects}))}; }); }
 
/* storey plans show each core's size and its offsets to the nearest exterior wall on each axis, and the step between storey 1 and the
   storey above or below (that storey's outline dashed, each side that steps 0.3 m or more dimensioned). One helper for card 7 and the report's storey sheets.
   s, other: storeys ({zones:[{zone,rects,rings}]}); T(u,v) -> [x,y] in the drawing; k px per metre; f font size; otherSt: the other storey's number.
   Figures are placed last: core sizes first, then dimension figures, each at the first spot that clears the cores and the figures already placed. */
function planExtras(s,other,T,k,f,otherSt,avoid,opt){ const C='#4A5672', FT='font-family="IBM Plex Sans,system-ui,sans-serif"', n1=x=>(Math.round(x*10)/10).toFixed(1), out=[], pts=[], LBL=[], DL=[], CL=[];
  const shapes=z=>(z.rings&&z.rings.length)?z.rings:(z.rects||[]).map(r=>[[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]]);
  const inPoly=(R,u,v)=>{ let c=false; for(let i=0,j=R.length-1;i<R.length;j=i++){ const a=R[i],b=R[j]; if(((a[1]>v)!==(b[1]>v))&&(u<(b[0]-a[0])*(v-a[1])/((b[1]-a[1])||1e-9)+a[0])) c=!c; } return c; };
  const SH=t=>(t&&t.zones||[]).flatMap(shapes), inside=(S,u,v)=>S.some(R=>inPoly(R,u,v));
  const TW=(t,fs)=>t.length*fs*0.6+4;   /* generous: the text floor on narrow screens grows the figures */
  const hit=(b,L)=>L.some(q=>b.x0<q.x1&&b.x1>q.x0&&b.y0<q.y1&&b.y1>q.y0);
  const lab=(x,y,an,fs,txt,w,col)=>{ out.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${an}" font-size="${fs.toFixed(1)}" font-weight="600" fill="${col}" stroke="#fff" stroke-width="1.8" paint-order="stroke" ${FT}>${txt}</text>`);
    const x0=an==='middle'?x-w/2:an==='end'?x-w:x; pts.push([x0,y-fs],[x0+w,y+fs*0.3]); };
  /* a dimension from point a to point b (plan metres): recorded now, drawn with its figure at the end only if the figure finds a clear spot */
  const dim=(a,b,txt,ci)=>{ const [x1,y1]=T(a[0],a[1]), [x2,y2]=T(b[0],b[1]); DL.push({x1,y1,x2,y2,txt,ci}); return ''; };
  const dline=d=>{ const {x1,y1,x2,y2}=d, L=Math.hypot(x2-x1,y2-y1)||1, nx=-(y2-y1)/L, ny=(x2-x1)/L, t=4;
    let g=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${C}" stroke-width="0.8"/>`;
    for(const [x,y] of [[x1,y1],[x2,y2]]) g+=`<line x1="${(x-nx*t).toFixed(1)}" y1="${(y-ny*t).toFixed(1)}" x2="${(x+nx*t).toFixed(1)}" y2="${(y+ny*t).toFixed(1)}" stroke="${C}" stroke-width="0.9"/>`;
    pts.push([x1,y1],[x2,y2]); out.push(g); };
  /* cores: size, then the nearest exterior wall along u and along v (marching out from the core's mid-line until the storey ends) */
  const S0=SH(s), CORES=(s.zones||[]).filter(z=>/^core/.test(z.zone)&&(z.rects||[]).length).map(z=>{ const R=z.rects.map(r=>[Math.min(r[0],r[1]),Math.max(r[0],r[1]),Math.min(r[2],r[3]),Math.max(r[2],r[3])]); return {lab:z.label||'',b:[Math.min(...R.map(r=>r[0])),Math.max(...R.map(r=>r[1])),Math.min(...R.map(r=>r[2])),Math.max(...R.map(r=>r[3]))]}; });
  const IN=!!(opt&&opt.inOnly), BB=(()=>{ const P=S0.flat().map(q=>T(q[0],q[1])); return P.length?{x0:Math.min(...P.map(p=>p[0])),x1:Math.max(...P.map(p=>p[0])),y0:Math.min(...P.map(p=>p[1])),y1:Math.max(...P.map(p=>p[1]))}:null; })();   /* SWEEP-ART-20: card scale, figures kept in the core and the building */
  const reach=(u,v,du,dv)=>{ let t=0.05; while(t<200&&inside(S0,u+du*t,v+dv*t)) t+=0.1; return t<200?Math.max(0,t-0.05):null; };
  const list=[], OB=[], MISS=new Set();
  /* labels already in the drawing (zone names): no-go boxes, padded */
  for(const m of String(avoid||'').matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)){ const at=n=>{ const q=new RegExp('\\b'+n+'="([^"]+)"').exec(m[1]); return q?q[1]:null; }, x=+at('x'), y=+at('y'), fz=+(at('font-size')||12), an=at('text-anchor')||'start', w=m[2].length*fz*0.6+6;
    if(!isFinite(x)||!isFinite(y)) continue; const x0=an==='middle'?x-w/2:an==='end'?x-w:x; LBL.push({x0:x0-2,x1:x0+w+2,y0:y-fz-2,y1:y+fz*0.35+2}); }
  for(const c of CORES){ const [a0,a1,b0,b1]=c.b, um=(a0+a1)/2, vm=(b0+b1)/2, w=b1-b0, d=a1-a0;
    const U=[[a1,1,reach(a1,vm,1,0)],[a0,-1,reach(a0,vm,-1,0)]].filter(q=>q[2]!=null).sort((p,q)=>p[2]-q[2])[0], V=[[b1,1,reach(um,b1,0,1)],[b0,-1,reach(um,b0,0,-1)]].filter(q=>q[2]!=null).sort((p,q)=>p[2]-q[2])[0];
    const ci=list.length; if(U&&U[2]>=0.3) dim([U[0],vm],[U[0]+U[1]*U[2],vm],n1(U[2]),ci);
    if(V&&V[2]>=0.3) dim([um,V[0]],[um,V[0]+V[1]*V[2]],n1(V[2]),ci);
    const P=[T(a0,b0),T(a1,b1)], box={x0:Math.min(P[0][0],P[1][0]),x1:Math.max(P[0][0],P[1][0]),y0:Math.min(P[0][1],P[1][1]),y1:Math.max(P[0][1],P[1][1])}; OB.push(box);
    CL.push({box,txt:`${n1(Math.max(w,d))} × ${n1(Math.min(w,d))}`});
    list.push(`${n1(Math.max(w,d))} × ${n1(Math.min(w,d))} m, ${[U,V].filter(Boolean).map(q=>n1(q[2])).join(' and ')} m to the outer walls`); }
  /* the step: the other storey's outline, dashed (cells on the other storey's break lines; outline = cell edges with an outside neighbour) */
  let stepTxt='';
  if(other&&other!==s){ const S1=SH(other), XS=[...new Set(S1.flat().map(q=>+q[0].toFixed(2)))].sort((p,q)=>p-q), YS=[...new Set(S1.flat().map(q=>+q[1].toFixed(2)))].sort((p,q)=>p-q);
    const inC=(i,j)=>i>=0&&j>=0&&i<XS.length-1&&j<YS.length-1&&inside(S1,(XS[i]+XS[i+1])/2,(YS[j]+YS[j+1])/2), segs=[];
    for(let i=0;i<XS.length-1;i++) for(let j=0;j<YS.length-1;j++){ if(!inC(i,j)) continue;
      if(!inC(i-1,j)) segs.push([[XS[i],YS[j]],[XS[i],YS[j+1]]]); if(!inC(i+1,j)) segs.push([[XS[i+1],YS[j]],[XS[i+1],YS[j+1]]]);
      if(!inC(i,j-1)) segs.push([[XS[i],YS[j]],[XS[i+1],YS[j]]]); if(!inC(i,j+1)) segs.push([[XS[i],YS[j+1]],[XS[i+1],YS[j+1]]]); }
    if(segs.length){ out.unshift(`<path d="${segs.map(([a,b])=>{ const [x1,y1]=T(a[0],a[1]), [x2,y2]=T(b[0],b[1]); pts.push([x1,y1],[x2,y2]); return `M${x1.toFixed(1)},${y1.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}`; }).join('')}" fill="none" stroke="#1E2A47" stroke-width="1.3" stroke-dasharray="6 4"/>`);
      /* step dimensions: per side, the gap between this storey's outer face and the other's, at the middle of the shared side */
      const bb=S=>{ const P=S.flat(); return P.length?[Math.min(...P.map(q=>q[0])),Math.max(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[1]))]:null; }, A=bb(S0), B=bb(S1);
      if(A&&B){ const um=(Math.max(A[0],B[0])+Math.min(A[1],B[1]))/2, vm=(Math.max(A[2],B[2])+Math.min(A[3],B[3]))/2, st=[];
        if(Math.abs(A[1]-B[1])>=0.3){ out.push(dim([Math.min(A[1],B[1]),vm],[Math.max(A[1],B[1]),vm],'step '+n1(Math.abs(A[1]-B[1])))); st.push(n1(Math.abs(A[1]-B[1]))); }
        if(Math.abs(A[0]-B[0])>=0.3){ out.push(dim([Math.min(A[0],B[0]),vm],[Math.max(A[0],B[0]),vm],'step '+n1(Math.abs(A[0]-B[0])))); st.push(n1(Math.abs(A[0]-B[0]))); }
        if(Math.abs(A[3]-B[3])>=0.3){ out.push(dim([um,Math.min(A[3],B[3])],[um,Math.max(A[3],B[3])],'step '+n1(Math.abs(A[3]-B[3])))); st.push(n1(Math.abs(A[3]-B[3]))); }
        if(Math.abs(A[2]-B[2])>=0.3){ out.push(dim([um,Math.min(A[2],B[2])],[um,Math.max(A[2],B[2])],'step '+n1(Math.abs(A[2]-B[2])))); st.push(n1(Math.abs(A[2]-B[2]))); }
        stepTxt=`Dashed: storey ${otherSt} outline${st.length?`; steps ${st.join(', ')} m`:', no step'}`; } } }
  /* figures: core sizes (inside the core when it fits, else right, left, above, below), then dimension figures (along the line, middle first) */
  { const fs=f*0.75, h=fs*1.3;
    for(const c of CL){ const w=TW(c.txt,fs), b=c.box, cy=(b.y0+b.y1)/2, cx=(b.x0+b.x1)/2, others=OB.filter(o=>o!==b);
      const cand=[...(w<=b.x1-b.x0&&(!IN||h<=b.y1-b.y0+2)?[[cx,cy,'middle']]:[]),...(IN?[]:[[b.x1+4,cy,'start'],[b.x0-4,cy,'end'],[cx,b.y0-4-h/2,'middle'],[cx,b.y1+4+h/2,'middle']])];
      let pick=null; for(const [x,y,an] of cand){ const x0=an==='middle'?x-w/2:an==='end'?x-w:x, bx={x0,x1:x0+w,y0:y-h/2,y1:y+h/2}; if(!hit(bx,LBL)&&!hit(bx,others)){ pick=[x,y,an,bx]; break; } }
      if(!pick){ MISS.add(CL.indexOf(c)); continue; }   /* no clear spot: written under the drawing */
      LBL.push(pick[3]); lab(pick[0],pick[1]+fs*0.35,pick[2],fs,c.txt,w,'#1E2A47'); } }
  { const fs=f*0.8, h=fs*1.3;
    for(const d of DL){ const w=TW(d.txt,fs), vert=Math.abs(d.y2-d.y1)>Math.abs(d.x2-d.x1); let pick=null;
      for(const t of [0.5,0.3,0.7,0.15,0.85]){ const mx=d.x1+(d.x2-d.x1)*t, my=d.y1+(d.y2-d.y1)*t;
        for(const sd of [1,-1]){ const bx=vert?(sd>0?{x0:mx+3,x1:mx+3+w,y0:my-h/2,y1:my+h/2}:{x0:mx-3-w,x1:mx-3,y0:my-h/2,y1:my+h/2}):(sd>0?{x0:mx-w/2,x1:mx+w/2,y0:my-h-1,y1:my-1}:{x0:mx-w/2,x1:mx+w/2,y0:my+1,y1:my+h+1});
          if(!hit(bx,LBL)&&!hit(bx,OB)&&(!IN||d.ci==null||!BB||(bx.x0>=BB.x0&&bx.x1<=BB.x1&&bx.y0>=BB.y0&&bx.y1<=BB.y1))){ pick=bx; break; } } if(pick) break; }
      if(!pick){ if(d.ci!=null) MISS.add(d.ci); continue; }   /* no clear spot: the dimension is left out of the drawing and written under it */
      dline(d); LBL.push(pick); lab(pick.x0,(pick.y0+pick.y1)/2+fs*0.35,'start',fs,d.txt,w,C); } }
  const more=[...MISS].sort((p,q)=>p-q).map(i=>'Core '+list[i]).map(t=>!IN?t:t.replace(/, 0\.[0-2] and 0\.[0-2] m to the outer walls$/,', against two outer walls').replace(/, 0\.[0-2] and ([\d.]+) m to the outer walls$/,', against one outer wall, $1 m from the other').replace(/, ([\d.]+) and 0\.[0-2] m to the outer walls$/,', $1 m from one outer wall, against the other'));   /* size, then the offsets */
  return {svg:out.join(''),pts,cores:list,stepTxt,more}; }
function plan(st,o){ o=o||{}; return render([st],Object.assign({},o,{plan:true,labels:false,exploded:false,t:0})); }
BD.f1mass={render,legend,colour,fromRooms,NAME,plan,plantLines,planExtras};
})();

 
(function(){ const BD=window.BD=window.BD||{}; if(!BD.f1mass) return;
  const UC={'homes':'#EADFC3','shops and food':'#C8DCCF','offices and business':'#D5DCEA','industry and warehouses':'#ABA59C','schools, health, community':'#CFC4DA','other':'#E4E0D8'};
  const light=(hx,k)=>'#'+[1,3,5].map(i=>{ const c=parseInt(hx.slice(i,i+2),16); return Math.round(c+(255-c)*k).toString(16).padStart(2,'0'); }).join('');
  BD.f1mass.useRoofs=(list,roof)=>!Array.isArray(list)||!Array.isArray(roof)?list:list.map((b,i)=>{ const r=roof[i]; return r&&UC[r[0]]?Object.assign({},b,{roof:light(UC[r[0]],r[1]==='rec'?0.3:0.72)}):b; });
})();
