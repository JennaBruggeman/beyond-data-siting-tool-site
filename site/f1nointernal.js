 
(function(){
const BD=window.BD=window.BD||{};
const ID='(?:[a-z][a-z0-9]*(?:_[A-Za-z0-9]+)+|[a-z]+[A-Z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)*|[a-z]+[0-9]+[a-z0-9]*)';
const QUICK=/register|\b[a-z][a-z0-9]*_[a-z0-9]*[A-Z0-9]|\b[a-z]+[A-Z][A-Za-z0-9]*_/;
const REG=new RegExp('\\b(?:the\\s+)?registers?\\s*(?:ids?\\s*)?:?\\s*'+ID+'(?:\\s*(?:,|and|&)\\s*'+ID+')*','g');    
const REGWORD=/\b(?:the\s+)?registers?\s*(?:ids?)?\s*:\s*/g;    
const BARE=/\b(?:arch|src|r|van|edm|typ)_[A-Za-z0-9_*]+|\b(?:HUB|POOL|CAS|UI|CODE|ARTS?)-\d+[a-z]?\b|\/\*[^*]*\*\/|\b[a-z]+[A-Z][A-Za-z0-9]*_[A-Za-z0-9_]+\b/g;    
const REG1=/\b(?:the\s+)?registers?\s*:?\s*[a-z]+(?=\s*(?:[),;:]|$))/g;    
const FILE=/\b(?:tool\/|data\/|register\/)?[\w\/-]+\.(?:json|js|py|md)\b/g, SWEEP=/\b(?:verification\s+)?sweep\s+M\d+[a-z0-9]*(?:,\s*\d{1,2} (?:Oct|Nov|Dec) 2026)?/g;    
const QUICK2=/\b(?:van|edm|arch|typ|src)_[A-Za-z0-9]|\b(?:HUB|POOL|CAS|UI|CODE|ARTS?)-\d|\/\*|register|\.(?:json|js|py|md)\b|sweep\s+M\d/;
function clean(t){ if(!QUICK.test(t)&&!QUICK2.test(t)) return t; let s=t.replace(REG,'').replace(REG1,'').replace(BARE,'').replace(FILE,'').replace(SWEEP,'');
  s=s.replace(/\(([^()]*)\)/g,(m,inner)=>{ const parts=inner.split(/\s*;\s*/).map(p=>p.replace(/\bregisters?\b\s*:?\s*(?:texts?\s+only|ids?)?/gi,'').trim()).filter(p=>p&&!/^[,;:·.\s]*$/.test(p)); return parts.length?'('+parts.join('; ')+')':''; });
  s=s.replace(REGWORD,'');
  for(let k=0;k<2;k++) s=s.replace(/\(\s*[,;:]\s*/g,'(').replace(/\s*[,;:]\s*\)/g,')').replace(/\(\s*\)/g,'').replace(/([,;])\s*([,;.])/g,'$2').replace(/\s+([,.;:)])/g,'$1').replace(/ {2,}/g,' ');
  return s; }
const SKIP=/^(SCRIPT|STYLE|TEXTAREA|INPUT|NOSCRIPT)$/;
function walk(root){ if(!root) return; if(root.nodeType===3){ const v=root.nodeValue; if(v&&(QUICK.test(v)||QUICK2.test(v))){ const c=clean(v); if(c!==v) root.nodeValue=c; } return; }
  if(root.nodeType!==1&&root.nodeType!==11) return; if(root.nodeType===1&&SKIP.test(root.nodeName)) return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode&&SKIP.test(n.parentNode.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}); let n; while((n=w.nextNode())){ const v=n.nodeValue; if(v&&(QUICK.test(v)||QUICK2.test(v))){ const c=clean(v); if(c!==v) n.nodeValue=c; } } }
let Q=new Set(), raf=0; const flush=()=>{ raf=0; const L=[...Q]; Q.clear(); L.forEach(walk); };
function start(){ walk(document.body); new MutationObserver(ms=>{ for(const m of ms){ if(m.type==='characterData') Q.add(m.target); else m.addedNodes.forEach(n=>Q.add(n)); } if(!raf) raf=requestAnimationFrame(flush); }).observe(document.body,{childList:true,subtree:true,characterData:true}); }
if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
 
addEventListener('beforeprint',()=>{ flush(); walk(document.body); });
BD.noInternal=clean;
})();
