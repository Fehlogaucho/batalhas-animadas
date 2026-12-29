// Painel da batalha: título, menu "Opções de batalha" e narração no cabeçalho. Igual em todas as batalhas.
// Tela larga: ilhas soltas sobre o campo (placar em cima; escolhido, cartas por comandante, ordens e mapa embaixo).
// Celular em pé: faixa fina, campo e comando, sem nada cobrindo o campo.
// Painel.init recebe { titulo, mapa, vai, tudo, zoom, lados:['Os gregos estão','Os persas estão'], est, fase, pausar, som, camera, veloc, acervo, ir }.
const Painel=(()=>{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC={luta:sv('M5 4l12 12M19 4L7 16M4 15l5 5M20 15l-5 5M6 18l-2 2M18 18l2 2'),fuga:sv('M20 12H5M11 6l-6 6 6 6'),queda:sv('M12 3v18M7 8h10'),fase:sv('M6 21V4M6 4h12l-3 4 3 4H6'),mais:sv('M12 6v12M6 12h12'),menos:sv('M6 12h12'),tudo:sv('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'),pausa:sv('M9 5v14M15 5v14'),segue:sv('M8 5l11 7-11 7z'),opc:sv('M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M8 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5'),dica:sv('M12 8v.01M12 11v6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18')};
const OI={none:'M6 6l12 12M18 6L6 18',all:'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 9h6v6H9z',ficha:'M4 5h7v14H4zM13 5h7v14h-7',multi:'M8 8a3 3 0 1 0 0 .01M16 8a3 3 0 1 0 0 .01M3 19q5-7 10 0M12 19q4-7 9 0',form:'M4 7h16M4 12h16M4 17h16',karr:'M4 9h13l-4-4M20 15H7l4 4',go:'M5 12h14M13 6l6 6-6 6',area:'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 2v5M12 17v5M2 12h5M17 12h5',hold:'M7 7h10v10H7z',free:'M4 20L19 5M12 5h7v7M4 15v5h5',cap:'M6 21V4h12l-3 4 3 4H6',wall:'M5 5h14v6q0 6-7 9-7-3-7-9z',tight:'M5 5h14v6q0 6-7 9-7-3-7-9z',wedge:'M12 4l8 15H4z',lane:'M5 4v16M10 4v16M15 4v16M20 4v16',ram:'M3 12h12M11 7l6 5-6 5M20 5v14',back:'M20 12H6M11 6l-6 6 6 6',board:'M4 17q8 5 16 0M12 15V4l6 6h-6',greek:'M12 3q7 8 4 13-4 6-8 0-2-5 2-7 0 3 2 3 2-3 0-9z',gun:'M4 16l12-7 3 4-12 6zM7 20a2 2 0 1 0 0-.01',vol:'M4 7h12M4 12h12M4 17h12M19 7v.01M19 12v.01M19 17v.01',hide:'M4 20l5-12 4 7 3-5 4 10z',trump:'M4 10v4h3l11 5V5L7 10z'};
let mm=null,mc=null,mt=0,base=null,bIm=null,nI=null;
let cx=null,box=null,nar,hud,fila=[],cron=[],S0=null,ate=0,atual=null,marco=[1,1],amo=null,prox=0,abriuTocando=false,voz=false;
try{voz=localStorage.getItem('batalhas_voz')=='1'}catch{}
const fala='speechSynthesis'in window;
function dizer(t){if(!voz||!fala)return;const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';const v=speechSynthesis.getVoices().find(v=>/^pt[-_]BR/i.test(v.lang));if(v)u.voice=v;u.rate=1.05;speechSynthesis.cancel();speechSynthesis.speak(u)}
const calar=()=>{if(fala)speechSynthesis.cancel()};

// ---------- narração ----------
// cada aviso tem o título (t), o que está acontecendo (d, tirado do estado da batalha) e, nos grandes momentos, "Na história" (r, de historia.js)
const HI=typeof HIST=='object'?HIST:{},largo=matchMedia('(min-width:700px) and (min-height:561px)');let ditos=new Set(),desde=0;
const FS=/^(Cavalaria|Falange|Milícia|Guarda|Guarnição|Infantaria|Escolta|Segunda|Grande)\b/,MS=/^(Esquadrão|Terço)\b/,FP=/^(Espadas|Tropas)\b/,ESP={"5ª Brigada, de Sampaio": "Os homens da 5ª Brigada", "7ª Brigada, de Sampaio": "Os homens da 7ª Brigada", "Linha de Vitorino": "Os soldados de linha de Vitorino", "Linha de Argolo": "Os soldados de linha de Argolo", "Linha de Guilherme de Sousa": "Os soldados de linha de Guilherme de Sousa", "19ª Brigada, de reserva": "Os homens da 19ª Brigada", "5ª Divisão de Cavalaria": "Os cavaleiros da 5ª Divisão", "Brigada Ligeira de Netto": "Os cavaleiros de Netto", "1º Corpo, de Paunero": "Os argentinos do 1º Corpo", "Reserva de Paunero": "Os homens da reserva de Paunero", "2º Corpo, de Emilio Mitre": "Os argentinos do 2º Corpo", "Reserva de Emilio Mitre": "Os homens da reserva de Emilio Mitre", "Artilharia argentina": "Os artilheiros argentinos", "Batalhão Florida": "Os uruguaios do Florida", "24 de Abril e Libertad": "Os uruguaios do 24 de Abril e do Libertad", "Barrios, 1ª coluna": "Os homens da 1ª coluna de Barrios", "Barrios, 2ª coluna": "Os homens da 2ª coluna de Barrios", "Barrios, 3ª coluna": "Os homens da 3ª coluna de Barrios", "Resquín, 1ª cavalaria": "Os cavaleiros de Resquín", "Resquín, 2ª cavalaria": "Os cavaleiros de Resquín", "Resquín, 3ª cavalaria": "Os cavaleiros de Resquín",'Cálcis e Erétria':'Os navios de Cálcis e Erétria','Sicião e Epidauro':'Os navios de Sicião e Epidauro','Ilhas e aliados':'Os navios das ilhas e aliados','Eólios e Helesponto':'Os navios eólios e do Helesponto'};
// nome da tropa com artigo: t texto, s singular, f feminino
function suj(u,g){if(ESP[u.name])return{t:ESP[u.name]};const n=u.name.replace(/, .*$| \d+$/g,''),b=n[0].toLowerCase()+n.slice(1);if(g&&n!=u.name&&!/^(Nêustria|Borgonha)/.test(n)){if(n=='Austrásia')return{t:'Esse grupo da Austrásia',s:1};if(/^(Terço|Segunda)/.test(n))return{t:`Essa parte d${n[0]=='T'?'o':'a'} ${b}`,s:1,f:1};return{t:'Esse grupo de '+b,s:1}}if(/^(Nêustria|Austrásia|Borgonha)/.test(n))return{t:'Os homens da '+n};if(FS.test(n))return{t:'A '+b,s:1,f:1};if(MS.test(n))return{t:'O '+b,s:1};if(FP.test(n))return{t:'As '+b,f:1};return{t:'Os '+b}}
const conc=(q,p)=>p.replace(/o$/,(q.f?'a':'o')+(q.s?'':'s'));
function perdas(u,q){const p=1-u.n/(u.n0||1),v=q.s?'perdeu':'perderam',T0=typeof T=='object'&&T[u.type]||{};if(p<.02)return'';if(u.n0<=20&&cx.titulo!='Salamina')return`${q.t} já ${v} ${p<.35?'uma parte da força':p<.65?'perto da metade da força':'quase toda a força'}`;
 const k=T0.foot?5:1,a=cx.fmt((u.n0-u.n)*k),b=cx.fmt(u.n0*k);return`${q.t} já ${v} ${a} dos ${b} ${cx.titulo=='Salamina'&&!T0.foot?'navios':'homens'}`}
// o motivo que mais pesa no ânimo da tropa, em frase
function motivo(u,q){const w=u.why||[],h=u.hero,tem=x=>w.some(y=>y.includes(x)),L=S0?.lost?.[u.side];
 if(tem('pelas costas'))return'O ataque vem pelas costas.';if(tem('flanco'))return'O ataque vem pelo lado.';if(tem('cercados'))return'O inimigo está por todos os lados.';if(tem('espremidos'))return'Falta espaço até para levantar o escudo.';if(tem('remos batendo'))return'O canal está tão cheio que os remos batem uns nos outros.';if(tem('ondas'))return'As ondas pegam os navios de lado.';if(tem('pisoteados'))return'Os elefantes estão pisoteando a tropa.';if(tem('elefantes'))return'Os cavalos têm medo dos elefantes.';if(tem('brecha'))return'Há uma brecha aberta na muralha.';if(tem('acampamento'))return'O acampamento está em chamas.';if(tem('atolados'))return'O alagado atrasa cada passo.';if(tem('surpresa'))return'O ataque pegou a tropa de surpresa.';if(tem('escuro'))return'No escuro, ninguém sabe quem é quem.';if(tem('sede'))return'A sede e o calor pesam.';
 if(tem('abalo')&&L)return`A perda de ${L} abalou os homens.`;if(tem('fugindo'))return'Há companheiros fugindo ali perto.';
 if(h)return h.id=='xer'?'O rei está olhando, e ninguém quer recuar.':`${h.name} está por perto e segura o ânimo.`;
 if(tem('desvantagem'))return'O inimigo tem mais gente nesse ponto.';if(tem('muro de escudos')||tem('quadrado'))return'O quadrado continua fechado.';if(tem('alto do morro'))return'Lutar do alto ajuda.';if(tem('recuando'))return'O inimigo começa a recuar.';return''}
const canso=(u,q)=>{const f=u.st!==undefined&&!(typeof T=='object'&&T[u.type]?.foot)?u.st:u.fat!==undefined?100-u.fat:99;return f<=40?conc(q,'exausto'):f<=(u.fat!==undefined?48:70)?conc(q,'cansado'):''};
const animo=(u,q)=>u.mor>=66?conc(q,'confiante').replace(/e$/,q.s?'e':'es'):u.mor>=48?(q.s?'firme':'firmes'):u.mor>=34?conc(q,'tenso'):'com medo';
function estado(u){const q=suj(u,1),p=perdas(u,q),c=canso(u,q),v=q.s?'está':'estão';return p?p+(c?` e ${v} ${c}.`:'.'):`${q.t} ainda ${v} quase sem perdas${c?', mas '+c:''}.`}
const dez=f=>f>=.95?'quase todos':f<.1?'menos de 1 em cada 10':`${Math.floor(f*10)} de cada 10`;
function detalhe(e,S){const O=u=>u&&!cx.oculta?.(u),u=O(e.u)&&e.u.n0?e.u:null;
 if(e.k=='fase'){const f=[0,1].map(s=>Math.round(S.c[s]/(S.n0[s]||1)*100));if(Math.min(...f)>=99||!f.every(isFinite))return'';const l=cx.lados.map(x=>x.replace(/^(Os|As) /,'').replace(/ est(á|ão)$/,''));return`Força que resta: ${l[0]} ${Math.min(100,f[0])}%, ${l[1]} ${Math.min(100,f[1])}%.`}
 if(e.m!==undefined){const f=S.c[e.m]/(S.n0[e.m]||1),o=S.c[1-e.m]/(S.n0[1-e.m]||1),c=cx.titulo=='Salamina'?'navios':'soldados';return`Continuam na luta ${dez(f)} ${c}. Do outro lado, ${dez(o)}.`}
 if(e.h){const h=e.h,T1=S.units[h.uid];if(h.alive&&!h.out)return'Mesmo assim, continua no comando.';if(h.out){const m=e.hs>1;return(m?'Não morreram, mas estão':'Não morreu, mas está')+' fora do campo.'+(S.lost[h.side]==h.name&&S.shock[h.side]>.05?` O ânimo ${h.side==S.me?'da sua tropa':'daquele lado'} cai por um tempo.`:'')}return T1?.rage>0&&O(T1)?`O ânimo daquele lado cai, mas ${suj(T1).t.replace(/^./,x=>x.toLowerCase())} ${suj(T1).s?'ficou':'ficaram'} com raiva e ${suj(T1).s?'vai':'vão'} lutar com mais força.`:`O ânimo ${h.side==S.me?'da sua tropa':'daquele lado'} cai por um tempo. As outras tropas podem fugir mais fácil.`}
 if(e.k=='fuga'){if(e.g.length>1||!u){const m=S.units.filter(q=>q.side==e.l&&q.n0&&!q.off&&!cx.oculta?.(q)),n=m.filter(q=>q.n>0&&!q.broken).length;return e.l<0||!m.length?'':n?`Desse lado, ${n} de ${m.length} tropas ainda ${n>1?'lutam':'luta'}.`:'Desse lado, nenhuma tropa continua lutando.'}
  const q=suj(u,1),p=perdas(u,q).replace(' já ',' '),w=motivo({...u,hero:null},q);return[p?p+' antes de recuar.':'',w].filter(Boolean).join(' ')}
 if(/reagrupa/.test(e.t)&&u)return`A tropa parou de fugir e volta com ${Math.round(u.n/u.n0*100)}% da força.`;
 if(u){const q=suj(u),b=O(e.b)&&e.b.n>0?e.b:null;let w=motivo(u,q);if(!w&&b){const z=suj(b);w=`Do outro lado, ${z.t[0].toLowerCase()+z.t.slice(1)} ${z.s?'está':'estão'} ${animo(b,z)}.`}return estado(u)+(w?' '+w:'')}
 return''}
function historia(e,S){let k,t;if(e.k=='fase')t=HI.f?.[k=S.ph];else if(e.m!==undefined)t=HI.m?.[e.m],k='m'+e.m;else{for(const x in HI.x||{})if(e.t.includes(x)){t=HI.x[x];k='x'+x}if(!t&&e.h)t=HI.h?.[e.h.id],k='h'+e.h.id}
 if(!t||ditos.has(k))return'';ditos.add(k);return t}
// quem saiu da batalha neste aviso
const heroi=(S,t)=>{const c=S.heroes.filter(h=>t.includes(h.name)||t.includes(h.name.split(' ')[0]+' ')&&!/^(Van|Fernandes)/.test(h.name));return c.filter(h=>(!h.alive||h.out)&&!ditos.has('q'+h.id))};
const RUN=/^(.+?):? (em fuga|em retirada|recuam)( para o Recife)?!?$/;
// 'Babilônios, centro' vira 'Babilônios (centro)' para não se misturar com a lista
const nome=n=>n.replace(/, (.+)$/,' ($1)'),nomes=l=>l.length==1?l[0]:l.length<4?l.slice(0,-1).join(', ')+' e '+l[l.length-1]:l.slice(0,2).join(', ')+` e mais ${l.length-2}`;
function entra(n){const S=cx.est().S,m=n.t.match(RUN),u=S.units.find(u=>u.name&&n.t.includes(u.name)),e={t:n.t,p:n.x?[n.x,n.y]:null,l:u?u.side:-1,k:'luta',v:2,u,q0:performance.now()};
 const hs=/^Toque/.test(n.t)||u&&RUN.test(n.t)||/reagrupa/.test(n.t)?[]:heroi(S,n.t),he=hs[0];
 if(/^Toque/.test(n.t)){e.k='dica';e.v=1}else if(n.t==cx.fase()){e.k='fase';e.v=4;e.l=-1;fila=fila.filter(q=>q.v>2)}
 else if(m){e.k='fuga';e.g=[nome(m[1])];e.w=m[2]=='em fuga'?'em fuga!':m[2];e.t=e.g[0]+' '+e.w;const q=fila.find(q=>q.g&&q.l==e.l);if(q){if(!q.g.includes(e.g[0]))q.g.push(e.g[0]);q.t=nomes(q.g)+' '+q.w;q.p=e.p;return}}
 else if(he||/caiu|morre|morto|morte|capturad|ferido/i.test(n.t)){e.k='queda';e.v=3;if(he){e.h=he;e.hs=hs.length;e.l=he.side;for(const h of hs)ditos.add('q'+h.id)}else{const f=S.heroes.find(h=>h.alive&&!h.out&&n.t.startsWith(h.name));if(f&&/ferido/.test(n.t)){e.h=f;e.l=f.side}}}
 if(e.t==atual?.t||fila.some(q=>q.t==e.t))return;fila.push(e);if(fila.length>4){let i=0;fila.forEach((q,j)=>{if(q.v<fila[i].v)i=j});fila.splice(i,1)}}
const vivo=u=>u.n>0&&!u.off&&!u.broken&&!cx.oculta?.(u);
// sem acontecimento novo, o narrador comenta as baixas e o combate mais duro
function comenta(S){const L=[.5,.25,.1],W=['menos de metade','menos de um quarto','menos de um décimo'];
 for(const s of[0,1]){const f=S.c[s]/(S.n0[s]||1);let i=-1;L.forEach((v,j)=>{if(f<v&&marco[s]>v)i=j});if(i>=0){marco[s]=L[i];return{t:`${cx.lados[s]} com ${W[i]} da força`,p:null,l:s,k:'queda',v:1,m:s}}}
 let a=null,q=0;for(const u of S.units){const o=amo?.get(u.id);if(!vivo(u)||!o)continue;const d=(o-u.n)/u.n0;if(d>q){q=d;a=u}}amo=new Map(S.units.map(u=>[u.id,u.n]));if(!a||q<.03)return null;
 let b=null,d=130;for(const u of S.units)if(u.side!=a.side&&vivo(u)){const e=Math.hypot(u.cx-a.cx,u.cy-a.cy);if(e<d){d=e;b=u}}
 return{t:q>.16||!b?`Baixas pesadas: ${nome(a.name)}`:`Combate duro: ${nome(a.name)} contra ${nome(b.name)}`,p:[a.cx,a.cy],l:a.side,k:'luta',v:1,u:a,b}}
function mostra(e,t){const S=cx.est().S;atual=e;desde=t;let d='',r='';try{d=detalhe(e,S);r=historia(e,S)}catch(x){console.warn(x)}e.d=d;e.r=r;const cl=e.k+(e.l>=0?' l'+e.l:'');nar.className=cl;void nar.offsetWidth;nar.classList.add('novo');nar.innerHTML=IC[e.k];
 const c=el('span','cp');c.append(el('span','ti',e.t));if(d)c.append(el('span','de',d));if(r){const h=el('span','hi');h.append(el('b','','Na história: '),r);c.append(h)}nar.append(c);if(d||r){nar.classList.add('tem');nar.insertAdjacentHTML('beforeend',sv('M6 9l6 6 6-6'))}
 const x=d.length+r.length;ate=t+(largo.matches||voz?Math.min(13000,Math.max(3000,e.t.length*70+x*48)):Math.max(3200,e.t.length*70));if(e.k!='dica'){cron.push({...e,u:0,b:0,h:$('clk').textContent});if(cron.length>60)cron.shift();dizer([e.t,d,r&&'Na história: '+r].filter(Boolean).join('. ').replace(/([.!?])\./g,'$1'))}}
function tick(t){const E=cx.est(),S=E.S;if(t-mt>120&&!E.demo){mt=t;pinta(S);if(!$('foot').hidden&&t-ct>240){ct=t;if($('cards').querySelector('.tb'))cartas(S)}}const an=E.play+'|'+E.speed+'|'+E.demo;if(an!=nI){nI=an;document.body.classList.toggle('jogo',!E.demo);const p=$('pzB');p.innerHTML=E.play?IC.pausa:IC.segue;p.ariaLabel=E.play?'Pausar':'Continuar';for(const b of $('vlB').children)b.setAttribute('aria-pressed',+b.dataset.v==E.speed)}
 hud.classList.toggle('pausada',!E.play&&!E.demo);const fora=!!(E.demo||S.wait||S.over);if($('opB').hidden!=fora){$('opB').hidden=$('pzB').hidden=$('vlB').hidden=fora}
 if(S!=S0){S0=S;ditos=new Set();fila=[];cron=[];marco=[1,1];amo=null;atual=null;prox=0;calar();nar.className='velho';nar.innerHTML=IC.fase;nar.append(el('span','','A batalha vai começar'))}
 if(E.demo){S.news.length=0;return}for(const n of S.news)entra(n);S.news.length=0;if(S.wait||S.over||!E.play||box)return;
 if(t<ate||voz&&fala&&speechSynthesis.speaking&&t<ate+6000){if(!(fila.some(q=>q.v>2)&&(atual?.v||0)<3&&t>desde+3000))return}
 fila=fila.filter(q=>q.v>2||performance.now()-q.q0<15000||!q.q0);
 if(!fila.length&&t>prox){prox=t+6000;const e=comenta(S);if(e&&e.t!=atual?.t)fila.push(e)}
 if(fila.length){let i=0;fila.forEach((q,j)=>{if(q.v>fila[i].v)i=j});mostra(fila.splice(i,1)[0],t);prox=t+6000}else if(atual&&t>ate+2500)nar.classList.add('velho')}

// ---------- mapa pequeno ----------
function pinta(S){const m=cx.mapa(),g=mc.getContext('2d'),w=mc.width,h=Math.round(w*m.h/m.w);if(mc.height!=h){mc.height=h;bIm=null}
 if(m.im?.naturalWidth&&bIm!=m.im){bIm=m.im;base=document.createElement('canvas');base.width=w;base.height=h;const q=base.getContext('2d');q.drawImage(m.im,0,0,w,h);q.fillStyle='#0b111455';q.fillRect(0,0,w,h)}
 const cs=getComputedStyle($('foot')),cores=[cs.getPropertyValue('--def'),cs.getPropertyValue('--att')],k=w/m.w;g.setTransform(1,0,0,1,0,0);if(bIm&&base)g.drawImage(base,0,0);else{g.fillStyle='#1c282d';g.fillRect(0,0,w,h)}
 for(const u of S.units){if(!(u.n>0)||u.off||cx.oculta?.(u))continue;const r=(3+5*Math.sqrt(u.n/(u.n0||1)))*w/300,z=m.sel?.includes(u);g.beginPath();g.arc(u.cx*k,u.cy*k,r,0,7);g.fillStyle=u.broken?'#a9a69b':cores[u.side];g.fill();g.lineWidth=z?w/110:w/300;g.strokeStyle=z?'#fff3c4':'#0b1114';g.stroke()}
 const x=Math.max(0,m.x-m.vw/2),y=Math.max(0,m.y-m.vh/2),X=Math.min(m.w,m.x+m.vw/2),Y=Math.min(m.h,m.y+m.vh/2);g.strokeStyle='#fff';g.lineWidth=w/110;g.strokeRect(x*k+1.500,y*k+1.500,(X-x)*k-3,(Y-y)*k-3)}
const bot=(id,ic,l,f)=>{const b=el('button');b.id=id;b.innerHTML=ic;b.ariaLabel=b.title=l;b.onclick=f;return b};
function monta(){const f=$('foot'),qu=el('div'),tr=el('div');qu.id='quem';qi=el('img');qi.alt='';qn=el('b');qv=el('span');const tx=el('div');tx.append(qn,qv);qu.append(qi,tx,$('hint'));tr.id='tropa';tr.append($('cards'),$('ord'));f.append(qu,tr);
 mm=el('div');mm.id='mapa';mc=el('canvas');mc.width=300;mc.height=300;mc.setAttribute('role','img');mc.setAttribute('aria-label','Mapa do campo inteiro. Clique para ir até o ponto');
 const vai=e=>{const q=mc.getBoundingClientRect(),m=cx.mapa();cx.vai((e.clientX-q.left)/q.width*m.w,(e.clientY-q.top)/q.height*m.h);mt=0};mc.onpointerdown=e=>{e.preventDefault();mc.setPointerCapture(e.pointerId);vai(e)};mc.onpointermove=e=>{if(e.buttons)vai(e)};
 const z=el('div');z.append(bot('zM',IC.mais,'Aproximar (+)',()=>cx.zoom(1.300)),bot('zN',IC.menos,'Afastar (-)',()=>cx.zoom(1/1.300)),bot('zT',IC.tudo,'Ver o campo inteiro (M)',cx.tudo));mm.append(mc,z);$('app').append(mm);
 // cada ordem ganha ícone e número do atalho
 const o=$('ord'),veste=()=>{ob.disconnect();[...o.children].forEach((b,i)=>{if(b.querySelector('svg'))return;const t=b.textContent;b.textContent='';b.insertAdjacentHTML('beforeend',sv(OI[b.dataset.o]||OI.go));b.append(el('span','',t));if(i<10){const n=(i+1)%10;b.append(el('kbd','',n));b.setAttribute('aria-keyshortcuts',n)}});ob.observe(o,{childList:true})},ob=new MutationObserver(veste);veste();
 const c=$('cards'),oc=new MutationObserver(()=>{if([...c.children].some(q=>!q.classList.contains('gp'))){oc.disconnect();agrupa();oc.observe(c,{childList:true})}});oc.observe(c,{childList:true});
 c.addEventListener('click',e=>{const g=e.target.closest('[data-g]');if(!g)return;const l=cx.est().S.units.filter(u=>dono.get(u.id)==g.dataset.g&&$('u'+u.id)&&u.n>0&&!u.broken);if(l.length)cx.grupo(l)});
 c.addEventListener('wheel',e=>{if(c.scrollWidth>c.clientWidth&&!e.deltaX){c.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 new ResizeObserver(()=>{alt=f.offsetHeight}).observe(f);
 // capítulo no celular: três linhas de texto e "Ler mais", para as opções aparecerem sem rolar
 const px=$('phX'),lm=el('button','','Ler mais');lm.id='phM';px.after(lm);lm.onclick=()=>{px.classList.add('ab');lm.hidden=true};
 new MutationObserver(()=>{if($('phs').hidden)return;px.classList.remove('ab');lm.hidden=px.scrollHeight<=px.clientHeight+2}).observe($('phs'),{attributes:true,attributeFilter:['hidden']})}
// ---------- cartas: cada comandante com as tropas que começam mais perto dele ----------
let dono=new Map(),esc=new Map(),S1=null,alt=0,qi,qn,qv,ct=0;const larga=matchMedia('(min-width:700px)');
// com o painel de capítulo aberto, a folga de baixo é a altura dele
const cap=()=>$('phs').hidden?0:$('phs').offsetHeight;
const folga=()=>cap()?larga.matches?[56,cap()+14]:[0,Math.max(0,cap()-$('foot').offsetHeight)]:larga.matches?[56,alt?alt+6:10]:[0,0];
const desvio=()=>{alt=$('foot').offsetHeight;const q=folga();return(q[1]-q[0])/2};
const num=n=>Math.round(n).toLocaleString('pt-BR');
function agrupa(){const S=cx.est().S,c=$('cards'),gs=[...c.querySelectorAll('.gen')],cs=[...c.querySelectorAll('.card')],lado=S.heroes.filter(h=>$('h'+h.k)),larg=c.scrollLeft;
 if(S!=S1){S1=S;dono=new Map();esc=new Map()}
 for(const h of lado)if(h.uid>=0&&$('u'+h.uid)&&!dono.has(h.uid))dono.set(h.uid,h.k);
 for(const e of cs){const u=S.units[e.dataset.u];if(dono.has(u.id))continue;let m=null,d=1e9;for(const h of lado){const q=Math.hypot(h.x-u.cx,h.y-u.cy);if(q<d){d=q;m=h}}dono.set(u.id,m?m.k:-1)}
 const fr=document.createDocumentFragment();for(const h of lado){const g=el('div','gp'),t=el('button','tb'),l=el('div','ls'),b=$('h'+h.k),im=b.querySelector('img');t.dataset.g=h.k;t.append(el('b','',h.name),el('i'));t.title='Selecionar toda a tropa de '+h.name;b.textContent='';b.append(im,el('span','cv'));b.title=h.name+', '+h.role;b.ariaLabel=h.name;
  for(const e of cs){const u=S.units[e.dataset.u];if(dono.get(u.id)!=h.k)continue;e.title=u.name;e.append(el('span','mt'),el('span','nv'),el('span','pd'));l.append(e)}g.append(b,t,l);fr.append(g)}
 c.replaceChildren(fr);c.scrollLeft=larg;ct=0}
function conta(u){const e=$('u'+u.id),t=e?.querySelector('small')?.textContent||'',n=parseInt(t.replace(/[.\s\u00a0]/g,''));if(u.n>0&&n>0&&!esc.has(u.id))esc.set(u.id,n/u.n);const k=esc.get(u.id)||1;return[u.n*k,Math.max(0,u.n0-u.n)*k]}
const poe=(e,t)=>{if(e&&e.textContent!=t)e.textContent=t};
function cartas(S){const m=cx.mapa(),som={};for(const e of $('cards').querySelectorAll('.card')){const u=S.units[e.dataset.u],[v,p]=conta(u),f=1-u.n/(u.n0||1),g=dono.get(u.id),q=som[g]||(som[g]=[0,0]);q[0]+=v;q[1]+=p;e.querySelector('.mt').style.height=f*100+'%';poe(e.querySelector('.nv'),num(v));poe(e.querySelector('.pd'),p>=1?'\u2212'+num(p):'')}
 for(const t of $('cards').querySelectorAll('.tb')){const q=som[t.dataset.g];t.disabled=!q;t.lastChild.style.width=(q?q[0]/(q[0]+q[1]||1)*100:0)+'%';const h=S.heroes[t.dataset.g];poe($('h'+h.k)?.querySelector('.cv'),h.alive?(h.out?'fora':''):'caiu')}
 let h=m.selH,n,v=0,p=0;if(h){n=h.name;const q=som[h.k];if(q)[v,p]=q}else if(m.sel?.length){n=m.sel.length==1?m.sel[0].name:m.sel.length+' tropas';for(const u of m.sel){const q=conta(u);v+=q[0];p+=q[1]}h=S.heroes[dono.get(m.sel[0].id)]}
 else{h=S.heroes.find(h=>h.side==S.me&&h.alive)||S.heroes.find(h=>h.side==S.me);n='Toda a tropa';for(const k in som){v+=som[k][0];p+=som[k][1]}}
 const im=h&&$('h'+h.k)?.querySelector('img');if(im&&qi.src!=im.src)qi.src=im.src;poe(qn,n||'');const t=`${num(v)} em combate`+(p>=1?`, ${num(p)} fora de combate`:'');poe(qv,t)}
addEventListener('keydown',e=>{if(box||cx.est().demo||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName=='INPUT'||['film0','phs','end','acv'].some(i=>$(i)&&!$(i).hidden))return;const k=e.key;
 if(/^[0-9]$/.test(k)&&!$('foot').hidden){const b=$('ord').children[(+k+9)%10];if(b&&!b.disabled)b.click()}else if(k=='m'||k=='M')cx.tudo();else if(k=='+'||k=='=')cx.zoom(1.300);else if(k=='-')cx.zoom(1/1.300)});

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
 if(!cron.length)c.append(el('p','nada','Os acontecimentos aparecem aqui.'));else{const o=el('ol');for(const e of[...cron].reverse()){const l=el('li',e.k),b=el('button');const tx=el('span','',e.t);if(e.d)tx.append(el('small','',e.d));if(e.r){const z=el('small','hi');z.append(el('b','','Na história: '),e.r);tx.append(z)}b.append(el('time','',e.h),tx);if(e.p)b.onclick=()=>{fecha(abriuTocando);cx.ir(e.p)};else b.disabled=true;l.append(b);o.append(l)}c.append(o)}
 box.append(c);document.body.append(box);$('opB').setAttribute('aria-expanded','true');vai.focus({preventScroll:true})}
addEventListener('keydown',e=>{if(!box)return;e.stopImmediatePropagation();if(e.key=='Escape')fecha(abriuTocando);if(e.key=='Tab'){const q=[...box.querySelectorAll('button:not(:disabled)')],i=q.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();q[q.length-1].focus()}else if(!e.shiftKey&&i==q.length-1){e.preventDefault();q[0].focus()}}},true);

function init(c){cx=c;hud=$('hud');const b=el('nav');b.id='barra';const s=el('button');s.id='sair';s.hidden=true;s.ariaLabel='Voltar ao mapa';s.innerHTML=sv('M15 5l-7 7 7 7');
 const vl=el('div');vl.id='vlB';vl.hidden=true;vl.setAttribute('role','group');vl.setAttribute('aria-label','Velocidade');for(const v of[.5,1,2,4]){const q=el('button','',(v==.5?'½':v)+'×');q.dataset.v=v;q.onclick=()=>{for(let k=0;k<4&&cx.est().speed!=v;k++)cx.veloc()};vl.append(q)}
 const pz=bot('pzB',IC.pausa,'Pausar',()=>cx.pausar());pz.hidden=true;
 const o=el('button');o.innerHTML=IC.opc;o.append(el('span','','Opções'));o.ariaLabel='Opções de batalha';o.id='opB';o.hidden=true;o.setAttribute('aria-haspopup','dialog');o.setAttribute('aria-expanded','false');o.onclick=abre;b.append(s,el('strong','',c.titulo),vl,pz,o);document.body.append(b);
 nar=el('button');nar.id='narra';nar.setAttribute('aria-live','polite');nar.onclick=()=>{if(!largo.matches&&nar.classList.contains('tem')&&!nar.classList.contains('ab')){nar.classList.add('ab');ate=Math.max(ate,performance.now()+Math.max(4000,((atual.d||'').length+(atual.r||'').length)*55));return}if(atual?.p)cx.ir(atual.p)};$('field').append(nar);monta();
 const k=hud.querySelector('.c'),p=el('span','','Pausada');p.id='pz';k.append(p);k.setAttribute('role','button');k.tabIndex=0;k.ariaLabel='Relógio: toque para pausar ou continuar';k.onclick=()=>{if(!cx.est().demo)cx.pausar()};k.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();k.click()}};
 // dentro do menu do jogo: a barra do menu some e o botão de voltar passa para cá
 if(parent!==self){addEventListener('message',e=>{if(e.source==parent&&e.origin==location.origin&&e.data=='painel:ok')s.hidden=false});s.onclick=()=>{calar();parent.postMessage('painel:sair',location.origin)};parent.postMessage('painel:pronto',location.origin)}
 addEventListener('pagehide',calar)}
return{init,tick,folga,desvio}})();
