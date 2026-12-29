// Modal da batalha: contexto no centro, um lado à esquerda, o outro à direita, e as opções "Veja como foi" e "Escolha um lado".
import {LADOS} from './lados-dados.js';
export function makeLados(A){
const{$,C}=A,R=$('lados');let b=null,volta=null;
const XIS='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>';
function painel(l){const d=LADOS[b.id]?.[l],g=C.filter(c=>c.r[b.id]?.[0]===l&&!c.inv),k=A.duelo[b.id]?.[l==='a'?0:1],m=g.find(c=>c.r[b.id][2]===k)||g[0],o=g.filter(c=>c!==m),foto=c=>`art/c_${b.id}_${c.r[b.id][2]}.webp`;
 return`<section class="ban ${l}" aria-labelledby="ld_${l}"><div class="pano"><h3 id="ld_${l}">${b[l]}</h3>
 ${m?`<button class="chefe" data-c="${m.id}"><img src="${foto(m)}" alt="" width="96" height="96"><span><b>${m.n}</b>${m.r[b.id][1]}</span></button>`:''}
 ${o.length?`<div class="mais">${o.map(c=>`<button data-c="${c.id}" title="${c.n}" aria-label="${c.n}"><img src="${foto(c)}" alt="" width="48" height="48"></button>`).join('')}</div><p class="nomes" data-nt>${o.map(c=>c.n).join(', ')}</p>`:''}
 <h4>Exército</h4><p class="num">${b['f'+l]}</p>${d?`<p>${d[0]}</p><h4>Pontos fortes</h4><ul>${d.slice(1).map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
 <button class="pill vou" data-modo="${l==='a'?0:1}" aria-describedby="ld_${l}">Comandar este lado</button></div></section>`}
function abrir(x,de){b=x;volta=de||document.activeElement;const ok=b.st==='pronta';
 R.innerHTML=`<div class="fundo" data-x></div><article role="dialog" aria-modal="true" aria-labelledby="ldN" tabindex="-1"><button class="x" data-x aria-label="Fechar">${XIS}</button>
 <div class="meio"><img class="cena" src="art/h_${b.id}.webp" alt=""><h2 id="ldN">${b.n.replace(/, \d+$/,'')}</h2><p class="q">${b.data[0].toUpperCase()+b.data.slice(1)} · ${b.l}</p><p class="ctx">${LADOS[b.id]?.ctx||b.t}</p>
 ${ok?`<div class="ops"><button class="pill ghost" data-modo="2">Veja como foi</button><button class="pill" data-esc>Escolha um lado</button></div>
 <div class="qual"><p>De que lado você fica?</p><button class="pill ghost" data-volta>Voltar</button></div>`:`<span class="st">${b.st==='criando'?'Esta batalha está sendo criada':'Batalha futura, ainda não criada'}</span>`}</div>
 ${painel('a')}${painel('b')}</article>`;
 R.classList.remove('esc');R.hidden=false;R.querySelector('article').focus({preventScroll:true});A.snd.hit()}
function fechar(semFoco){if(R.hidden)return;R.hidden=true;R.innerHTML='';if(!semFoco)volta?.focus?.({preventScroll:true})}
function escolher(v){R.classList.toggle('esc',v);A.snd.hit();const e=R.querySelector(v?'.ban.a .vou':'[data-esc]');e.focus({preventScroll:true});
 // no celular os dois lados ficam abaixo do texto
 const a=R.querySelector('article');if(a.scrollHeight>a.clientHeight+4)a.scrollTo({top:v?R.querySelector('.qual').offsetTop-14:0,behavior:A.calmo()?'auto':'smooth'})}
R.onclick=e=>{const t=e.target;if(t.closest('[data-x]'))return fechar();if(t.closest('[data-esc]'))return escolher(true);if(t.closest('[data-volta]'))return escolher(false);
 const m=t.closest('[data-modo]');if(m){const x=b,k=+m.dataset.modo;fechar(true);return A.run(x,k)}
 const c=t.closest('[data-c]');if(c)A.ficha(c.dataset.c,b.id,c)};
return{abrir,fechar,
 tecla(e){if(R.hidden)return false;if(e.key==='Escape')R.classList.contains('esc')?escolher(false):fechar();
  else if(e.key==='Tab'){const l=[...R.querySelectorAll('button')].filter(x=>x.offsetParent),a=document.activeElement,i=l.indexOf(a);if(e.shiftKey?i<=0:i===l.length-1||!R.contains(a)){e.preventDefault();(e.shiftKey?l.at(-1):l[0]).focus()}}return true}}
}
