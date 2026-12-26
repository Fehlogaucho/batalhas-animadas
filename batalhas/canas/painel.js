// Painel da batalha: título, menu "Opções de batalha" e narração no cabeçalho. Igual em todas as batalhas.
// Painel.init recebe { titulo, lados:['Os gregos estão','Os persas estão'], est, fase, pausar, som, camera, veloc, acervo, ir }.
const Painel=(()=>{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC={luta:sv('M5 4l12 12M19 4L7 16M4 15l5 5M20 15l-5 5M6 18l-2 2M18 18l2 2'),fuga:sv('M20 12H5M11 6l-6 6 6 6'),queda:sv('M12 3v18M7 8h10'),fase:sv('M6 21V4M6 4h12l-3 4 3 4H6'),dica:sv('M12 8v.01M12 11v6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18')};
let cx=null,box=null,nar,hud,fila=[],cron=[],S0=null,ate=0,atual=null,marco=[1,1],amo=null,prox=0,abriuTocando=false,voz=false;
try{voz=localStorage.getItem('batalhas_voz')=='1'}catch{}
const fala='speechSynthesis'in window;
function dizer(t){if(!voz||!fala)return;const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';const v=speechSynthesis.getVoices().find(v=>/^pt[-_]BR/i.test(v.lang));if(v)u.voice=v;u.rate=1.05;speechSynthesis.cancel();speechSynthesis.speak(u)}
const calar=()=>{if(fala)speechSynthesis.cancel()};

// ---------- narração ----------
const RUN=/^(.+?):? (em fuga|em retirada|recuam)( para o Recife)?!?$/;
// 'Babilônios, centro' vira 'Babilônios (centro)' para não se misturar com a lista
const nome=n=>n.replace(/, (.+)$/,' ($1)'),nomes=l=>l.length==1?l[0]:l.length<4?l.slice(0,-1).join(', ')+' e '+l[l.length-1]:l.slice(0,2).join(', ')+` e mais ${l.length-2}`;
function entra(n){const S=cx.est().S,m=n.t.match(RUN),u=S.units.find(u=>u.name&&n.t.includes(u.name)),e={t:n.t,p:n.x?[n.x,n.y]:null,l:u?u.side:-1,k:'luta',v:2};
 if(/^Toque/.test(n.t)){e.k='dica';e.v=1}else if(n.t==cx.fase()){e.k='fase';e.v=4;e.l=-1;fila=fila.filter(q=>q.v>2)}
 else if(m){e.k='fuga';e.g=[nome(m[1])];e.w=m[2]=='em fuga'?'em fuga!':m[2];e.t=e.g[0]+' '+e.w;const q=fila.find(q=>q.g&&q.l==e.l);if(q){if(!q.g.includes(e.g[0]))q.g.push(e.g[0]);q.t=nomes(q.g)+' '+q.w;q.p=e.p;return}}
 else if(/caiu|morre|morto|morte|capturad|ferido/i.test(n.t)){e.k='queda';e.v=3}
 if(e.t==atual?.t||fila.some(q=>q.t==e.t))return;fila.push(e);if(fila.length>4){let i=0;fila.forEach((q,j)=>{if(q.v<fila[i].v)i=j});fila.splice(i,1)}}
const vivo=u=>u.n>0&&!u.off&&!u.broken&&!cx.oculta?.(u);
// sem acontecimento novo, o narrador comenta as baixas e o combate mais duro
function comenta(S){const L=[.5,.25,.1],W=['menos de metade','menos de um quarto','menos de um décimo'];
 for(const s of[0,1]){const f=S.c[s]/(S.n0[s]||1);let i=-1;L.forEach((v,j)=>{if(f<v&&marco[s]>v)i=j});if(i>=0){marco[s]=L[i];return{t:`${cx.lados[s]} com ${W[i]} da força`,p:null,l:s,k:'queda',v:1}}}
 let a=null,q=0;for(const u of S.units){const o=amo?.get(u.id);if(!vivo(u)||!o)continue;const d=(o-u.n)/u.n0;if(d>q){q=d;a=u}}amo=new Map(S.units.map(u=>[u.id,u.n]));if(!a||q<.03)return null;
 let b=null,d=130;for(const u of S.units)if(u.side!=a.side&&vivo(u)){const e=Math.hypot(u.cx-a.cx,u.cy-a.cy);if(e<d){d=e;b=u}}
 return{t:q>.16||!b?`Baixas pesadas: ${nome(a.name)}`:`Combate duro: ${nome(a.name)} contra ${nome(b.name)}`,p:[a.cx,a.cy],l:a.side,k:'luta',v:1}}
function mostra(e,t){atual=e;nar.className=e.k+(e.l>=0?' l'+e.l:'');void nar.offsetWidth;nar.classList.add('novo');nar.innerHTML=IC[e.k];nar.append(el('span','',e.t));
 ate=t+Math.max(2600,e.t.length*70);if(e.k!='dica'){cron.push({...e,h:$('clk').textContent});if(cron.length>60)cron.shift();dizer(e.t)}}
function tick(t){const E=cx.est(),S=E.S;hud.classList.toggle('pausada',!E.play&&!E.demo);const fora=!!(E.demo||S.wait||S.over);if($('opB').hidden!=fora)$('opB').hidden=fora;
 if(S!=S0){S0=S;fila=[];cron=[];marco=[1,1];amo=null;atual=null;prox=0;calar();nar.className='velho';nar.innerHTML=IC.fase;nar.append(el('span','','A batalha vai começar'))}
 if(E.demo){S.news.length=0;return}for(const n of S.news)entra(n);S.news.length=0;if(S.wait||S.over||!E.play||box)return;
 if(t<ate||voz&&fala&&speechSynthesis.speaking&&t<ate+4000)return;
 if(!fila.length&&t>prox){prox=t+6000;const e=comenta(S);if(e&&e.t!=atual?.t)fila.push(e)}
 if(fila.length){let i=0;fila.forEach((q,j)=>{if(q.v>fila[i].v)i=j});mostra(fila.splice(i,1)[0],t);prox=t+6000}else if(atual&&t>ate+2500)nar.classList.add('velho')}

// ---------- menu ----------
function fecha(seguir){if(!box)return;box.remove();box=null;if(seguir&&!cx.est().play)cx.pausar();$('opB').setAttribute('aria-expanded','false');$('opB').focus({preventScroll:true})}
function abre(){if(box)return fecha(abriuTocando);const E=cx.est();abriuTocando=E.play;if(E.play)cx.pausar();calar();
 box=el('div');box.id='op';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Opções de batalha');box.onclick=e=>{if(e.target==box)fecha(abriuTocando)};
 const c=el('div','cx'),x=el('button','fx');x.innerHTML=sv('M5 5l14 14M19 5L5 19');x.ariaLabel='Fechar';x.onclick=()=>fecha(abriuTocando);
 const vai=el('button','vai','Continuar a batalha'),fica=el('button','fica','Fechar e deixar pausada');vai.onclick=()=>fecha(true);fica.onclick=()=>fecha(false);
 const vl=el('div','ln'),vg=el('div','vel');vl.append(el('span','','Velocidade'),vg);for(const v of[.5,1,2,4]){const b=el('button','',(v==.5?'½':v)+'×');b.setAttribute('aria-pressed',E.speed==v);b.onclick=()=>{for(let k=0;k<4&&cx.est().speed!=v;k++)cx.veloc();[...vg.children].forEach(q=>q.setAttribute('aria-pressed',q==b))};vg.append(b)}
 const liga=(t,ler,f)=>{const b=el('button','ln');b.setAttribute('role','switch');b.setAttribute('aria-checked',ler());b.append(el('span','',t),el('span','ch'));b.onclick=()=>{f();b.setAttribute('aria-checked',ler())};return b};
 c.append(el('h2','','Opções de batalha'),x,vai,fica,vl,liga('Som',()=>cx.est().snd,cx.som),liga('Câmera automática',()=>cx.est().film,cx.camera));
 if(fala)c.append(liga('Narração em voz alta',()=>voz,()=>{voz=!voz;try{localStorage.setItem('batalhas_voz',voz?'1':'0')}catch{}voz?dizer('Narração ligada'):calar()}));
 const ac=el('button','ln');ac.append(el('span','','Fotos e história das tropas'));ac.insertAdjacentHTML('beforeend',sv('M9 5l7 7-7 7'));ac.onclick=()=>{fecha(abriuTocando);cx.acervo()};c.append(ac,el('h3','','Crônica da batalha'));
 if(!cron.length)c.append(el('p','nada','Os acontecimentos aparecem aqui.'));else{const o=el('ol');for(const e of[...cron].reverse()){const l=el('li',e.k),b=el('button');b.append(el('time','',e.h),el('span','',e.t));if(e.p)b.onclick=()=>{fecha(abriuTocando);cx.ir(e.p)};else b.disabled=true;l.append(b);o.append(l)}c.append(o)}
 box.append(c);document.body.append(box);$('opB').setAttribute('aria-expanded','true');vai.focus({preventScroll:true})}
addEventListener('keydown',e=>{if(!box)return;e.stopImmediatePropagation();if(e.key=='Escape')fecha(abriuTocando);if(e.key=='Tab'){const q=[...box.querySelectorAll('button:not(:disabled)')],i=q.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();q[q.length-1].focus()}else if(!e.shiftKey&&i==q.length-1){e.preventDefault();q[0].focus()}}},true);

function init(c){cx=c;hud=$('hud');const b=el('nav');b.id='barra';const s=el('button');s.id='sair';s.hidden=true;s.ariaLabel='Voltar ao mapa';s.innerHTML=sv('M15 5l-7 7 7 7');
 const o=el('button','','Opções de batalha');o.id='opB';o.hidden=true;o.setAttribute('aria-haspopup','dialog');o.setAttribute('aria-expanded','false');o.onclick=abre;b.append(s,el('strong','',c.titulo),o);document.body.append(b);
 nar=el('button');nar.id='narra';nar.setAttribute('aria-live','polite');nar.onclick=()=>{if(atual?.p)cx.ir(atual.p)};hud.append(nar);
 const k=hud.querySelector('.c'),p=el('span','','Pausada');p.id='pz';k.append(p);k.setAttribute('role','button');k.tabIndex=0;k.ariaLabel='Relógio: toque para pausar ou continuar';k.onclick=()=>{if(!cx.est().demo)cx.pausar()};k.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();k.click()}};
 // dentro do menu do jogo: a barra do menu some e o botão de voltar passa para cá
 if(parent!==self){addEventListener('message',e=>{if(e.source==parent&&e.origin==location.origin&&e.data=='painel:ok')s.hidden=false});s.onclick=()=>{calar();parent.postMessage('painel:sair',location.origin)};parent.postMessage('painel:pronto',location.origin)}
 addEventListener('pagehide',calar)}
return{init,tick}})();
