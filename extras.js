// Telas de escolha por comandante e por idade, ficha biográfica e configurações.
export function makeExtras(A){
const{$,ALL,ERAS,eraDe,C}=A,XIS='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>',LUPA='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>';
const bat=id=>ALL.find(b=>b.id===id),nb=b=>b.n.replace(/, \d+$/,'')+(/^poitiers/.test(b.id)?' '+b.ano:''),limpa=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ı/g,'i');
const foto=(c,b)=>`art/c_${b}_${c.r[b][2]}.webp`,ult=c=>Object.keys(c.r).at(-1),lado=(c,b)=>c.r[b][0];
const fecha=t=>`<button class="x" data-fecha aria-label="Fechar ${t}">${XIS}</button>`;
let aberta=null,volta=null,modo='tempo',busca='';
/* ---------- abrir e fechar ---------- */
function abrir(id,de){if(aberta&&aberta!==id)$(aberta).hidden=true;aberta=id;volta=de||null;A.abriu();TELA[id]();const e=$(id);e.hidden=false;e.scrollTop=0;e.querySelector('[data-fecha]').focus({preventScroll:true});A.snd.hit()}
function fechar(semFoco){if(!aberta)return;$(aberta).hidden=true;aberta=null;A.fechou();if(!semFoco)volta?.focus?.({preventScroll:true})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-abrir]');if(b)abrir(b.dataset.abrir,b)});
/* ---------- comandantes ---------- */
const indice=new Map(C.map(c=>[c,limpa([c.n,c.o,c.d,c.nasc,c.inv?'inventado':'',...Object.entries(c.r).flatMap(([b,r])=>[r[1],nb(bat(b)),bat(b).l,bat(b)[r[0]],ERAS.find(x=>x[0]===eraDe(bat(b).ano))[1]])].join(' '))]));
const carta=(c,b,porBatalha)=>`<button class="cmd ${lado(c,b)}" data-c="${c.id}" data-b="${b}"><img src="${foto(c,b)}" alt="" loading="lazy" width="96" height="96"><b>${c.n}</b><span>${porBatalha?c.r[b][1]:c.d}</span>${c.inv?'<i>Inventado</i>':''}</button>`;
const doDe=(b,l)=>C.filter(c=>c.r[b]&&(!l||lado(c,b)===l));
function lista(){const alvo=$('achados'),t=limpa(busca.trim());let h='';
 if(t){const p=t.split(/\s+/),nome=c=>limpa(c.n).includes(t)?0:1,r=C.filter(c=>p.every(w=>indice.get(c).includes(w))).sort((a,b)=>nome(a)-nome(b)||a.s-b.s);
  h=r.length?`<h3>${r.length===1?'1 comandante':r.length+' comandantes'}</h3><div class="grade">${r.map(c=>carta(c,ult(c),true)).join('')}</div>`:`<p class="nada">Nenhum comandante encontrado. Tente um nome, um povo ou uma batalha, como "Cartago" ou "Zama".</p>`}
 else if(modo==='tempo')for(const e of ERAS){const r=C.filter(c=>!c.inv&&Object.keys(c.r).some(b=>eraDe(bat(b).ano)===e[0])).sort((a,b)=>a.s-b.s);if(r.length)h+=`<h3>${e[1]}<small>${r.length} comandantes</small></h3><div class="grade">${r.map(c=>carta(c,ult(c))).join('')}</div>`}
 else for(const b of ALL){const r=doDe(b.id);if(r.length)h+=`<h3>${b.n.replace(/, \d+$/,'')}<small>${A.ano(b.ano)}</small></h3>${['a','b'].map(l=>`<h4 class="${l}">${b[l]}</h4><div class="grade">${doDe(b.id,l).map(c=>carta(c,b.id,true)).join('')}</div>`).join('')}`}
 alvo.innerHTML=h}
function telaGente(){busca='';$('gente').innerHTML=`${fecha('comandantes')}<div class="miolo"><h2>Comandantes</h2>${window.I18N&&I18N.lang!=='pt'?'<p class="sub">As biografias ainda estão em português.</p>':''}<label class="busca">${LUPA}<input id="q" type="search" placeholder="Nome, povo ou batalha" aria-label="Buscar comandante" autocomplete="off" enterkeyhint="search"></label>
 <div class="abas" role="group" aria-label="Organizar por"><button data-modo="tempo" aria-pressed="${modo==='tempo'}">Linha do tempo</button><button data-modo="batalha" aria-pressed="${modo==='batalha'}">Por batalha</button></div><div id="achados" aria-live="polite"></div></div>`;
 $('q').oninput=e=>{busca=e.target.value;$('gente').classList.toggle('buscando',!!busca.trim());lista()};$('gente').classList.remove('buscando');lista()}
$('gente').onclick=e=>{const t=e.target;if(t.closest('[data-fecha]'))return fechar();const m=t.closest('[data-modo]');if(m){modo=m.dataset.modo;for(const x of $('gente').querySelectorAll('[data-modo]'))x.setAttribute('aria-pressed',x===m);lista();return}
 const c=t.closest('[data-c]');if(c)ficha(c.dataset.c,c.dataset.b,c)};
/* ---------- ficha ---------- */
let deF=null;
function ficha(id,b,de){const c=C.find(x=>x.id===id);b=c.r[b]?b:ult(c);if(de)deF=de;const bs=Object.keys(c.r),B=$('bio'),l=lado(c,b);
 B.innerHTML=`<div class="fundo" data-fecha></div><article class="${l}" tabindex="-1" aria-labelledby="bioN"><button class="x" data-fecha aria-label="Fechar ficha">${XIS}</button><header><img src="${foto(c,b)}" alt="Retrato ilustrado de ${c.n}" width="300" height="300"><div><h2 id="bioN">${c.n}</h2><p>${c.d}</p><p>${c.o}</p></div></header>
 <div class="corpo">${c.inv?'<p class="aviso">Personagem inventado para o jogo</p>':''}
 <h3>${c.inv?'Quem é':'Nascimento'}</h3><p>${c.nasc}</p><h3>${c.inv?'O que representa':'Crescimento'}</h3><p>${c.cres}</p>
 ${c.m.length?`<h3>Marcos da vida</h3><ol class="vida">${c.m.map(([q,t])=>`<li><b>${q}</b>${t}</li>`).join('')}</ol>`:''}
 ${bs.map(k=>`<section class="lutou ${lado(c,k)}"><h3>${c.inv?'Na batalha':'Como foi parar'} ${/^(canas|salamina|aljubarrota|constantinopla|gaugamela|zama|alesia|guararapes|poitiers732|sekigahara|tuiuti|waterloo)$/.test(k)?'em '+nb(bat(k)):nb(bat(k))}</h3><p class="fn">${c.r[k][1]} · ${bat(k)[lado(c,k)]}</p><p>${c.como[k]}</p><div class="vai"><button class="pill" data-joga="${k}">Entrar na batalha</button><button class="pill ghost" data-mapa="${k}">Ver no mapa</button></div></section>`).join('')}
 ${c.fim?`<h3>Depois</h3><p>${c.fim}</p>`:''}
 <p class="nota">O retrato é uma interpretação do jogo. ${c.inv?'':'Fontes antigas divergem, e datas com "c." são aproximadas.'}</p></div></article>`;
 A.abriu();B.hidden=false;B.querySelector('article').scrollTop=0;B.querySelector('article').focus({preventScroll:true});A.snd.hit()}
function fechaFicha(semFoco){$('bio').hidden=true;if(!aberta)A.fechou();if(!semFoco)deF?.focus?.({preventScroll:true})}
$('bio').onclick=e=>{const t=e.target,j=t.closest('[data-joga]'),m=t.closest('[data-mapa]');if(t.closest('[data-fecha]'))return fechaFicha();if(j||m){const b=bat((j||m).dataset[j?'joga':'mapa']);fechaFicha(true);fechar(true);A.closeDos();A.irPara(b);if(j)A.run(b)}};
const fila=b=>{const r=[...doDe(b.id,'a'),...doDe(b.id,'b')];return r.length?`<h3 class="tf">Quem comandou</h3><div class="fila">${r.map(c=>carta(c,b.id,true)).join('')}</div>`:''};
/* ---------- idades ---------- */
let sel=new Set();
const CAPA={antiga:'zama',media:'constantinopla',moderna:'guararapes',contemporanea:'waterloo'};
const visiveis=id=>ALL.filter(b=>eraDe(b.ano)===id&&(A.cfg.futuras||b.st==='pronta'));
function telaIdades(){sel=new Set(A.idades);$('idades').innerHTML=`${fecha('idades')}<div class="miolo"><h2>Idades</h2><p class="sub">Escolha uma ou mais. O mapa mostra só as batalhas delas.</p><div class="eras">${ERAS.map(([id,n,,,t])=>{const v=visiveis(id),p=v.filter(b=>b.st==='pronta').length;return`<button data-e="${id}" aria-pressed="false" ${v.length?'':'disabled'}><img src="art/h_${CAPA[id]}.webp" alt=""><span><b>${n}</b>${t}<small>${v.length?`${v.length===1?'1 batalha':v.length+' batalhas'}, ${p===0?'nenhuma pronta':p===1?'1 pronta':p+' prontas'}`:'Só batalhas futuras, ocultas nas configurações'}</small></span><i></i></button>`}).join('')}</div></div><div class="pe"><button class="pill" id="verM"></button></div>`;marca()}
function marca(){for(const b of $('idades').querySelectorAll('[data-e]'))b.setAttribute('aria-pressed',sel.has(b.dataset.e));const n=[...sel].reduce((s,e)=>s+visiveis(e).length,0),v=$('verM');v.disabled=!sel.size;v.textContent=sel.size?`Ver ${n===1?'1 batalha':n+' batalhas'} no mapa`:'Escolha uma idade'}
$('idades').onclick=e=>{const t=e.target;if(t.closest('[data-fecha]'))return fechar();const b=t.closest('[data-e]');if(b){sel.has(b.dataset.e)?sel.delete(b.dataset.e):sel.add(b.dataset.e);marca();A.snd.hit()}if(t.closest('#verM')){const s=[...sel];fechar(true);A.filtrar(s);A.toMap()}};
/* ---------- configurações ---------- */
const liga=(k,n,d,v)=>`<label class="op"><span><b>${n}</b>${d}</span><input type="checkbox" role="switch" data-k="${k}" ${v?'checked':''}></label>`;
const barra=(k,n,v)=>`<label class="op vol"><span><b>${n}</b></span><input type="range" min="0" max="100" step="5" data-k="${k}" value="${v}"></label>`;
const esc=(k,n,d,ops,v)=>`<div class="op esc"><span><b id="r_${k}">${n}</b>${d}</span><div class="abas" role="group" aria-labelledby="r_${k}">${ops.map(([x,t])=>`<button data-k="${k}" data-v="${x}" aria-pressed="${x===v}">${t}</button>`).join('')}</div></div>`;
function telaConfig(){const c=A.cfg,rol=$('config').scrollTop;$('config').innerHTML=`${fecha('configurações')}<div class="miolo"><h2>Configurações</h2>
 <h3>Som</h3>${liga('som','Som ligado','Música e toques do menu',A.snd.on||A.snd.pref)}${barra('amb','Volume da música',c.amb)}${barra('fx','Volume dos toques',c.fx)}
 <h3>Mapa</h3>${esc('graf','Gráficos','Use Leve se o celular esquentar',[['auto','Automático'],['alto','Alto'],['leve','Leve']],c.graf)}${liga('futuras','Batalhas futuras','Mostra também as que ainda não dá para jogar',c.futuras)}${liga('terr','Territórios da época','Pinta de vermelho e roxo os dois lados',c.terr)}${liga('nuvens','Nuvens','Sombras e nuvens sobre o mapa',c.nuvens)}
 <h3>Movimento e leitura</h3>${liga('abreSempre','Abertura sempre','Toca toda vez que o jogo abre, e não só no primeiro acesso',c.abreSempre)}${liga('calmo','Reduzir movimento','Troca as viagens da câmera por cortes',c.calmo)}${liga('brasas','Brasas no menu','Faíscas que sobem na tela inicial',c.brasas)}${esc('ritmo','Viagem pelo tempo','Quanto cada batalha fica na tela',[['calmo','Lenta'],['normal','Normal'],['rapido','Rápida']],c.ritmo)}${liga('grande','Texto maior','Aumenta fichas, dossiês e estas telas',c.grande)}
 <button class="pill ghost" id="padrao">Restaurar o padrão</button><p class="nota">Valem para o menu e o mapa. Som e gráficos de cada batalha ficam dentro dela.</p></div>`;$('config').scrollTop=rol}
$('config').onclick=e=>{const t=e.target;if(t.closest('[data-fecha]'))return fechar();const b=t.closest('button[data-k]');if(b){for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);A.salvar(b.dataset.k,b.dataset.v)}if(t.closest('#padrao')){A.restaurar();A.snd.liga(true);telaConfig();$('padrao').focus({preventScroll:true})}};
$('config').oninput=e=>{const t=e.target,k=t.dataset.k;if(k==='som')A.snd.liga(t.checked);else A.salvar(k,t.type==='range'?+t.value:t.checked)};
$('config').onchange=e=>{if(e.target.dataset.k==='fx')A.snd.hit()};
const TELA={gente:telaGente,idades:telaIdades,config:telaConfig};
return{abrir,ficha,fila,som(v){const s=document.querySelector('[data-k=som]');if(s)s.checked=v},
 tecla(e){const f=!$('bio').hidden;if(!f&&!aberta)return false;if(e.key==='Escape')f?fechaFicha():fechar();else if(e.key==='Tab'){const r=f?$('bio'):$(aberta),l=[...r.querySelectorAll('button:not(:disabled),input')].filter(x=>x.offsetParent),a=document.activeElement;if(!l.length)return true;if(e.shiftKey&&(a===l[0]||!r.contains(a))){e.preventDefault();l.at(-1).focus()}else if(!e.shiftKey&&(a===l.at(-1)||!r.contains(a))){e.preventDefault();l[0].focus()}}return true}}
}
