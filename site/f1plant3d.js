 
(function(){
'use strict';
const BD=window.BD=window.BD||{};
const INK='#1E2A47', INK2='#4A5672', YARD='#E6E3DC', EQ='#C9CDD3', EQS='#9AA0A8', EQT='#B4B9C1', FONT='IBM Plex Sans,system-ui,sans-serif';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n0=v=>Math.round(+v||0).toLocaleString('en-CA');
const kindOf=q=>q.kind||(/generator/i.test(q.name||'')||/^[gh]\d/i.test(q.id||'')?'gen':/transformer|kVA/i.test(q.name||'')||/^t\d/i.test(q.id||'')?'pad':/chiller/i.test(q.name||'')||/^c\d/i.test(q.id||'')?'chiller':/dry/i.test(q.name||'')?'dry':'other');
const kw=q=>{ const m=String(q.name||'').match(/([\d,]+)\s*kW/); return m?+m[1].replace(/,/g,''):null; };
 
function height(q){ if(+q.heightM>0) return {h:+q.heightM,src:'plan'}; const S=BD.kit&&BD.kit.SPEC||null, k=kindOf(q), p=kw(q), hub=/^h\d/i.test(q.id||'')||/refuge|hub/i.test(q.name||'');
  const H=(key,fb)=>S&&S[key]&&S[key].H?S[key].H:fb;
  if(k==='gen'&&hub&&(p==null||p<=100)) return {h:H('genset80',1.651),src:'Rehlko KD80 enclosure'};
  if(k==='gen'&&p!=null&&p>=1900) return {h:H('genset',4.777),src:'Rehlko KD2000 enclosure'};
  if(k==='pad'&&/2,?500\s*kVA/i.test(q.name||'')) return {h:H('transformer',1.854),src:'Eaton 2,500 kVA cabinet'};
  if(k==='chiller') return {h:H('chill',2.896),src:'Vertiv Liebert AFC'};
  if(k==='dry') return {h:H('dry',2.883),src:'EVAPCO eco-Air'};
  return {h:0,src:null}; }
function render(P,o){ o=o||{}; const U=(P.plant||[]).filter(q=>q&&!q.roof&&Array.isArray(q.rect)); if(!U.length) return '';
  const run=o.run, gens=U.filter(q=>kindOf(q)==='gen'&&!/^h\d/i.test(q.id||'')), spareIds=new Set(run!=null?gens.slice(run).map(q=>q.id):[]);
  const C=0.866, S=0.5, k=o.k||6, pr=(u,v,z)=>[(u-v)*C*k,(u+v)*S*k-z*k]; let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9; const B=(x,y)=>{ X0=Math.min(X0,x); X1=Math.max(X1,x); Y0=Math.min(Y0,y); Y1=Math.max(Y1,y); };
  const poly=(pts,f,st,extra)=>{ const q=pts.map(p=>pr(...p)); q.forEach(p=>B(p[0],p[1])); return `<polygon points="${q.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="${f}" stroke="${st||'none'}" stroke-width="0.8"${extra||''}/>`; };
  const out=[], flat=[];
  for(const R of ((P.yard&&P.yard.rings)||[])) out.push(poly(R.map(p=>[p[0],p[1],0]),YARD,'#C9C3B6'));
  U.slice().sort((a,b)=>(a.rect[0]+a.rect[2])-(b.rect[0]+b.rect[2])).forEach(q=>{ const [u0,u1,v0,v1]=q.rect, Hh=height(q), h=Hh.h, sp=spareIds.has(q.id), z1=Math.max(h,0.05);
    if(!h) flat.push(q);
    const ga=sp?' stroke-dasharray="3 2"':'', f=c=>sp?'#FFFFFF':c, s=sp?INK2:'rgba(30,42,71,.45)';
    out.push(poly([[u1,v0,0],[u1,v1,0],[u1,v1,z1],[u1,v0,z1]],f(EQS),s,ga)+poly([[u0,v1,0],[u1,v1,0],[u1,v1,z1],[u0,v1,z1]],f(EQT),s,ga)+poly([[u0,v0,z1],[u1,v0,z1],[u1,v1,z1],[u0,v1,z1]],f(EQ),s,ga)); });
   
  const by={}; U.forEach(q=>{ const kk=kindOf(q)+(/^h\d/i.test(q.id||'')?'h':''); (by[kk]=by[kk]||[]).push(q); });
  const NM={gen:['generator','generators'],genh:['hub generator (72 h)','hub generators (72 h)'],pad:['transformer pad','transformer pads'],chiller:['chiller','chillers'],dry:['dry cooler','dry coolers'],other:['other unit','other units']};
  const lines=Object.entries(by).map(([kk,L])=>{ const nm=NM[kk]||[kk,kk+'s'], n=L.length, p=kw(L[0]), sz=p?(p>=1000?(p/1000).toLocaleString('en-CA')+' MW':n0(p)+' kW'):null, sp=L.filter(q=>spareIds.has(q.id)).length;
    return `${n} ${n===1?nm[0]:nm[1]}${sz?`, ${sz} each`:''}${kk==='gen'&&run!=null?` (${n-sp} running, ${sp} spare)`:''}`; });
  const fs=o.fs||13, pad=10, lx=X1+fs*1.6, ly0=Y0+fs*1.2, NOTE=['Spare units in outline.','Heights: the layout’s plant record,','else the makers’ enclosures.',...(flat.length?[`${flat.length} drawn as footprint only: no sourced height.`]:[]),...(o.yardTxt?['Plant yard, '+o.yardTxt]:[])], wTxt=Math.max(...lines.map(t=>t.length*fs*0.55),...NOTE.map(t=>t.length*fs*0.92*0.52),30*fs*0.55);    
  const lab=lines.map((t,i)=>`<text x="${lx.toFixed(1)}" y="${(ly0+i*fs*1.5).toFixed(1)}" font-size="${fs}" fill="${INK}" font-family="${FONT}"${i===0?' font-weight="600"':''}>${esc(t)}</text>`).join('')
    +NOTE.map((t,i)=>`<text x="${lx.toFixed(1)}" y="${(ly0+lines.length*fs*1.5+fs*0.4+i*fs*1.25).toFixed(1)}" font-size="${fs*0.92}" fill="${INK2}" font-family="${FONT}">${esc(t)}</text>`).join('');
  if(o.narrow){ const note=['Spare units in outline. Heights: the layout’s plant record, else the makers’ enclosures.',flat.length?`${flat.length} drawn as footprint only: no sourced height.`:'',o.yardTxt?`Plant yard, ${o.yardTxt}`:''].filter(Boolean);    
    return `<svg viewBox="${(X0-pad).toFixed(0)} ${(Y0-pad).toFixed(0)} ${(X1-X0+2*pad).toFixed(0)} ${(Y1-Y0+2*pad).toFixed(0)}" width="100%" style="display:block;max-width:${Math.round(X1-X0+2*pad)*1.6}px" role="img" aria-label="The layout’s plant equipment in 3D at real size, as placed in its yard; spare units in outline">${out.join('')}</svg><div style="margin:10px 0 0;font-size:14px;color:${INK}">${lines.map((t,i)=>`<div${i===0?' style="font-weight:600"':''}>${esc(t)}</div>`).join('')}${note.map(t=>`<div style="font-size:13px;color:${INK2};margin-top:4px">${esc(t)}</div>`).join('')}</div>`; }
  const W=lx+wTxt-X0+pad, Hh=Math.max(Y1-Y0, lines.length*fs*1.5+fs*1.4+NOTE.length*fs*1.25)+2*pad;
  return `<svg viewBox="${(X0-pad).toFixed(0)} ${(Y0-pad).toFixed(0)} ${W.toFixed(0)} ${Hh.toFixed(0)}" width="100%" style="display:block;max-width:${Math.round(W)}px" role="img" aria-label="The layout’s plant equipment in 3D at real size, as placed in its yard; spare units in outline" font-family="${FONT}">${out.join('')}${lab}</svg>`; }
BD.f1plant3d={render,height,kindOf};
})();
