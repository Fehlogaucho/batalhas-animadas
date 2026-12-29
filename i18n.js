// Idiomas do jogo. O jogo continua escrito em português: este arquivo traduz na hora de mostrar (página, atributos e canvas).
// Dicionários em lang/<código>.js, um por página: I18N.add('en',{'texto em português':'text'}). {0}, {1}... são partes que variam.
// Texto sem tradução aparece em português e entra em I18N.miss.
const I18N=(()=>{
const NOMES={pt:'Português (Brasil)',en:'English',es:'Español',zh:'中文（简体）',fr:'Français',it:'Italiano',de:'Deutsch',ru:'Русский'};
const LOC={pt:'pt-BR',en:'en-US',es:'es-ES',zh:'zh-CN',fr:'fr-FR',it:'it-IT',de:'de-DE',ru:'ru-RU'},E={en:' and ',es:' y ',zh:'、',fr:' et ',it:' e ',de:' und ',ru:' и '};
const dic={},tpl={},ouv=[],miss=new Set();let lang='pt',cache=new Map(),pedido=0;
const base=(document.currentScript?.src||'').replace(/i18n\.js.*$/,'');
const letra=/\p{L}/u,maius=s=>s[0].toUpperCase()+s.slice(1);
function add(l,o){dic[l]=new Map(Object.entries(o));tpl[l]=[...dic[l]].filter(([k])=>/\{\d\}/.test(k)).map(([k,v])=>{const ids=[];const re=k.split(/\{(\d)\}/).map((p,i)=>i%2?(ids.push(+p),'([\\s\\S]*?)'):p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('');return{re:new RegExp('^'+re+'$'),ids,v,n:k.replace(/\{\d\}/g,'').length}}).sort((a,b)=>b.n-a.n)}
// devolve a tradução ou null
function acha(s,f=0){if(!s||!letra.test(s))return s;const D=dic[lang];let v=D.get(s);if(v!==undefined)return v;
 v=D.get(s[0].toLowerCase()+s.slice(1))??D.get(maius(s));if(v!==undefined)return maius(v);if(f>4)return null;
 for(const t of tpl[lang]){const m=s.match(t.re);if(!m)continue;const g=[];t.ids.forEach((id,i)=>g[id]=parte(m[i+1],f+1));return t.v.replace(/\{(\d)\}/g,(_,i)=>g[i]??'')}
 for(const[sep,j]of[[' · ',' · '],[/(?<=[.!?]) /,lang=='zh'?'':' '],[': ',lang=='zh'?'：':': '],[/, | e /,0]]){const p=s.split(sep);if(p.length<2)continue;const q=p.map(x=>acha(x,f+1)??(/[^.]\.$/.test(x)?(v=acha(x.slice(0,-1),f+1))&&v+(lang=='zh'?'。':'.'):null));if(q.some(x=>x===null))continue;
  if(j!==0)return q.join(j);const w=lang=='zh'?'、':', ';return / e [^,]*$/.test(s)?q.slice(0,-1).join(w)+E[lang]+q[q.length-1]:q.join(w)}
 return null}
function parte(s,f){const a=s.match(/^\s*/)[0],b=s.trim();return b?a+(acha(b,f)??b)+(/\s$/.test(s)?' ':''):s}
function tr(s){if(lang=='pt'||typeof s!='string'||!letra.test(s)||!dic[lang])return s;let v=cache.get(s);if(v!==undefined)return v;
 const c=s.replace(/\s+/g,' ').trim(),r=acha(c);if(r===null){miss.add(c);v=s}else v=(/^\s/.test(s)?' ':'')+r+(/\s$/.test(s)?' ':'');if(cache.size>4000)cache.clear();cache.set(s,v);return v}

// ---------- página ----------
const T=new WeakMap(),AT=['aria-label','alt','title','aria-valuetext','placeholder'],fora=n=>n.closest?.('script,style,[data-nt]');
function texto(n){const r=T.get(n),o=r&&r.o===n.data?r.p:n.data,v=tr(o);if(r||v!==o)T.set(n,{p:o,o:v});if(v!==n.data)n.data=v}
function atrib(e,a){const x=e.getAttribute(a);if(!x)return;let m=T.get(e);if(!m)T.set(e,m={});const r=m[a],p=r&&r.o===x?r.p:x,v=tr(p);m[a]={p,o:v};if(v!==x)e.setAttribute(a,v)}
function anda(n){if(n.nodeType==3){if(n.parentElement&&!fora(n.parentElement))texto(n);return}if(n.nodeType!=1||fora(n))return;
 for(const e of[n,...n.querySelectorAll('[aria-label],[alt],[title],[aria-valuetext],[placeholder]')])if(!fora(e))for(const a of AT)if(e.hasAttribute(a))atrib(e,a);
 const w=document.createTreeWalker(n,4);let t;while(t=w.nextNode())if(!fora(t.parentElement))texto(t)}
new MutationObserver(l=>{if(lang=='pt')return;for(const m of l){if(m.type=='childList')m.addedNodes.forEach(anda);else if(m.type=='attributes'){if(!fora(m.target))atrib(m.target,m.attributeName)}else if(m.target.parentElement&&!fora(m.target.parentElement))texto(m.target)}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT});

// ---------- canvas e números ----------
const C=CanvasRenderingContext2D.prototype;for(const k of['fillText','strokeText','measureText']){const f=C[k];C[k]=function(t,...a){return f.call(this,lang=='pt'?t:tr(t),...a)}}
const tl=Number.prototype.toLocaleString;Number.prototype.toLocaleString=function(l,o){return tl.call(this,l=='pt-BR'?LOC[lang]:l,o)};
// quebra uma fala em duas partes parecidas; o chinês não usa espaço
function parte2(q){const m=q.length/2;let k=-1;for(let i=1;i<q.length-1;i++)if((q[i]==' '||/[，。！？]/.test(q[i]))&&(k<0||Math.abs(i-m)<Math.abs(k-m)))k=i;return k<0?(lang=='zh'?[q.slice(0,Math.ceil(m)),q.slice(Math.ceil(m))]:[q]):[q.slice(0,k+1).trim(),q.slice(k+1).trim()]}

// ---------- troca de idioma ----------
function aplica(l){lang=l;cache.clear();document.documentElement.lang=LOC[l];if(document.body)anda(document.body);document.querySelectorAll('select[data-idioma]').forEach(s=>s.value=l);for(const f of ouv)f(l)}
function muda(l,grava=true){if(!NOMES[l])return;const id=++pedido;if(grava)try{localStorage.setItem('idioma',l)}catch{}if(l=='pt'||dic[l])return aplica(l);
 const s=document.createElement('script');s.src=base+'lang/'+l+'.js';s.onload=()=>{if(id==pedido)aplica(l)};s.onerror=()=>{s.remove();if(id==pedido)document.querySelectorAll('select[data-idioma]').forEach(s=>s.value=lang)};document.head.append(s)}
function inicial(){try{const g=localStorage.getItem('idioma');if(NOMES[g])return g}catch{}for(const n of navigator.languages||[navigator.language]){const c=(n||'').slice(0,2).toLowerCase();if(NOMES[c])return c}return'en'}
function seletor(onde){const b=document.createElement('label');b.className='idi';b.dataset.nt='';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3q5 4 5 9t-5 9M12 3Q7 7 7 12t5 9"/></svg>';
 const s=document.createElement('select');s.dataset.idioma='';s.setAttribute('aria-label','Idioma / Language');for(const k in NOMES)s.add(new Option(NOMES[k],k));s.value=lang;s.onchange=()=>muda(s.value);b.append(s);onde.append(b)}
const css=document.createElement('style');css.textContent='.idi{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:99px;background:#0007;box-shadow:inset 0 0 0 1.5px #ffe0b855;pointer-events:auto;font-weight:700}.idi svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.700;flex:none}.idi select{appearance:none;-webkit-appearance:none;background:none;border:0;color:inherit;font:inherit;font-size:16px;min-height:44px;padding:0 4px;cursor:pointer;outline-offset:6px}.idi option{color:#1d1608;background:#fbeedd}:lang(zh) h1,:lang(zh) h2,:lang(zh) h3{line-height:1.2}';document.head.append(css);
const ini=inicial();if(ini!='pt')muda(ini,false);
return{add,tr,muda,seletor,parte2,miss,on:f=>ouv.push(f),get lang(){return lang}}})();
window.I18N=I18N;
