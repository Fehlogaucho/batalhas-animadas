import {ALL,ERAS,eraDe} from './data.js';
import {C} from './comandantes.js';
import {makeExtras} from './extras.js';
import {makeLados} from './lados.js';
import {Abertura,deveTocar} from './abertura.js';
const I=window.I18N,tr=s=>I?I.tr(s):s;
import {makeGlobe,PATCH} from './globe.js';
import {makeSound} from './sound.js';
const $=i=>document.getElementById(i),body=document.body,sysCalm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- configurações ---------- */
const CFG0={amb:70,fx:70,graf:'auto',nuvens:true,terr:true,futuras:true,brasas:true,calmo:sysCalm,ritmo:'normal',grande:false,abreSempre:false};let cfg={...CFG0};
try{cfg={...cfg,...JSON.parse(localStorage.getItem('batalhas_cfg')||'{}')}}catch{}
let calm=cfg.calmo;const RIT={calmo:9.5,normal:6.5,rapido:4};
/* ---------- filtro: o mapa e o disco só conhecem B, a lista visível ---------- */
let idades=new Set(),B=ALL,N=B.length;
const lista=()=>{const l=ALL.filter(b=>(cfg.futuras||b.st==='pronta')&&(!idades.size||idades.has(eraDe(b.ano))));return l.length?l:ALL.filter(b=>!idades.size||idades.has(eraDe(b.ano)))};
B=lista();N=B.length;
const ano=y=>y<0?`${-y} a.C.`:`${y}`,wide=()=>innerWidth>=900;
let i=B.findIndex(b=>b.st==='pronta'),pos=i,mode='menu',globe=false,auto=0,G=null,anim=null,busy=false,last=0;
try{const s=B.findIndex(b=>b.id===localStorage.getItem('batalha'));if(s>=0)pos=i=s}catch{}
const snd=makeSound();

// no disco, 'av. J.-C.', 'v. Chr.' etc. não cabem: usa o ano negativo
const anoCurto=y=>I&&y<0&&['fr','de','ru','zh'].includes(I.lang)?`−${-y}`:tr(ano(y));

/* ---------- alvos da câmera ---------- */
const asp=()=>innerWidth/innerHeight;
function menuCam(){const L=wide();return{C:1,tilt:0,D:L?92:Math.max(110,114/(.63*Math.min(asp(),1)*1.02)-57),sx:L?.205:0,sy:L?-.02:-.07}}
const mapCam=()=>globe?(wide()?{C:1,D:92,tilt:.1,sx:.12,sy:-.01}:{C:1,D:190,tilt:.1,sx:0,sy:-.18}):(wide()?{C:.34,D:64,tilt:.46,sx:.05,sy:-.05}:{C:.34,D:66,tilt:.45,sx:0,sy:-.18});
// na Europa e no Mediterrâneo a câmera puxa um pouco para o centro, para as batalhas vizinhas caberem na tela
const foco=b=>{const p=PATCH.eu,k=!globe&&wide()&&b.lo>p[0]&&b.lo<p[2]&&b.la>p[1]&&b.la<p[3]?.3:0;return{lo:b.lo+(19-b.lo)*k,la:b.la+(40-b.la)*k}};
const eas=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,wrap=d=>((d+540)%360+360)%360-180;
function fly(to,dur){if(!G)return;const S=G.S,f={...S};const dl=to.lo===undefined?0:wrap(to.lo-f.lo),da=to.la===undefined?0:to.la-f.la,dist=Math.hypot(dl*Math.cos((f.la||0)*.0174),da);
 const flat=f.C<.5&&(to.C??f.C)<.5;const bump=flat?Math.min(1,Math.max(0,dist-14)/70):0;dur??=1.1+Math.min(1.5,dist/50);if(calm)dur=.01;
 anim={t:0,dur,step(k){const s=eas(k),m=Math.sin(Math.PI*s);S.lo=f.lo+dl*s;S.la=f.la+da*s;for(const q of['tilt','sx','sy'])S[q]=f[q]+((to[q]??f[q])-f[q])*s;
  const c0=Math.log(f.C),c1=Math.log(to.C??f.C);S.C=Math.min(1,Math.exp(c0+(c1-c0)*s)+m*bump*.6);S.D=Math.exp(Math.log(f.D)+(Math.log(to.D??f.D)-Math.log(f.D))*s)*(1+m*bump*.9)}}}
const patchOf=b=>Object.keys(PATCH).find(k=>{const p=PATCH[k];return b.lo>p[0]+2&&b.lo<p[2]-2&&b.la>p[1]+1&&b.la<p[3]-1});

/* ---------- mapa: a batalha escolhida grande (#hero) e as outras em medalhões que saem do seu ponto e procuram espaço livre ---------- */
const nome=b=>b.n.replace(/, \d+$/,'');
const allPins=ALL.map(b=>{const e=document.createElement('button'),ok=b.st==='pronta';e.className='pin off'+(ok?'':' f');e.setAttribute('aria-label',`${b.n}, ${ano(b.ano)}`);e.innerHTML=`<img src="art/${ok?'p':'m'}_${b.id}.webp" alt="" draggable="false"><span>${ok?nome(b):b.n}<small>${ano(b.ano)}</small></span>`;
 e.firstChild.onerror=function(){this.onerror=null;this.src=`art/m_${b.id}.webp`};e.onclick=()=>{if(moved)return;stopAuto();pick(B.indexOf(b));M.abrir(b,e)};$('pins').append(e);return{e,b,ok,x:0,y:0,ox:0,oy:0,c:-1,novo:1}});let pins=allPins.filter(p=>B.includes(p.b));for(const p of allPins)if(!pins.includes(p))p.e.hidden=true;
$('heroB').onclick=()=>{if(moved)return;stopAuto();M.abrir(B[i],$('heroB'))};
const medir=()=>{for(const p of allPins)p.w=0};
const CAND=[];for(const r of[62,96,134,176,224])for(let a=0;a<16;a++)CAND.push([Math.cos(a*Math.PI/8)*r,Math.sin(a*Math.PI/8)*r*.8,r]);
const cobre=(a,b,m=0)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0])+m)*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])+m);
const caixa=(p,c)=>{const x=p.x+c[0],y=p.y+c[1],h=p.h/2;return c[0]>=0?[x-h,y-h,x-h+p.w,y+h]:[x+h-p.w,y-h,x+h,y+h]};
// altura em que o disco começa, na coluna x
const topoDisco=x=>{const w=innerWidth,r=Math.max(360,w*.86),d=x-w/2;return innerHeight-dl.clientHeight+30+r-Math.sqrt(Math.max(0,r*r-d*d))};
let sel=[0,0,0],hw=340,volta=0;
function arruma(){const q=$('plate').getBoundingClientRect(),W=innerWidth,H=innerHeight,L=wide();
 const solid=[[sel[0]-hw*.44,sel[1]-hw*.62,sel[0]+hw*.44,sel[1]+hw*.2],[q.left-10,L?q.top-14:q.top-52,L?q.right+16:W,H],[0,0,L?90:62,64],[W-(L?230:200),0,W,64]];
 for(let n=0;n<12;n++)solid.push([W*n/12,Math.min(topoDisco(W*n/12),topoDisco(W*(n+1)/12))-34,W*(n+1)/12,H]);
 if(L){const y=$('pN').getBoundingClientRect(),y0=y.top+y.height/2,x0=q.left+230,x1=sel[0]-hw*.4;for(let n=0;n<=10;n++){const k=n/10,s=k*k*(3-2*k),X=x0+(x1-x0)*k,Y=y0+(sel[1]-y0)*s;solid.push([X-26,Y-14,X+26,Y+14])}}
 const vis=pins.filter(p=>p.v),dots=vis.map(p=>[p.x-9,p.y-9,p.x+9,p.y+9]);
 for(const p of vis.sort((a,b)=>b.ok-a.ok)){let best=1e9,bi=0;CAND.forEach((c,n)=>{const b=caixa(p,c);let s=c[2]*.5+(n===p.c?-60:0);for(const o of solid)s+=cobre(b,o,8)*.6;for(const o of dots)s+=cobre(b,o)*.25;s+=(Math.max(0,8-b[0])+Math.max(0,b[2]-W+8)+Math.max(0,8-b[1]))*30;if(s<best){best=s;bi=n}});p.c=bi;p.bad=best>420;solid.push(caixa(p,CAND[bi]))}}
function placePins(t){if(!G)return;const S=G.S,s=B[i],h=$('hero');sel=G.project(s.lo,s.la);if(volta%8===0)hw=h.offsetWidth;h.style.transform=`translate3d(${(sel[0]-hw/2).toFixed(1)}px,${(sel[1]-hw*.66).toFixed(1)}px,0)`;h.style.visibility=sel[2]>.05?'':'hidden';
 const lim=wide()?0:$('plate').offsetTop-50;
 for(const p of pins){const[x,y,f]=G.project(p.b.lo,p.b.la);p.x=x;p.y=y;p.v=p.b!==s&&f>(S.C>.6?.18:.06)&&x>0&&x<innerWidth&&y>20&&y<(lim||topoDisco(x));if(p.v&&!p.w){p.w=p.e.offsetWidth;p.h=p.e.offsetHeight}}
 if(volta++%8===0)arruma();
 for(const p of pins){p.e.classList.toggle('off',!p.v||!!p.bad);if(!p.v){p.novo=1;continue}const c=CAND[p.c<0?0:p.c];if(p.novo){p.ox=c[0];p.oy=c[1];p.novo=0}p.ox+=(c[0]-p.ox)*.14;p.oy+=(c[1]-p.oy)*.14;const r=c[0]<0;p.e.classList.toggle('r',r);p.e.style.transform=`translate3d(${(p.x+p.ox+(r?p.h/2-p.w:-p.h/2)).toFixed(1)}px,${(p.y+p.oy-p.h/2).toFixed(1)}px,0)`}
 fios(t)}
const lc=$('ln'),lx=lc.getContext('2d');
function fios(t){const q=Math.min(devicePixelRatio,2),W=innerWidth,H=innerHeight,cw=Math.round(W*q),ch=Math.round(H*q);if(lc.width!==cw||lc.height!==ch){lc.width=cw;lc.height=ch}lx.setTransform(q,0,0,q,0,0);lx.clearRect(0,0,W,H);lx.lineCap='round';
 for(const p of pins){if(!p.v)continue;const L=Math.hypot(p.ox,p.oy)||1,k=(L-p.h/2-4)/L;
  if(!p.bad){lx.beginPath();lx.moveTo(p.x,p.y);lx.quadraticCurveTo(p.x+p.ox*.12,p.y+p.oy*.75,p.x+p.ox*k,p.y+p.oy*k);lx.strokeStyle=p.ok?'#ffd9b8c8':'#d9bfb166';lx.lineWidth=p.ok?1.8:1.2;lx.stroke()}
  lx.beginPath();lx.arc(p.x,p.y,p.ok?5:3.5,0,7);lx.fillStyle=p.ok?'#ff8f4f':'#c9ab9d';lx.fill();lx.lineWidth=2;lx.strokeStyle='#14060d';lx.stroke()}
 const[x,y,f]=sel;if(f<.05)return;
 for(let n=0;n<2;n++){const k=calm?.3+n*.4:(t*.28+n*.5)%1;lx.beginPath();lx.ellipse(x,y,hw*(.4+k*.36),hw*(.23+k*.2),0,0,7);lx.strokeStyle=`rgba(255,190,130,${(1-k)*.55})`;lx.lineWidth=2;lx.stroke()}
 // fio que liga o nome à batalha
 if(!wide()||$('plate').classList.contains('sw'))return;const d=document.createRange();d.selectNodeContents($('pN'));const e=d.getBoundingClientRect(),ax=e.right+18,ay=e.top+e.height/2,bx=x-hw*.42;if(bx-ax<30)return;
 const g=lx.createLinearGradient(ax,0,bx,0);g.addColorStop(0,'#ffd9b800');g.addColorStop(.25,'#ffd9b8cc');g.addColorStop(1,'#ffd9b8');lx.beginPath();lx.moveTo(ax,ay);lx.bezierCurveTo(ax+(bx-ax)*.5,ay,bx-(bx-ax)*.35,y,bx,y);lx.strokeStyle=g;lx.lineWidth=2;lx.stroke()}

/* ---------- escolha ---------- */
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>',dur=d=>d.replace(':',' min ');
const act=b=>b.st==='pronta'?`<button class="pill" data-run>Entrar na batalha</button>`:`<span class="st">${b.st==='criando'?'Em criação':'Batalha futura'}</span>`;
let swT;
// comandante principal de cada lado: o código é o do retrato em art/c_<batalha>_<código>.webp
const DUELO={aljubarrota:['nun','jua'],tuiuti:['oso','dia'],salamina:['tem','xer'],gaugamela:['ale','dar'],canas:['var','ann'],zama:['cip','ani'],alesia:['ces','ver'],poitiers732:['car','abd'],constantinopla:['con','meh'],sekigahara:['iey','ish'],guararapes:['bar','bri'],waterloo:['wel','nap']};
const duelo=b=>(DUELO[b.id]||[]).map(k=>{const c=C.find(c=>c.r[b.id]?.[2]===k);return c?`<button data-c="${c.id}" aria-label="${c.n}" title="${c.n}"><img src="art/c_${b.id}_${k}.webp" alt=""></button>`:''}).join('');
// o nome encolhe só quando não cabe
function cabe(){const h=$('pN');h.style.fontSize='';let z=parseFloat(getComputedStyle(h).fontSize);while(h.scrollWidth>h.clientWidth+1&&z>28)h.style.fontSize=(z-=3)+'px'}
function plate(){const b=B[i];$('duel').innerHTML=duelo(b);$('pN').textContent=b.n.replace(/, \d+$/,'');$('pD').textContent=`${b.data[0].toUpperCase()+b.data.slice(1)} · ${b.l}`;$('pT').textContent=b.q;$('pA').textContent=b.a;$('pB').textContent=b.b;$('pL').textContent=I&&I.lang!=='pt'&&b.st==='pronta'&&!b.idiomas?'Os textos desta batalha ainda estão só em português.':'';$('pX').innerHTML=act(b)+(b.film?`<button class="rd" data-film aria-label="Ver o filme de abertura, ${dur(b.film)}">${PLAY}</button>`:'')+`<button class="pill ghost" data-dos>Ver dossiê</button>`;
 cabe();requestAnimationFrame(cabe);$('dial').setAttribute('aria-valuemax',N);$('dial').setAttribute('aria-valuenow',i+1);$('dial').setAttribute('aria-valuetext',`${b.n}, ${ano(b.ano)}`)}
function pick(k,o={}){k=Math.max(0,Math.min(N-1,k));const ch=k!==i;i=k;try{localStorage.setItem('batalha',B[i].id)}catch{}
 if(!o.dial)dialTo(i);if(ch||o.force){const h=$('hero');h.classList.remove('in');h.firstElementChild.src=`art/h_${B[i].id}.webp`;void h.offsetWidth;h.classList.add('in');$('plate').classList.add('sw');clearTimeout(swT);swT=setTimeout(()=>{plate();$('plate').classList.remove('sw')},calm?0:260);snd.hit()}
 if(G){G.terr(B[i].id);G.patch(patchOf(B[i]))}
 if(mode==='map')fly({...mapCam(),...foco(B[i])})}
$('plate').onclick=e=>{const ir=e.target.closest('[data-run]');if(ir){stopAuto();M.abrir(B[i],ir)}if(e.target.closest('[data-film]'))film(B[i]);if(e.target.closest('[data-dos]')){stopAuto();dossier(e.target)}const c=e.target.closest('[data-c]');if(c){stopAuto();X.ficha(c.dataset.c,B[i].id,c)}};

function toMap(){if(mode==='map')return;mode='map';body.classList.add('map');snd.start();G?.europe();pick(i,{force:1});fly({...mapCam(),...foco(B[i])},calm?.01:3)}
function toMenu(){stopAuto();mode='menu';body.classList.remove('map');fly({...menuCam(),la:24},calm?.01:2.4)}
$('go').onclick=()=>{filtrar([]);toMap()};$('back').onclick=toMenu;
$('tour').onclick=()=>{filtrar([]);pos=i=0;toMap();setAuto(true)};
$('films').onclick=()=>{cine(true)};
$('view').onclick=()=>{globe=!globe;$('view').setAttribute('aria-pressed',globe);$('view').textContent=globe?'Mapa':'Globo';fly({...mapCam(),...foco(B[i])},calm?.01:2)};
function setAuto(v){auto=v?RIT[cfg.ritmo]:0;$('auto').setAttribute('aria-pressed',!!v)}const stopAuto=()=>setAuto(false);
$('auto').onclick=()=>setAuto(!auto);
$('snd').onclick=()=>{const on=snd.toggle();$('snd').setAttribute('aria-pressed',on)};snd.onchange=on=>{$('snd').setAttribute('aria-pressed',on);X?.som(on)};

/* ---------- arrastar e aproximar o mapa ---------- */
const cv=$('gl'),pt=new Map();let moved=false,vx=0,vy=0,pd=0;
const area=[cv,$('pins')];
function dn(e){if(mode!=='map')return;pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1){moved=false;vx=vy=0}pd=0}
function mv(e){const p=pt.get(e.pointerId);if(!p||!G||mode!=='map')return;const dx=e.clientX-p[0],dy=e.clientY-p[1];
 if(pt.size===1){if(!moved&&Math.hypot(dx,dy)<7)return;moved=true;stopAuto();anim=null;const S=G.S,k=.63*S.D/innerHeight*(S.C>.5?.9:1);vx=-dx*k/Math.max(.35,Math.cos(S.la*.0174)**(S.C>.5?1:0));vy=dy*k/(S.C>.5?1:1.26*Math.cos(S.tilt));move(vx,vy)}
 p[0]=e.clientX;p[1]=e.clientY;
 if(pt.size===2){moved=true;stopAuto();const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)scale(pd/d);pd=d}}
const up=e=>{pt.delete(e.pointerId);pd=0};
const move=(x,y)=>{const S=G.S;S.lo=wrap(S.lo+x);S.la=Math.max(-58,Math.min(72,S.la+y))};
const scale=k=>{anim=null;const S=G.S;S.D=Math.max(globe?60:20,Math.min(globe?420:170,S.D*k))};
for(const a of area)a.addEventListener('pointerdown',dn);addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();if(mode==='map'&&G){stopAuto();scale(Math.exp(e.deltaY*.0012))}},{passive:false});
$('pins').addEventListener('wheel',e=>{if(mode==='map'&&G)scale(Math.exp(e.deltaY*.0012))},{passive:true});

/* ---------- disco do tempo ---------- */
const dl=$('dial'),dc=dl.firstElementChild,dx=dc.getContext('2d');let dTo=pos,dDrag=null,dV=0,dW=0,dH=0,tick=Math.round(pos),dDirty=true;
const thumbs=Object.fromEntries(ALL.map(b=>{const m=new Image();m.src=`art/m_${b.id}.webp`;m.onload=()=>dDirty=true;return[b.id,m]}));
const dialTo=k=>{dTo=k;dDirty=true};
function yearAt(p){const a=Math.max(0,Math.min(N-1,Math.floor(p))),b=Math.min(N-1,a+1);return Math.round(B[a].ano+(B[b].ano-B[a].ano)*Math.max(0,Math.min(1,p-a)))}
function arcText(t,r,a,cx,cy,font,col,sp=0){dx.font=font;dx.fillStyle=col;const w=[...t].map(c=>dx.measureText(c).width+sp),tot=w.reduce((x,y)=>x+y,0);let an=a-tot/2/r;[...t].forEach((c,k)=>{const m=an+w[k]/2/r;dx.save();dx.translate(cx+Math.sin(m)*r,cy-Math.cos(m)*r);dx.rotate(m);dx.fillText(c,0,0);dx.restore();an+=w[k]/r})}
function drawDial(){const w=dl.clientWidth,h=dl.clientHeight,q=Math.min(devicePixelRatio,2);if(w!==dW||h!==dH){dW=w;dH=h;dc.width=w*q;dc.height=h*q}dx.setTransform(q,0,0,q,0,0);dx.clearRect(0,0,w,h);
 const cx=w/2,top=30,r=Math.max(360,w*.86),cy=top+r,st=Math.min(.24,86/r),A=k=>(k-pos)*st,ring=(ra,rb,f)=>{dx.beginPath();dx.arc(cx,cy,ra,-Math.PI,0);dx.arc(cx,cy,rb,0,-Math.PI,true);dx.closePath();dx.fillStyle=f;dx.fill()};
 let g=dx.createRadialGradient(cx,cy,r-120,cx,cy,r);g.addColorStop(0,'#2a0b18');g.addColorStop(.5,'#4b1426');g.addColorStop(.93,'#7a2330');g.addColorStop(1,'#ffb47a');ring(r,r-140,g);ring(r-3,r-4.5,'#1c0813');
 dx.textAlign='center';dx.textBaseline='alphabetic';
 // eras
 const EC=['#8f3324','#6b2a5c','#275f63','#5a3a2c'];ERAS.forEach(([id,n0],k)=>{const n=tr(n0);const a=B.findIndex(q=>eraDe(q.ano)===id),b=B.findLastIndex(q=>eraDe(q.ano)===id)+1;if(a<0)return;const x=A(a-.5),y=A(b-.5);if(y<-1||x>1)return;dx.beginPath();dx.arc(cx,cy,r-84,-Math.PI/2+x+.004,-Math.PI/2+y-.004);dx.arc(cx,cy,r-106,-Math.PI/2+y-.004,-Math.PI/2+x+.004,true);dx.closePath();dx.fillStyle=EC[k];dx.fill();
  dx.font='700 15px "Alegreya Sans",sans-serif';const vis=Math.asin(Math.min(1,w/2/r)),half=(dx.measureText(n).width/2+n.length*.15+9)/(r-100),l=Math.max(x,-vis)+half,rr=Math.min(y,vis)-half;if(l<=rr)arcText(n,r-100,Math.max(l,Math.min(rr,0)),cx,cy,'700 15px "Alegreya Sans",sans-serif','#fbeedd',.3)});
 for(let k=0;k<N;k++)for(let m=0;m<8;m++){const a=A(k+m/8);if(Math.abs(a)>.9||(k===N-1&&m))continue;dx.save();dx.translate(cx+Math.sin(a)*r,cy-Math.cos(a)*r);dx.rotate(a);dx.fillStyle=m?'#ffd2a866':'#ffe6cc';dx.fillRect(-.8,m?7:6,1.600,m?6:11);dx.restore()}
 for(let k=0;k<N;k++){const a=A(k);if(Math.abs(a)>.9)continue;const s=1-Math.min(1,Math.abs(k-pos));arcText(anoCurto(B[k].ano),r-(76-0*s),a,cx,cy,`800 ${14+2*s}px "Alegreya Sans",sans-serif`,s>.5?'#fff3e2':'#e5bfae');
  const rr=r-40,x=cx+Math.sin(a)*rr,y=cy-Math.cos(a)*rr,z=19+4*s;dx.beginPath();dx.arc(x,y,z,0,7);dx.fillStyle=s>.5?'#ff8f4f':B[k].st==='pronta'?'#2f8f62':'#2a0b18';dx.fill();dx.save();dx.beginPath();dx.arc(x,y,z-2.500,0,7);dx.fillStyle='#8c3a35';dx.fill();dx.clip();const im=thumbs[B[k].id];if(im.complete&&im.naturalWidth){const d=z*2.55;dx.globalAlpha=.6+.4*s;dx.translate(x,y);dx.rotate(a);dx.drawImage(im,-d/2,-d*.54,d,d)}dx.restore()}
 // ponteiro com o ano
 const t=tr(ano(yearAt(pos)));dx.font='400 25px Forum,serif';const tw=dx.measureText(t).width/2+20;dx.beginPath();dx.roundRect(cx-tw,2,tw*2,32,16);dx.fillStyle='#fbeedd';dx.shadowColor='#0008';dx.shadowBlur=12;dx.fill();dx.shadowBlur=0;dx.beginPath();dx.moveTo(cx-8,33);dx.lineTo(cx+8,33);dx.lineTo(cx,42);dx.fill();dx.fillStyle='#3a0f18';dx.fillText(t,cx,26)}
const stp=()=>Math.min(.24,86/Math.max(360,dl.clientWidth*.86))*Math.max(360,dl.clientWidth*.86);
dl.addEventListener('pointerdown',e=>{dl.setPointerCapture(e.pointerId);stopAuto();dDrag={x:e.clientX,p:pos,m:0,t:e.timeStamp,lx:e.clientX};dV=0});
dl.addEventListener('pointermove',e=>{if(!dDrag)return;const d=e.clientX-dDrag.x;dDrag.m=Math.max(dDrag.m,Math.abs(d));const dt=Math.max(1,e.timeStamp-dDrag.t);dV=dV*.6+(e.clientX-dDrag.lx)/dt*.4;dDrag.t=e.timeStamp;dDrag.lx=e.clientX;pos=dTo=Math.max(-.4,Math.min(N-.6,dDrag.p-d/stp()));dDirty=true});
const dUp=e=>{if(!dDrag)return;let k;if(dDrag.m<7){const b=dl.getBoundingClientRect();k=Math.round(pos+(e.clientX-b.left-b.width/2)/stp())}else k=Math.round(pos-dV*130/stp());dDrag=null;pick(k)};
dl.addEventListener('pointerup',dUp);dl.addEventListener('pointercancel',dUp);
dl.addEventListener('wheel',e=>{e.preventDefault();stopAuto();dTo=pos=Math.max(0,Math.min(N-1,pos+(e.deltaY+e.deltaX)*.006));dDirty=true;clearTimeout(dl.w);dl.w=setTimeout(()=>pick(Math.round(pos)),180)},{passive:false});
addEventListener('keydown',e=>{if(!$('run').hidden)return;if($('fp').hidden&&(X.tecla(e)||M.tecla(e)))return;if(!$('fp').hidden){if(e.key==='Escape')endFilm();return}if(!$('cine').hidden){if(e.key==='Escape')cine(false);return}if(e.key==='Escape'){if($('dos').classList.contains('on'))closeDos();else if(mode==='map')toMenu();return}if(mode!=='map'||$('dos').classList.contains('on'))return;const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(d){e.preventDefault();stopAuto();pick(i+d)}});

/* ---------- dossiê ---------- */
let from;
function dossier(el){const b=B[i],r=el.getBoundingClientRect(),d=$('dos');from=el;d.style.setProperty('--x',(r.left+r.width/2)+'px');d.style.setProperty('--y',(r.top+r.height/2)+'px');
 d.innerHTML=`<button class="x" aria-label="Fechar dossiê"><svg viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16"/></svg></button><div class="hero">${b.film?`<button class="pf" data-film>${PLAY}Ver o filme · ${dur(b.film)}</button>`:''}<img src="art/h_${b.id}.webp" alt="Miniatura da batalha: ${b.n}"></div><div class="wrap"><h2>${b.n}</h2><p class="d">${b.data[0].toUpperCase()+b.data.slice(1)} · ${b.l}</p><p class="t">${b.t}</p>
 <div class="two"><div><h3>${b.a}</h3>${b.fa}</div><div><h3>${b.b}</h3>${b.fb}</div></div>
 ${X.fila(b)}
 <div class="cols"><div><h3>${b.st==='pronta'?'Momentos da batalha':'Fases que ela pode ter'}</h3><ol class="path">${b.f.map(x=>`<li>${x}</li>`).join('')}</ol></div><div><h3>A pergunta que muda tudo</h3><p class="if">${b.q}</p><details class="real"><summary>O que aconteceu de verdade</summary><p>${b.r}</p></details></div></div>
 <p class="cr">Números antigos são estimativas e variam entre as fontes. Os territórios no mapa são aproximados: dados do projeto Historical Basemaps (GPL-3), relevo e rios do Natural Earth.</p></div>
 <div class="foot">${b.st==='pronta'?'<button class="pill" data-run>Entrar na batalha</button>':`<span class="st">${b.st==='criando'?'Esta batalha está sendo criada':'Batalha futura, ainda não criada'}</span>`}</div>`;
 d.scrollTop=0;d.classList.add('on');d.setAttribute('aria-hidden','false');d.querySelector('.x').focus({preventScroll:true});snd.hit()}
function closeDos(){$('dos').classList.remove('on');$('dos').setAttribute('aria-hidden','true');from?.focus?.({preventScroll:true})}
$('dos').onclick=e=>{if(e.target.closest('.x'))closeDos();if(e.target.closest('[data-film]'))film(B[i]);const ir=e.target.closest('[data-run]');if(ir)M.abrir(B[i],ir);const c=e.target.closest('[data-c]');if(c)X.ficha(c.dataset.c,B[i].id,c)};

/* ---------- filmes de abertura ---------- */
const fv=$('fv');let fb_=null;
const reel=()=>{$('reel').innerHTML=`<button data-ab><img src="film/abertura.jpg" alt="" loading="lazy"><i class="rd">${PLAY}</i><div><h3>Abertura</h3><span>Todas as eras · 15 s</span></div></button>`+ALL.filter(b=>b.film).map(b=>`<button data-f="${b.id}"><img ${b.capa?`class="mini" src="${b.capa}"`:`src="film/${b.id}.jpg"`} alt="" loading="lazy"><i class="rd">${PLAY}</i><div><h3>${b.n.replace(/, \d+$/,'')}</h3><span>${ano(b.ano)} · ${dur(b.film)}</span></div></button>`).join('');$('films').hidden=false};
// o filme só aparece se batalhas/<id>/art/intro.mp4 existir
const filme=b=>`${b.jogo}art/intro.mp4`,durs=new Map(ALL.filter(b=>b.film).map(b=>[b,b.film]));for(const b of durs.keys())delete b.film;reel();
Promise.all([...durs].map(async([b,d])=>{try{if((await fetch(filme(b),{method:'HEAD'})).ok)b.film=d}catch{}})).then(()=>{reel();plate()});
$('reel').onclick=e=>{if(e.target.closest('[data-ab]')){snd.duck(true);Abertura.rever(()=>snd.duck(false));return}const c=e.target.closest('[data-f]');if(c)film(ALL.find(b=>b.id===c.dataset.f))};
function cine(v){$('cine').hidden=!v;busy=v;($(v?'cx':'films')).focus({preventScroll:true})}$('cx').onclick=()=>cine(false);
function film(b){stopAuto();fb_=b;busy=true;snd.duck(true);$('fN').textContent=b.n.replace(/, \d+$/,'');$('fend').hidden=true;$('fmsg').textContent='Carregando o filme';$('fp').hidden=false;fv.poster=b.capa?'':`film/${b.id}.jpg`;fv.src=filme(b);goFilm();$('fskip').focus({preventScroll:true})}
function goFilm(){$('fend').hidden=true;fv.play().catch(()=>{if(!$('fp').hidden)$('fmsg').textContent='Toque para começar'})}
function endFilm(){fv.pause();fv.removeAttribute('src');fv.load();$('fp').hidden=true;busy=!$('cine').hidden;if(!busy)snd.duck(false)}
fv.onplaying=()=>$('fmsg').textContent='';fv.onwaiting=()=>$('fmsg').textContent='Carregando o filme';fv.onerror=()=>{if(fv.getAttribute('src'))$('fmsg').textContent='O filme não abriu. Confira a conexão e tente de novo.'};
fv.ontimeupdate=()=>$('fbar').firstElementChild.style.width=(fv.duration?fv.currentTime/fv.duration*100:0)+'%';fv.onended=()=>$('fend').hidden=false;
$('fp').onclick=e=>{if(!e.target.closest('button')&&$('fend').hidden)fv.paused?goFilm():fv.pause()};
$('fskip').onclick=$('fcl').onclick=endFilm;$('fre').onclick=()=>{fv.currentTime=0;goFilm()};
$('fgo').onclick=()=>{const b=fb_;endFilm();$('cine').hidden=true;closeDos();irPara(b);M.abrir(b,$('heroB'))};

/* ---------- jogar: a batalha abre dentro do menu, a partir da pasta batalhas/<id>/ ---------- */
// modo: 0 comanda o lado a, 1 comanda o lado b, 2 assiste como foi. A batalha lê ?modo=; o idioma ela pega do localStorage
function run(b,modo){stopAuto();busy=true;snd.duck(true);$('rN').textContent=b.n;$('run').hidden=false;const f=document.createElement('iframe');f.title=b.n;f.allow='autoplay; fullscreen';f.src=b.jogo+'index.html'+(modo>=0?'?modo='+modo:'');
 f.onload=()=>{const x=f.contentDocument?.getElementById('intro');if(x&&!b.film)x.style.display='none';f.contentWindow?.focus()};$('slot').replaceChildren(f);$('quit').focus()}
// a batalha avisa que tem barra própria: a do menu some e o voltar passa a ser o dela
addEventListener('message',e=>{const f=$('slot').firstElementChild;if(!f||e.source!==f.contentWindow||e.origin!==location.origin)return;if(e.data==='painel:pronto'){$('run').firstElementChild.style.display='none';e.source.postMessage('painel:ok',location.origin)}else if(e.data==='painel:sair')$('quit').click()});
$('quit').onclick=()=>{$('run').firstElementChild.style.display='';$('slot').innerHTML='';$('run').hidden=true;busy=false;snd.duck(false);if(mode==='menu')$('go').focus()};

/* ---------- filtrar por idade e ir direto a uma batalha ---------- */
function filtrar(ids){idades=new Set(ids);const at=B[i];B=lista();N=B.length;pins=allPins.filter(p=>B.includes(p.b));for(const p of allPins){p.e.hidden=!B.includes(p.b);p.novo=1}
 let k=B.indexOf(at);if(k<0)k=Math.max(0,B.findIndex(b=>b.st==='pronta'));pos=dTo=i=k;tick=Math.round(pos*8);dDirty=true;$('filtro').hidden=!idades.size;$('filtroN').textContent=idades.size>2?idades.size+' idades':ERAS.filter(e=>idades.has(e[0])).map((e,k)=>k?e[1].replace('Idade ',''):e[1]).join(' e ');if(mode==='map')pick(i,{force:1})}
function irPara(b){if(!B.includes(b)){if(!cfg.futuras&&b.st!=='pronta')cfg.futuras=true;filtrar([])}if(mode==='menu'){pos=dTo=i=B.indexOf(b);toMap()}else pick(B.indexOf(b))}
function aplicar(k){calm=cfg.calmo;body.classList.toggle('calmo',calm);body.classList.toggle('grande',cfg.grande);snd.volume(cfg.amb/100,cfg.fx/100);if(!k||k==='graf'){q=cfg.graf==='leve'?1:2;qn=0;slow=.016;G?.size(q)}if(k==='futuras')filtrar([...idades]);if(k==='brasas'||k==='calmo'){eb.on=1}}
function salvar(k,v){cfg[k]=v;try{localStorage.setItem('batalhas_cfg',JSON.stringify(cfg))}catch{}aplicar(k)}
const X=makeExtras({$,ALL,ERAS,eraDe,C,ano,snd,get cfg(){return cfg},get idades(){return idades},salvar,restaurar(){cfg={...CFG0};try{localStorage.removeItem('batalhas_cfg')}catch{}aplicar();filtrar([...idades])},
 abriu(){stopAuto();busy=true},fechou(){busy=!$('cine').hidden||!$('run').hidden||!$('fp').hidden},filtrar,irPara,run:b=>M.abrir(b,$('heroB')),closeDos,toMap,emMapa:()=>mode==='map'});
const M=makeLados({$,C,snd,duelo:DUELO,run,ficha:X.ficha,calmo:()=>calm});
$('trocar').onclick=()=>X.abrir('idades',$('trocar'));$('limpar').onclick=()=>filtrar([]);

/* ---------- idioma ---------- */
if(I){I.seletor($('idi'));const f=l=>{$('cL').hidden=l==='pt';plate();dDirty=true;medir();setTimeout(()=>{medir();cabe();encaixa()},80)};I.on(f);f(I.lang)}

/* ---------- brasas ---------- */
const eb=$('emb'),ex=eb.getContext('2d');const P=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),s:.6+Math.random()*2,v:.03+Math.random()*.08,p:Math.random()*6}));let eA=1;
function embers(dt,t){eA+=((mode==='menu'&&cfg.brasas&&!calm?1:0)-eA)*Math.min(1,dt*2);if(eA<.02){if(eb.on){ex.clearRect(0,0,eb.width,eb.height);eb.on=0}return}eb.on=1;ex.clearRect(0,0,eb.width,eb.height);ex.globalCompositeOperation='lighter';for(const p of P){p.y-=p.v*dt;p.x+=Math.sin(t*.7+p.p)*.012*dt+.008*dt;if(p.y<-.03){p.y=1.03;p.x=Math.random()}const x=p.x*eb.width,y=p.y*eb.height,a=eA*(.45+.55*Math.sin(t*3+p.p*4))*Math.min(1,p.y*1.7);if(a<=0)continue;ex.globalAlpha=a*.25;ex.fillStyle='#ff6a2a';ex.beginPath();ex.arc(x,y,p.s*3.4,0,7);ex.fill();ex.globalAlpha=a;ex.fillStyle='#ffd9a0';ex.beginPath();ex.arc(x,y,p.s*.8,0,7);ex.fill()}ex.globalAlpha=1}
let mx=0,my=0,gx=0,gy=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});

/* ---------- menu inicial: estandarte na opção escolhida, poeira e encaixe da tropa ---------- */
const navM=document.querySelector('#menu nav'),bt=[...navM.querySelectorAll('button')];let on=0;
const alt=()=>innerHeight<=640?42:wide()?56:46;
function marca(k){on=(k+bt.length)%bt.length;if(bt[on].hidden)on=0;bt.forEach((b,j)=>b.classList.toggle('on',j===on));$('flam').style.transform=`translateY(${on*alt()}px)`}
bt.forEach((b,k)=>{b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')marca(k)});b.addEventListener('focus',()=>marca(k))});
addEventListener('keydown',e=>{if(mode!=='menu'||busy||e.target.tagName==='SELECT')return;const d={ArrowUp:-1,ArrowDown:1}[e.key];if(d){e.preventDefault();marca(on+d);bt[on].focus({preventScroll:true})}});
// o título encolhe se o idioma pedir; em janela estreita a tropa ocupa o espaço entre o título e a lista
function encaixa(){const h=document.querySelector('#menu h1');h.style.fontSize='';let z=parseFloat(getComputedStyle(h).fontSize);const m=wide()?innerWidth*.5:innerWidth-24;while(h.scrollWidth>m&&z>26)h.style.fontSize=(z-=3)+'px';
 const e=$('tropa');if(wide()){e.style.top='';return}const a=document.querySelector('#menu header').offsetTop+document.querySelector('#menu header').offsetHeight,b=navM.offsetTop;e.style.top=a+Math.max(0,(b-a-e.offsetHeight*.8)/2)+'px'}
/* estandarte: haste, pano com ponta dupla e dobras que correm */
function flamula(t){const f=$('flam'),w=f.clientWidth,h=f.clientHeight,x0=10,L=w-x0-6,cut=34,o=(x)=>Math.sin(x*.021-t*2.6)*4.5*Math.min(1,(x-x0)/160)+Math.sin(x*.047-t*4)*1.3*Math.min(1,(x-x0)/200);
 const borda=m=>{let a='',b='';const e=x0+L-m*1.6;for(let k=0;k<=24;k++){const x=x0+(e-x0)*k/24;a+=`${k?'L':'M'}${x.toFixed(1)} ${(4+m+o(x)).toFixed(1)}`}for(let k=24;k>=0;k--){const x=x0+(e-x0)*k/24;b+=`L${x.toFixed(1)} ${(h-4-m+o(x+14)).toFixed(1)}`}const cx=e-cut;return a+`L${cx} ${(h/2+o(cx)).toFixed(1)}`+b+'Z'};
 const p=borda(0);$('p1').setAttribute('d',p);$('p2').setAttribute('d',p);$('p3').setAttribute('d',borda(4));$('p4').setAttribute('d',borda(8));$('dobra').setAttribute('gradientTransform',`translate(${(t*70%130).toFixed(1)}) skewX(-14)`);
 $('ha').setAttribute('x',4);$('ha').setAttribute('y',-8);$('ha').setAttribute('height',h+16);$('po').setAttribute('d','M7.500 -26l6 10-6 9-6-9z')}
const fu=$('fum'),fx=fu.getContext('2d');
const puf=document.createElement('canvas');puf.width=puf.height=256;{const c=puf.getContext('2d');for(let k=0;k<26;k++){const a=k*2.4,r=k*3.2,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r*.7,R=26+(k*37%30),g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(255,170,110,.13)');g.addColorStop(1,'rgba(255,140,80,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}}
const NV=Array.from({length:16},(_,k)=>({x:k/16+Math.random()*.05,y:Math.random(),s:.7+Math.random()*.9,v:.008+Math.random()*.02,r:Math.random()*6}));
function poeira(dt,t){const W=innerWidth,H=innerHeight;if(fu.width!==W||fu.height!==H){fu.width=W;fu.height=H}fx.clearRect(0,0,W,H);const e=$('tropa'),b=wide()?H*.8:e.offsetTop+e.offsetHeight-H*.1,z=Math.max(260,H*.42);
 for(const n of NV){n.x-=n.v*dt;if(n.x<-.2)n.x=1.2;const s=z*n.s;fx.save();fx.globalAlpha=wide()?.75:.42;fx.translate(n.x*W,b+(n.y-.5)*H*.13);fx.rotate(n.r+t*.04);fx.drawImage(puf,-s/2,-s/2,s,s);fx.restore()}}
marca(0);

/* ---------- laço ---------- */
function size(){marca(on);encaixa();G?.size();eb.width=innerWidth;eb.height=innerHeight;dDirty=true;if(G&&!anim){Object.assign(G.S,mode==='menu'?menuCam():{...mapCam(),...foco(B[i])});medir();if(mode==='map')cabe()}}
addEventListener('resize',size);
function frame(ms){requestAnimationFrame(frame);const t=ms/1000,raw=t-last,dt=Math.min(.05,raw);last=t;if(busy||document.hidden||Abertura.ativa)return;tickAll(dt,t);
 // aparelho lento: baixa a resolução do mapa em vez de travar
 if(G&&cfg.graf==='auto'&&raw<.5&&q>.9){slow=slow*.97+raw*.03;if(++qn>70&&slow>.03){q=q>1.5?1.4:.9;qn=0;slow=.016;G.size(q)}}}
let q=2,qn=0,slow=.016;
function tickAll(dt,t){const dosOn=$('dos').classList.contains('on');
 if(G){if(anim){anim.t+=dt;const k=Math.min(1,anim.t/anim.dur);anim.step(k);if(k===1)anim=null}else if(mode==='menu'){G.S.lo=wrap(G.S.lo+(calm?0:dt*2.4));G.S.la=24-gy*5}
  else if(!pt.size&&(Math.abs(vx)+Math.abs(vy)>.002)){move(vx,vy);vx*=.92;vy*=.92}
  G.U.wash.value+=((mode==='map'&&cfg.terr?1:0)-G.U.wash.value)*Math.min(1,dt*2);{const u=G.U,b=mode==='map'?B[i]:{lo:20,la:30},m=Math.min(1,dt*3),p=u.spot.value;u.gr.value+=((mode==='map'?1:.42)-u.gr.value)*Math.min(1,dt*2);p.x=wrap(p.x+wrap(b.lo-p.x)*m);p.y+=(b.la-p.y)*m}
  G.U.cl.value+=((!cfg.nuvens?0:mode==='map'?(globe?.6:.8):.9)-G.U.cl.value)*Math.min(1,dt*2);
  if(!dosOn){G.draw(dt,t);if(mode==='map')placePins(t)}}
 if(auto&&!dosOn&&mode==='map'){auto-=dt;if(auto<=0){if(i<N-1){pick(i+1);auto=RIT[cfg.ritmo]}else stopAuto()}}
 if(!dDrag&&Math.abs(dTo-pos)>.001){pos+=(dTo-pos)*Math.min(1,dt*(calm?60:5));if(Math.abs(dTo-pos)<.012)pos=dTo;dDirty=true}
 const k=Math.round(pos*8);if(k!==tick){tick=k;if(mode==='map')snd.tick(k%8===0)}
 if(dDirty&&mode==='map'){drawDial();dDirty=false}
 embers(dt,t);if(mode==='menu'){if(!calm){gx+=(mx-gx)*Math.min(1,dt*3);gy+=(my-gy)*Math.min(1,dt*3)}$('tropa').style.transform=`translate(${(gx*-34).toFixed(1)}px,${(gy*-12).toFixed(1)}px)`;flamula(calm?1:t);poeira(calm?0:dt,t)}}
const NT=4;let done=0;const prog=()=>$('lp').setAttribute('stroke-dasharray',`${Math.min(100,++done/NT*100)} 100`);
const img=s=>new Promise(k=>{const m=new Image();m.onload=m.onerror=()=>{prog();k()};m.src=s});
// a última cena do filme é este menu, com o globo nesta posição
const abrir=()=>{if(G&&mode==='menu'&&!anim)G.S.lo=24;last=performance.now()/1000;requestAnimationFrame(()=>{if(!busy&&G)tickAll(.016,last)});snd.start()};if(deveTocar)Abertura.entrada(abrir);
// sem o filme, a música entra no primeiro toque ou tecla (o navegador não deixa antes)
for(const e of['pointerup','keydown'])addEventListener(e,()=>{if(!Abertura.ativa)snd.start()});
async function boot(){aplicar();plate();try{G=makeGlobe(cv,f=>{if(['w','w_x','cloud'].includes(f))prog()});Object.assign(G.S,menuCam(),{la:24,lo:5});G.size(q)}catch(e){G=null;cv.style.background='url(tex/w.webp) 55% 30%/auto 100%'}
 await Promise.all([G?.base(),img('art/cavalaria.webp')]);size();pick(i);requestAnimationFrame(t=>{last=t/1000;frame(t)});$('load').style.opacity=0;setTimeout(()=>$('load').remove(),950);document.fonts?.ready.then(()=>{dDirty=true;medir();cabe();encaixa()});setTimeout(()=>G?.europe(),1500)}
window.__t={X,M,filtrar,salvar,get B(){return B},get cfg(){return cfg},G_:()=>G,film,cine,tickAll,pick,toMap,get G(){return G},get S(){return{i,mode,anim}},stop(){busy=true},fin(){let n=0;while(anim&&n++<400)tickAll(.05,1)}};
boot();
