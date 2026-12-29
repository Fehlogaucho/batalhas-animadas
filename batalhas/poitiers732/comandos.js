// Comandos da tropa, no jeito de Total War e Age of Empires. Igual em todas as batalhas.
// Ordens: atacar, carregar, defender, proteger, patrulhar, recuar, parar, correr. Posturas: agressiva, defensiva, não atacar.
// Carregar depois de painel.js. No index.html da batalha:
//   Comandos.liga({sel,poe,aim,chefe,lado,minhas,ordem,refaz,...}) junto de Painel.init
//   Comandos.pinta(b) no fim de orders(), Comandos.clica(k) no começo do clique, Comandos.toca(hit,x,y,capitão) no toque
//   ordem(tropas,inimigo|null,x,y) é a regra da batalha para atacar ou mover; tudo aqui passa por ela
// Opcionais de liga: preso(u) não sai do lugar sozinha (muro, quadrado, fazenda); alcanca(u,e); recua(u) => [x,y]; carga(u); up(x,y) altura do terreno.
// Campos usados em cada tropa: cmd, postura, firme, raio (alcance do corpo a corpo), veloz, folego, corre.
const Comandos=(()=>{
const $=i=>document.getElementById(i),hy=Math.hypot,lim=(v,a,b)=>v<a?a:v>b?b:v;
let C=null,S0=null,ph0=null,aberto='',pop=null,dica=null,ult=null,costas=false;
const largo=matchMedia('(min-width:1500px)');
const TI=u=>T[u.type]||{},atira=u=>!!TI(u).rg&&!TI(u).jav;let mar=false;
const fixa=u=>!!C.preso?.(u),dist=(u,x,y)=>hy(u.cx-x,u.cy-y);
const vale=(e,u)=>e&&e.n>0&&!e.off&&!e.neu&&e.side!=u.side&&(!e.broken||TI(u).cav&&dist(u,e.cx,e.cy)<140);
// ---------- luta ----------
function perto(x,y,r,u){let b=r,v=null;for(const e of S.units){if(e.side==u.side||!(e.n>0)||e.off||e.broken||e.neu||e.hid||mar&&!!TI(e).foot!=!!TI(u).foot||C.alcanca&&!C.alcanca(u,e))continue;const d=hy(e.cx-x,e.cy-y);if(d<b){b=d;v=e}}return v}
const pega=u=>({l:[u.ax,u.ay,u.bx,u.by],f:mar?[u.fa]:[u.fx,u.fy],gd:u.gd?{...u.gd}:null,m:[(u.ax+u.bx)/2,(u.ay+u.by)/2]});
const volta=(u,p)=>p.gd?guard(u,p.gd.k,p.gd.t,p.gd.r):setLine(u,...p.l,...p.f);
const move=(u,x,y)=>C.ordem([u],null,lim(x,20,W-20),lim(y,20,H-15));
// vira a tropa, no lugar, de frente para um ponto
function vira(u,x,y){if(fixa(u)||u.sq)return;const d=dist(u,x,y)||1,a=(x-u.cx)/d,b=(y-u.cy)/d,l=lim(hy(u.bx-u.ax,u.by-u.ay),40,260)/2;setLine(u,u.cx+b*l,u.cy-a*l,u.cx-b*l,u.cy+a*l,...(mar?[Math.atan2(b,a)]:[a,b]))}
function para(u){if(fixa(u)||u.sq){u.tu=-1;return}const e=perto(u.cx,u.cy,320,u);if(C.aqui?.(u))return;if(e)vira(u,e.cx,e.cy);else if(u.ord!='line')move(u,u.cx,u.cy);else vira(u,u.cx+(mar?Math.cos(u.fa):u.fx||0)*50,u.cy+(mar?Math.sin(u.fa):u.fy||(u.side?1:-1)*.01)*50)}
// atirador chega até a distância de tiro e escolhe o alvo; os outros vão para cima
function ataca(u,e){if(!atira(u)){C.ordem([u],e,e.cx,e.cy);return}
 const r=TI(u).rg,d=dist(u,e.cx,e.cy);u.area=null;u.holdFire=false;if(d>r*.95&&!fixa(u)){const q=1-r*.72/d;move(u,u.cx+(e.cx-u.cx)*q,u.cy+(e.cy-u.cy)*q)}else if(u.ord!='line')vira(u,e.cx,e.cy);u.tu=u.tg=e.id}
const novo=(u,c)=>{u.cmd=c;u.firme=false;c.nx=S.t+1.6;c.t0=S.t};
const limpa=us=>us.forEach(u=>{novo(u,{t:'mov'});ajusta(u)});
function ajusta(u){const c=u.cmd?.t;u.raio=c=='rec'?1:c=='def'?30:u.postura=='pas'?12:0;u.veloz=(u.corre?(TI(u).cav?1.28:1.5):1)*(c=='rec'?1.15:1)*((u.folego??100)<25?.85:1)}
function pensa(u){
 if(u.broken||!u.n){if(u.cmd){u.cmd=null;u.firme=false;u.corre=false;u.raio=0;u.veloz=1}return}
 u.mexe=u.px_===undefined||hy(u.cx-u.px_,u.cy-u.py_)>1;u.px_=u.cx;u.py_=u.cy;
 if(u.corre&&!u.mexe&&S.t>(u.cmd?.t0||0)+3)u.corre=false;
 if(!u.man||u.side!=C.lado()||u.neu)return;let c=u.cmd;if(!c){if(u.ord!='line')return;novo(u,c={t:'mov'})}ajusta(u);
 const t=TI(u),P=u.postura||'def',at=atira(u),px=fixa(u),pt=mar?1.7:1;
 if(c.t=='livre'){if(u.ord=='line')novo(u,{t:'mov'});return}
 if(c.t=='atk'){let e=S.units[c.e];
  if(!vale(e,u)){e=c.sempre||P=='agr'?perto(u.cx,u.cy,c.sempre?1e9:190*pt,u):null;if(!e){novo(u,{t:'mov'});if(u.ord!='line'||!e&&at)para(u);return}c.e=e.id;c.nx=0}
  if(S.t>c.nx){c.nx=S.t+1.6;if(at)ataca(u,e);else if(!/^(attack|storm|assault|charge|hunt|way)$/.test(u.ord)||c.sempre&&u.ord=='attack'&&u.tu!=c.e)ataca(u,e)}return}
 if(c.t=='ava'||c.t=='pat'){const z=c.t=='pat'?c.pts[c.i]:c.xy;
  if(c.l!=null){const e=S.units[c.l];if(vale(e,u)&&dist(u,e.cx,e.cy)<280*pt){if(at&&S.t>c.nx){c.nx=S.t+1.6;ataca(u,e)}return}c.l=null;c.t0=S.t;move(u,...z);return}
  const e=P=='pas'?null:perto(u.cx,u.cy,(at?t.rg*.9:t.cav?125:88)*pt,u);if(e){c.l=e.id;c.nx=S.t+1.6;if(at)vira(u,e.cx,e.cy);ataca(u,e);return}
  if(dist(u,...z)<16||!u.mexe&&S.t>c.t0+2){if(c.t=='pat'){c.i^=1;c.t0=S.t;move(u,...c.pts[c.i])}else novo(u,{t:'mov'})}return}
 if(c.t=='gua'){const w=c.h!=null?S.heroes[c.h]:S.units[c.u],vivo=w&&(c.h!=null?w.alive&&!w.out&&!w.off:w.n>0&&!w.broken&&!w.off);if(!vivo){novo(u,{t:'mov'});para(u);return}
  const x=w.cx??w.x,y=w.cy??w.y,e=P=='pas'?null:perto(x,y,(at?t.rg+20:t.cav?200:145)*pt,u);
  if(e&&dist(u,x,y)<300*pt){if(c.l!=e.id||S.t>c.nx){c.l=e.id;c.nx=S.t+1.6;if(at||u.ord!='attack'||u.tu!=e.id)ataca(u,e)}return}
  c.l=null;const a=-(w.fy??0),b=w.fx??1,l=hy(a,b)||1,X_=x+a/l*c.o,Y_=y+b/l*c.o;if(dist(u,X_,Y_)>48){if(S.t>c.nx){c.nx=S.t+1.4;move(u,X_,Y_)}}else if(u.ord!='line')para(u);return}
 if(c.t=='rec'){if(S.t>c.t0+2&&(dist(u,...c.xy)<36||!u.mexe)||S.t>c.t0+14){novo(u,{t:'mov'});ajusta(u);const e=perto(u.cx,u.cy,320*pt,u);if(e)vira(u,e.cx,e.cy)}return}
 // parada: a postura decide
 if(!c.p){if(u.ord!='line')return;c.p=pega(u)}const d=dist(u,...c.p.m),che=!u.mexe||d<34;
 if(c.t=='def'){if(u.ord!='line'&&!px&&!u.sq){volta(u,c.p);return}u.firme=che;
  if(che&&S.t>c.nx&&!px&&!u.sq&&(u.mel||0)<3){c.nx=S.t+2.5;const e=perto(u.cx,u.cy,190*pt,u);if(e){const q=dist(u,e.cx,e.cy)||1,fx=mar?Math.cos(u.fa):u.fx,fy=mar?Math.sin(u.fa):u.fy;if(((e.cx-u.cx)*fx+(e.cy-u.cy)*fy)/q<.6){vira(u,e.cx,e.cy);c.p=pega(u)}}}return}
 if(c.saiu!=null){const e=S.units[c.saiu],ok=vale(e,u);if(ok&&(P=='agr'||d<(t.cav?160:115)*pt))return;c.saiu=null;
  if(P=='agr'){const n=perto(u.cx,u.cy,(t.cav?240:170)*pt,u);if(n){c.saiu=n.id;ataca(u,n)}else{novo(u,{t:'mov'});if(u.ord!='line')para(u)}}else volta(u,c.p);return}
 if(P=='pas'||px||u.sq||!che||u.area||u.holdFire&&at)return;const r=at?(P=='agr'?t.rg*1.6:0):P=='agr'?(t.cav?240:170)*pt:(t.cav?86:62)*pt,e=r?perto(u.cx,u.cy,r,u):null;
 if(e&&!(at&&dist(u,e.cx,e.cy)<t.rg*.95)){c.saiu=e.id;ataca(u,e)}}
function tique(dt){if(!C)return;if(S!==S0||S.ph!==ph0){S0=S;ph0=S.ph;ult=null;for(const u of S.units){u.cmd=null;u.firme=false;u.corre=false;u.raio=0;u.veloz=1}if(C.aim()?.startsWith?.('c:')){C.aim(null);avisa()}}
 for(const u of S.units){if(u.corre&&u.mexe){u.folego=Math.max(0,(u.folego??100)-dt*5.5);if(u.fat!==undefined)u.fat=Math.min(100,u.fat+dt*.8);if(u.folego<=0){u.corre=false;S.news.push({t:u.name+': sem fôlego para correr',x:u.cx,y:u.cy})}}else if(u.folego<100)u.folego=Math.min(100,u.folego+dt*2.2);
  if((S.tk+u.id*5)%12==0)pensa(u)}}
// atras(u,v): a tropa u está mesmo atrás de v, e não só um soldado perdido no meio dela
// Defender: de frente e contra tiros, a tropa perde cerca de 30% menos, e a carga chega com metade da força. Pelas costas não ajuda
function luta(){const g=window,s0=step;mar=typeof ram=='function'&&typeof foeMean=='function';g.step=function(dt){const t=S.t;s0(dt);if(S.t>t&&!S.over&&!S.wait)tique(dt)};
 const h0=hurt=>function(i,d){return hurt(i,S.units[U[i]].firme&&!costas?d*.68:d)};if(typeof hurt=='function')g.hurt=h0(hurt);
 const frente=(i,e)=>{const v=S.units[U[e]],a=X[i]-X[e],b=Y[i]-Y[e];return(a*(v.fx||0)+b*(v.fy||0))/(hy(a,b)||1)},atras=(u,v)=>{const a=u.cx-v.cx,b=u.cy-v.cy,d=hy(a,b);return d>18&&(a*(v.fx||0)+b*(v.fy||0))/d<-.2},cansa=u=>(u.folego??100)<25?.88:1;
 if(typeof hitMan=='function'){const f=hitMan;g.hitMan=function(i,e,u,mu,o){const v=S.units[U[e]];if(v.firme){const q=frente(i,e);costas=atras(u,v);if(!costas){if(q<-.25)mu*=.65;if(typeof CH!='undefined')CH[i]*=.5}}f(i,e,u,mu*cansa(u),o);costas=false}}
 if(typeof strike=='function'&&strike.length==5){const f=strike;g.strike=function(i,u,t,e,mu){const v=S.units[U[e]];costas=v.firme&&atras(u,v);f(i,u,t,e,mu*cansa(u));costas=false}}
 if(mar){const f=ram;g.ram=function(i,j,u,t,mu){f(i,j,u,t,S.units[U[j]].firme?mu*.68:mu)}}
 const m0=morale;g.morale=function(u){if(u.firme&&u.flk)u.flk*=.45;m0(u);if(u.firme&&!u.broken){u.mor=Math.min(98,u.mor+.35);u.why?.push('firmes na posição')}}}
// ---------- ordens dadas pelo jogador ----------
const LADO={atk:1,gua:1,pat:1};
function garante(){let l=C.sel();if(l.length)return l;const h=C.chefe?.();l=h&&Painel.tropa?.(h)||[];if(!l.length)l=C.minhas();C.poe(l);return l}
function fuga(u){if(C.recua){const p=C.recua(u);if(p)return p}let a=0,b=0;for(const e of S.units){if(e.side==u.side||!(e.n>0)||e.off||e.broken||e.neu||e.hid)continue;const x=u.cx-e.cx,y=u.cy-e.cy,d=hy(x,y)||1;if(d<420){a+=x/d*e.n/(d+30);b+=y/d*e.n/(d+30)}}
 if(!a&&!b){a=-(u.fx||0);b=-(u.fy||(u.side?-1:1))}const l=hy(a,b)||1,q=TI(u).cav?210:mar?170:135;return[lim(u.cx+a/l*q,30,W-30),lim(u.cy+b/l*q,30,H-30)]}
function clica(k){
 if(k.startsWith('m:')){aberto=aberto==k?'':k;C.refaz();return true}
 if(k.startsWith('sel:')){aberto='';const f={pe:u=>!TI(u).cav&&!TI(u).rg||TI(u).jav&&!TI(u).cav||TI(u).vol,cav:u=>TI(u).cav,rg:u=>TI(u).rg&&!TI(u).jav&&!TI(u).vol}[k.slice(4)];C.poe(C.minhas().filter(f));C.refaz();return true}
 if(k.startsWith('form:')){const v=+k.slice(5),us=C.sel();C.toma(us);us.forEach(u=>{u.form=v;u.yl=0;if(u.ord=='line'){slots(u);if(u.cmd)u.cmd.p=null}else{move(u,u.cx,u.cy);limpa([u])}});aberto='';C.refaz();return true}
 if(k.startsWith('p:')){aberto='';const v=k.slice(2),us=garante();C.toma(us);us.forEach(u=>{if(v=='pas')u.holdFire=true;else if(u.postura=='pas')u.holdFire=false;u.postura=v;if(v=='pas'&&(u.cmd?.saiu!=null||!u.cmd&&u.ord!='line')){limpa([u]);para(u)}ajusta(u)});C.refaz();return true}
 if(!k.startsWith('c:')){const us=C.sel();aberto='';if(k=='go'||k=='vol'&&C.volCarga)us.forEach(u=>novo(u,{t:'livre'}));else if(/^(hide|quad|sq|back)$/.test(k))limpa(us);else if(k=='cap')us.forEach(u=>{u.cmd=null;u.firme=u.corre=false;u.raio=0;u.veloz=1;if(u.postura=='pas')u.holdFire=false;u.postura='def'});return false}
 const o=k.slice(2);aberto='';
 if(LADO[o]){if(C.aim()==k){C.aim(null);avisa();C.refaz();return true}garante();C.aim(k);C.refaz();return true}
 const us=garante();C.aim(null);C.toma(us);if(!us.length)return true;
 if(o=='car')us.forEach(u=>{u.holdFire=false;if(u.postura=='pas')u.postura='def';if(C.carga&&(!atira(u)||C.volCarga)){novo(u,{t:'livre'});C.carga(u)}else{const e=perto(u.cx,u.cy,1e9,u);if(e){novo(u,{t:'atk',e:e.id,sempre:1});ataca(u,e)}}ajusta(u)});
 if(o=='def')us.forEach(u=>{if(u.lane&&!S.units.some(e=>e.side!=u.side&&e.n>0&&!e.off&&TI(e).big&&dist(u,e.cx,e.cy)<380))u.lane=false;para(u);novo(u,{t:'def'});ajusta(u)});
 if(o=='par')us.forEach(u=>{u.area=null;u.corre=false;para(u);limpa([u])});
 if(o=='rec')us.forEach(u=>{const p=fuga(u);move(u,...p);novo(u,{t:'rec',xy:p});ajusta(u)});
 if(o=='cor'){const v=!us.every(u=>u.corre);us.forEach(u=>{u.corre=v&&(u.folego??100)>12;if(u.cmd)u.cmd.t0=S.t;ajusta(u)})}
 if(o=='car')S.snd?.push('clash','clash');
 C.refaz();return true}
// toque no campo com uma ordem armada. Devolve true quando a ordem já foi dada
function toca(hit,x,y,hh){const a=C.aim(),us=C.sel();if(!a?.startsWith?.('c:')||!us.length)return false;const o=a.slice(2),meu=hit&&hit.side==C.lado();
 if(o=='atk'&&meu){avisa('Essa tropa é sua. Toque num inimigo ou no chão.');return true}
 if(o=='gua'){const h=hh||!meu&&S.heroes.find(h=>h.alive&&!h.out&&!h.off&&h.side==C.lado()&&hy(h.x-x,h.y-y)<30);if(!h&&!meu||meu&&us.length==1&&us[0]==hit){avisa('Toque em outra tropa sua ou num comandante seu.');return true}
  let i=0;C.toma(us);us.forEach(u=>{if(!h&&u==hit)return;const o=(i&1?-1:1)*(62+(i>>1)*70);i++;novo(u,h?{t:'gua',h:h.k,o}:{t:'gua',u:hit.id,o});u.cmd.nx=0})}
 else if(o=='atk'&&hit)feito(us,hit,x,y,1);
 else{let mx=0,my=0;us.forEach(u=>{mx+=u.cx/us.length;my+=u.cy/us.length});const de=us.map(u=>[u.cx,u.cy]),pa=us.map(u=>[lim(x+u.cx-mx,20,W-20),lim(y+u.cy-my,20,H-15)]);C.ordem(us,null,x,y);
  us.forEach((u,i)=>novo(u,o=='pat'?{t:'pat',pts:[de[i],pa[i]],i:1}:{t:'ava',xy:pa[i]}))}
 us.forEach(ajusta);C.aim(null);avisa();S.fx.push({k:'o',x,y:C.up?y-C.up(x,y):y,t:0,d:.35,r:7});return true}
// toque comum: a batalha já moveu ou atacou; aqui fica guardado o que a tropa está fazendo. Dois toques no mesmo ponto: correndo
function feito(us,hit,x,y,dar){const ag=performance.now(),dois=ult&&ag-ult[2]<420&&hy(ult[0]-x,ult[1]-y)<26;ult=[x,y,ag];if(dar)C.ordem(us,hit,x,y);
 us.forEach(u=>{if(hit&&hit.side!=u.side){if(u.postura=='pas')u.postura='def';novo(u,{t:'atk',e:hit.id});if(atira(u))ataca(u,hit)}else novo(u,{t:'mov'});if(dois&&(u.folego??100)>12)u.corre=true;ajusta(u)})}
// ---------- barra ----------
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC={atk:'M4 3l13 13M20 3L7 16M3.5 14.5l6 6M20.500 14.500l-6 6M6.500 17.500L3 21M17.500 17.500L21 21',car:'M4 5l7 7-7 7M12 5l7 7-7 7',def:'M12 3l8 2.500V12q0 6-8 9.500Q4 18 4 12V5.500zM12 7v10M8 11h8',gua:'M12 2.500l8 3V12q0 6-8 9.500Q4 18 4 12V5.500zM12 7.500a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400M8 16.500q4-5 8 0',pat:'M4 8h13l-4-4M20 16H7l4 4',rec:'M9 4L4 9l5 5M4 9h10a5.500 5.500 0 0 1 0 11H8',par:'M8 3h8l5 5v8l-5 5H8l-5-5V8zM9 9h6v6H9z',cor:'M14.500 3.500a1.600 1.600 0 1 0 0 .01M5 10l4-3 4.500 1.500L16 12h3.500M12 8l-2.500 6 4.500 2.500.5 5M9.500 14L8 18H4',
 agr:'M12 2.500q1 4 4 7t2 7q-2 5-6 5t-6-5q-1-4 2-7 0 3 2 4 2-5 2-11',dfs:'M5 21V9l-1-1V4h3v2h3V4h4v2h3V4h3v4l-1 1v12zM10 21v-5h4v5',pas:'M6 21V3M6 4h12l-3 4 3 4H6M3 3l18 18',
 form:'M4 6h16M4 12h16M4 18h16','f0':'M3 9h18M3 15h18','f1':'M12 4l9 16M12 4L3 20M12 11l4 8M12 11l-4 8','f2':'M3 7q9 13 18 0M6 5q6 8 12 0','f3':'M5 5h14v14H5zM9 9h6v6H9z',tiro:'M5 3q12 9 0 18M5 3v18M3 12h17M17 9l3 3-3 3',area:'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 2v5M12 17v5M2 12h5M17 12h5',hold:'M7 7h10v10H7z',free:'M4 20L19 5M12 5h7v7M4 15v5h5',vol:'M4 7h12M4 12h12M4 17h12M19 7v.01M19 12v.01M19 17v.01',
 tropa:'M8 8a3 3 0 1 0 0 .01M16 8a3 3 0 1 0 0 .01M3 19q5-7 10 0M12 19q4-7 9 0',multi:'M8 8a3 3 0 1 0 0 .01M16 8a3 3 0 1 0 0 .01M3 19q5-7 10 0M12 19q4-7 9 0',ficha:'M4 5h7v14H4zM13 5h7v14h-7',none:'M6 6l12 12M18 6L6 18',cap:'M6 21V4h12l-3 4 3 4H6',all:'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 9h6v6H9z',pe:'M12 4a2 2 0 1 0 0 .01M12 8v7M8 11h8M9 21l3-6 3 6',cav:'M5 20v-6q0-5 6-6l3-4 2 3 4 3-1.500 3-4-.5L16 20M9 20v-4',
 wall:'M5 5h14v6q0 6-7 9-7-3-7-9z',tight:'M5 5h14v6q0 6-7 9-7-3-7-9z',wedge:'M12 4l8 15H4z',lane:'M5 4v16M10 4v16M15 4v16M20 4v16',quad:'M5 5h14v14H5zM9 9h6v6H9z',sq:'M5 5h14v14H5zM9 9h6v6H9z',qt:'M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7zM4 13h7v7H4z',karr:'M4 9h13l-4-4M20 15H7l4 4',ab:'M12 3l2.600 5.800 6.400.7-4.800 4.200 1.400 6.300L12 16.800 6.400 20l1.400-6.300L3 9.500l6.400-.7z',greek:'M12 3q7 8 4 13-4 6-8 0-2-5 2-7 0 3 2 3 2-3 0-9z',gun:'M4 16l12-7 3 4-12 6zM7 20a2 2 0 1 0 0-.01',hide:'M4 20l5-12 4 7 3-5 4 10z',trump:'M4 10v4h3l11 5V5L7 10z',ram:'M3 12h12M11 7l6 5-6 5M20 5v14',board:'M4 17q8 5 16 0M12 15V4l6 6h-6',seta:'M7 14l5-5 5 5'};
const ORD=[['atk','Atacar','Escolha um inimigo, ou um ponto do campo para avançar lutando'],['car','Carregar','Vai para cima do inimigo mais perto e só para quando não houver mais nenhum'],['def','Defender','Firma a posição: perde menos gente de frente e segura a carga, mas não persegue'],['gua','Proteger','Acompanha outra tropa ou um comandante e ataca quem chegar perto'],['pat','Patrulhar','Vai e volta entre dois pontos e ataca quem aparecer'],['rec','Recuar','Larga a luta e se afasta do inimigo. Quem recua apanha pelas costas'],['par','Parar','Cancela a ordem e fica onde está'],['cor','Correr','Mais rápido por pouco tempo. Cansada, a tropa anda e luta pior']];
const POS=[['agr','Agressiva','Ataca quem aparecer e persegue'],['def','Defensiva','Ataca só quem chega perto e volta ao posto'],['pas','Não atacar','Segura o tiro e só se defende']];
const AV={atk:'Atacar: toque num inimigo, ou no chão para avançar lutando',gua:'Proteger: toque na tropa ou no comandante que ela vai proteger',pat:'Patrulhar: toque até onde ela deve ir e voltar',area:'Mirar: toque onde os tiros devem cair'};
const GF=['form','wall','tight','wedge','lane','quad','sq','qt','karr'],GT=['free','hold','area','vol'],GP=['multi','ficha','cap','none'],FN_=['Em linha','Em cunha','Em crescente','Em quadrado'];
const bt=(o,ic,t,q={})=>`<button data-o="${o}"${q.k?` data-t="${q.k}" aria-keyshortcuts="${q.k}"`:''}${q.d?` title="${q.d}"`:''}${q.off?' disabled':''}${q.on!==undefined?` aria-pressed="${!!q.on}"`:''}${q.m?` aria-haspopup="true" aria-expanded="${!!q.ab}"`:''} class="${[q.on?'on':'',q.c||''].join(' ').trim()}">${sv(IC[ic]||IC.car)}<span>${t}</span>${q.k?`<kbd>${q.k}</kbd>`:''}${q.m?sv(IC.seta):''}</button>`;
function pinta(b){const o=$('ord'),us=C.sel(),a=C.aim(),tem=Object.fromEntries(b.map(q=>[q[0],q])),todos=f=>us.length>0&&us.every(f),rol=o.querySelector('.rola')?.scrollLeft||0;
 const ord=ORD.filter(([k])=>!(k=='cor'&&mar)).map(([k,t,d],i)=>{const l=mar&&k=='car'?'Caçar':t;return bt('c:'+k,k,l,{k:i+1,d,on:a=='c:'+k||(k=='cor'?todos(u=>u.corre):k=='car'?todos(u=>u.cmd?.sempre||u.cmd?.t=='livre'):k=='atk'?todos(u=>/^(atk|ava)$/.test(u.cmd?.t)&&!u.cmd.sempre):k!='par'&&todos(u=>u.cmd?.t==k)),c:k})}).join('');
 const pos=POS.map(([k,t,d])=>bt('p:'+k,k=='def'?'dfs':k,t,{d,on:todos(u=>(u.postura||'def')==k)})).join('');
 let h=`<div class="gr" role="group" aria-label="Ordens">${ord}</div>${largo.matches?`<div class="gr" role="group" aria-label="Postura">${pos}</div>`:''}`,men='';
 const item=k=>{const q=tem[k];return bt(k,k,q[1],{on:q[2],off:q[3]})},abre=(id,ic,t,itens)=>{if(!itens)return'';if(aberto=='m:'+id)men=itens;return bt('m:'+id,ic,t,{m:1,ab:aberto=='m:'+id,c:'mn'+(aberto=='m:'+id?' aberto':'')})};
 const pa=us.length&&us.every(u=>(u.postura||'def')==(us[0].postura||'def'))?POS.find(q=>q[0]==(us[0].postura||'def')):null;
 let ms=largo.matches?'':abre('pos',pa?pa[0]=='def'?'dfs':pa[0]:'dfs',pa?pa[1]:'Postura',pos);
 if(us.length){const f=us.every(u=>u.form==us[0].form)?us[0].form||0:-1,fi=(tem.form?FN_.map((n,i)=>bt('form:'+i,'f'+i,n,{on:f==i})).join(''):'')+GF.slice(1).filter(k=>tem[k]).map(item).join('');
  ms+=abre('form','form','Formação',fi)+abre('tiro','tiro','Tiro',GT.filter(k=>tem[k]).map(item).join(''))+abre('tropa','tropa',us.length>1?us.length+' tropas':'Tropa',GP.filter(k=>tem[k]).map(item).join(''))}
 else{const m=C.minhas(),t=(k,n,f)=>m.some(f)&&m.some(u=>!f(u))?bt('sel:'+k,k=='rg'?'tiro':k,n,{}):'';ms+=abre('esc','all','Escolher',bt('all','all','Todos',{})+(mar?'':t('pe','A pé',u=>!TI(u).cav&&(!TI(u).rg||TI(u).jav||TI(u).vol))+t('cav','A cavalo',u=>TI(u).cav)+t('rg','Atiradores',u=>TI(u).rg&&!TI(u).jav&&!TI(u).vol)));if(C.chefe?.()&&tem.none)ms+=item('none')}
 const usados=[...GF,...GT,...GP,'go','all','back'],esp=b.filter(q=>!usados.includes(q[0])||!us.length&&q[0]=='qt').map(([k,t,on,off])=>bt(k,k,t,{on,off,c:k=='ab'?'ab':''})).join('');
 h+=`<div class="gr" role="group" aria-label="${us.length?'Ajustes':'Selecionar'}">${ms}</div>`+(esp?`<div class="gr" role="group" aria-label="Ações especiais">${esp}</div>`:'');
 const f=document.activeElement?.closest?.('#ord')?.querySelector?.(':focus')?.dataset.o;o.innerHTML=`<div class="rola">${h}</div>`;o.firstChild.scrollLeft=rol;if(f)o.querySelector(`[data-o="${f}"]`)?.focus({preventScroll:true});
 if(!pop){pop=document.createElement('div');pop.id='ordM';$('foot').append(pop);pop.onclick=e=>o.onclick(e);addEventListener('pointerdown',e=>{if(aberto&&!e.target.closest('#ordM,[data-o^="m:"]')){aberto='';C.refaz()}},true);addEventListener('keydown',e=>{if(e.key!='Escape')return;if(aberto){aberto='';C.refaz()}avisa()})}
 pop.hidden=!men;if(men){pop.innerHTML=men;const q=o.querySelector('.mn.aberto').getBoundingClientRect();pop.style.bottom=innerHeight-q.top+9+'px';pop.style.left=lim(q.left+q.width/2-pop.offsetWidth/2,8,Math.max(8,Math.min(innerWidth-8,o.getBoundingClientRect().right)-pop.offsetWidth))+'px'}
 avisa()}
// aviso do que falta tocar, logo acima da barra
let avT=0;function avisa(t){if(!dica){dica=document.createElement('div');dica.id='ordA';dica.setAttribute('role','status');$('tropa').prepend(dica)}clearTimeout(avT);const a=C.aim();const x=t||AV[a?.startsWith?.('c:')?a.slice(2):a]||'';if(dica.textContent!=x)dica.textContent=x;dica.hidden=!x;$('cv').classList.toggle('mira',!!a);if(t)avT=setTimeout(()=>avisa(),2600)}
// o que a tropa está fazendo, em palavras
function diz(u){const c=u.cmd,n=c&&(c.t=='gua'?(c.h!=null?S.heroes[c.h]?.name:S.units[c.u]?.name):c.t=='atk'?S.units[c.e]?.name:'');const t=!c?'Sob suas ordens':{mov:u.mexe&&u.ord=='line'?'Em marcha':{agr:'Postura agressiva',pas:'Não ataca'}[u.postura]||'Postura defensiva',atk:'Atacando '+n,ava:'Avançando',pat:'Em patrulha',gua:'Protegendo '+n,def:u.firme?'Firme na defesa':'Tomando posição',rec:'Recuando',livre:'Na carga'}[c.t];return t+((u.folego??100)<25?', sem fôlego':u.corre?', correndo':'')+'.'}
// ---------- marcas no campo ----------
function desenha(g,z){if(!C||C.lado()==2)return;const al=C.up||(()=>0),k=1/z,us=C.sel(),P=(x,y)=>[x,y-al(x,y)],seta=(a,b,cor,tr)=>{const[p,q]=P(...a),[r,s]=P(...b),an=Math.atan2(s-q,r-p);g.strokeStyle='#0009';g.lineWidth=4*k;for(let v=0;v<2;v++){g.setLineDash(tr?[8*k,6*k]:[]);g.beginPath();g.moveTo(p,q);g.lineTo(r,s);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(r-Math.cos(an-.5)*11*k,s-Math.sin(an-.5)*11*k);g.lineTo(r,s);g.lineTo(r-Math.cos(an+.5)*11*k,s-Math.sin(an+.5)*11*k);g.stroke();g.strokeStyle=cor;g.lineWidth=2*k}};
 g.save();g.lineCap='round';g.lineJoin='round';
 for(const u of us){const c=u.cmd;if(!c||!(u.n>0))continue;const a=[u.cx,u.cy];if(c.t=='atk'&&S.units[c.e]?.n>0&&!C.unseen?.(S.units[c.e])){const e=S.units[c.e];seta(a,[e.cx,e.cy],'#ff7a5c')}else if(c.t=='ava')seta(a,c.xy,'#ffb04a',1);else if(c.t=='pat'){seta(c.pts[0],c.pts[1],'#f0c96a',1);seta(c.pts[1],c.pts[0],'#f0c96a',1)}else if(c.t=='rec')seta(a,c.xy,'#e9e2cf',1);
  else if(c.t=='gua'){const w=c.h!=null?S.heroes[c.h]:S.units[c.u];if(!w)continue;const x=w.cx??w.x,y=w.cy??w.y,[p,q]=P(x,y);g.strokeStyle='#0009';g.lineWidth=4*k;for(let v=0;v<2;v++){g.beginPath();g.ellipse(p,q,34,24,0,0,7);g.stroke();g.strokeStyle='#8fc7ff';g.lineWidth=2*k}seta(a,[x,y],'#8fc7ff',1)}
  else if(c.t=='mov'&&u.mexe&&c.p&&dist(u,...c.p.m)>60)seta(a,c.p.m,'#f4ecd2',1)}
 for(const u of S.units){if(u.side!=C.lado()||!(u.n>0)||u.off||u.cmd?.t!='def')continue;const[p,q]=P(u.cx,u.cy);g.save();g.translate(p,q);g.scale(k,k);g.translate(-13,-20);g.beginPath();g.moveTo(0,-9);g.lineTo(8,-6.500);g.lineTo(8,1);g.quadraticCurveTo(7,7,0,10);g.quadraticCurveTo(-7,7,-8,1);g.lineTo(-8,-6.500);g.closePath();g.fillStyle=u.firme?'#2f6fb0':'#41525c';g.fill();g.lineWidth=2;g.strokeStyle='#f5e9c8';g.stroke();g.restore()}
 g.restore()}
function liga(c){C=c;luta();largo.onchange=()=>{if(!$('foot').hidden)C.refaz()};}
return{liga,pinta,clica,toca,feito,limpa,diz,desenha,avisa}})();
