import {ALL,ERAS,eraDe} from './data.js';
import {C} from './comandantes.js';
import {makeExtras} from './extras.js';
import {makeGlobe,PATCH} from './globe.js';
import {makeSound} from './sound.js';
const $=i=>document.getElementById(i),body=document.body,sysCalm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- configurações ---------- */
const CFG0={amb:70,fx:70,graf:'auto',nuvens:true,terr:true,futuras:true,brasas:true,calmo:sysCalm,ritmo:'normal',grande:false};let cfg={...CFG0};
try{cfg={...cfg,...JSON.parse(localStorage.getItem('batalhas_cfg')||'{}')}}catch{}
let calm=cfg.calmo;const RIT={calmo:9.5,normal:6.5,rapido:4};
/* ---------- filtro: o mapa e o disco só conhecem B, a lista visível ---------- */
let idades=new Set(),B=ALL,N=B.length;
const lista=()=>{const l=ALL.filter(b=>(cfg.futuras||b.st==='pronta')&&(!idades.size||idades.has(eraDe(b.ano))));return l.length?l:ALL.filter(b=>!idades.size||idades.has(eraDe(b.ano)))};
B=lista();N=B.length;
const ano=y=>y<0?`${-y} a.C.`:`${y}`,wide=()=>innerWidth>=900;
let i=B.findIndex(b=>b.st==='pronta'),pos=i,mode='menu',globe=false,auto=0,G=null,anim=null,zoom=1,busy=false,last=0;
try{const s=B.findIndex(b=>b.id===localStorage.getItem('batalha'));if(s>=0)pos=i=s}catch{}
const snd=makeSound();

/* ---------- alvos da câmera ---------- */
const asp=()=>innerWidth/innerHeight;
function menuCam(){const a=Math.min(asp(),1.05),k=asp()<.8?1.16:1.5;return{C:1,D:114*k/1.16/(.63*a)*(asp()<.8?1:.92)-57,tilt:0,sx:0,sy:asp()<.8?-.09:.02}}
function mapCam(b=B[i]){const a=Math.min(asp(),1.5);return globe?{C:1,D:(asp()<.8?118:125)/(.63*Math.min(a,.95))-57,tilt:.12,sx:wide()?.17:0,sy:wide()?-.03:-.17}:{C:.13,D:b.z*1.12/(.63*Math.min(a,1.15))*zoom,tilt:.62,sx:wide()?.17:0,sy:wide()?.04:-.13}}
const eas=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,wrap=d=>((d+540)%360+360)%360-180;
function fly(to,dur){if(!G)return;const S=G.S,f={...S};const dl=to.lo===undefined?0:wrap(to.lo-f.lo),da=to.la===undefined?0:to.la-f.la,dist=Math.hypot(dl*Math.cos((f.la||0)*.0174),da);
 const flat=f.C<.5&&(to.C??f.C)<.5;const bump=flat?Math.min(1,Math.max(0,dist-14)/70):0;dur??=1.1+Math.min(1.5,dist/50);if(calm)dur=.01;
 anim={t:0,dur,step(k){const s=eas(k),m=Math.sin(Math.PI*s);S.lo=f.lo+dl*s;S.la=f.la+da*s;for(const q of['tilt','sx','sy'])S[q]=f[q]+((to[q]??f[q])-f[q])*s;
  const c0=Math.log(f.C),c1=Math.log(to.C??f.C);S.C=Math.min(1,Math.exp(c0+(c1-c0)*s)+m*bump*.6);S.D=Math.exp(Math.log(f.D)+(Math.log(to.D??f.D)-Math.log(f.D))*s)*(1+m*bump*.9)}}}
const patchOf=b=>Object.keys(PATCH).find(k=>{const p=PATCH[k];return b.lo>p[0]+2&&b.lo<p[2]-2&&b.la>p[1]+1&&b.la<p[3]-1});

/* ---------- miniaturas no mapa ---------- */
const allPins=ALL.map(b=>{const e=document.createElement('button');e.className='pin'+(b.st==='pronta'?' ok':'');e.setAttribute('aria-label',`${b.n}, ${ano(b.ano)}`);e.innerHTML=`<i></i><b></b><img src="art/m_${b.id}.webp" alt="" draggable="false"><span>${ano(b.ano)}</span>`;
 e.onclick=()=>{if(moved)return;stopAuto();const k=B.indexOf(b);k===i?dossier(e):pick(k)};$('pins').append(e);return{e,b,x:0,y:0,ox:0,oy:0}});let pins=allPins.filter(p=>B.includes(p.b));for(const p of allPins)if(!pins.includes(p))p.e.hidden=true;
function placePins(){if(!G)return;const S=G.S,sel=pins[i];let near=[];
 for(const p of pins){const[x,y,f]=G.project(p.b.lo,p.b.la);p.x=x;p.y=y;p.f=f;p.v=f>(S.C>.5?.12:.02)&&x>-90&&x<innerWidth+90&&y>-60&&y<innerHeight+90;if(p.v)near.push(p)}
 for(const p of near){p.tx=0;p.ty=0}
 for(let n=0;n<7;n++)for(let a=0;a<near.length;a++)for(let b=a+1;b<near.length;b++){const p=near[a],q=near[b];const min=(p===sel||q===sel)?(wide()?104:88):50;let dx=q.x+q.tx-p.x-p.tx,dy=(q.y+q.ty-p.y-p.ty)*1.25,d=Math.hypot(dx,dy);if(d>=min)continue;if(d<1){dx=1;dy=(a%2?1:-1);d=1.4}
  const m=(min-d)/d*.5;const wp=p===sel?0:q===sel?2:1,wq=q===sel?0:p===sel?2:1;p.tx-=dx*m*wp;p.ty-=dy*m*wp*.8;q.tx+=dx*m*wq;q.ty+=dy*m*wq*.8}
 const s=Math.min(1.25,Math.max(.72,innerWidth/430));
 for(const p of pins){if(!p.v){if(p.on!==0){p.e.style.visibility='hidden';p.on=0}continue}if(p.on!==1){p.e.style.visibility='';p.on=1;p.ox=p.tx;p.oy=p.ty}
  p.ox+=(p.tx-p.ox)*.18;p.oy+=(p.ty-p.oy)*.18;p.e.style.transform=`translate3d(${(p.x+p.ox).toFixed(1)}px,${(p.y+p.oy).toFixed(1)}px,0)`;p.e.style.zIndex=p===sel?999:Math.round(p.y);p.e.style.setProperty('--s',s)}}

/* ---------- escolha ---------- */
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>',dur=d=>d.replace(':',' min ');
const act=b=>b.st==='pronta'?`<button class="pill" data-run>Entrar na batalha</button>`:`<span class="st">${b.st==='criando'?'Em criação':'Batalha futura'}</span>`;
let swT;
function plate(){const b=B[i];$('pN').textContent=b.n.replace(/, \d+$/,'');$('pD').textContent=`${b.data[0].toUpperCase()+b.data.slice(1)} · ${b.l}`;$('pT').textContent=b.t;$('pA').textContent=b.a;$('pB').textContent=b.b;$('pX').innerHTML=act(b)+(b.film?`<button class="rd" data-film aria-label="Ver o filme de abertura, ${dur(b.film)}">${PLAY}</button>`:'')+`<button class="pill ghost" data-dos>Ver dossiê</button>`;
 $('dial').setAttribute('aria-valuemax',N);$('dial').setAttribute('aria-valuenow',i+1);$('dial').setAttribute('aria-valuetext',`${b.n}, ${ano(b.ano)}`)}
function pick(k,o={}){k=Math.max(0,Math.min(N-1,k));const ch=k!==i;i=k;zoom=1;try{localStorage.setItem('batalha',B[i].id)}catch{}
 pins.forEach((p,j)=>{p.e.classList.toggle('on',j===i);p.e.classList.toggle('near',Math.abs(j-i)===1)});
 if(!o.dial)dialTo(i);if(ch||o.force){$('plate').classList.add('sw');clearTimeout(swT);swT=setTimeout(()=>{plate();$('plate').classList.remove('sw')},calm?0:260);snd.hit()}
 if(G){G.terr(B[i].id);G.patch(patchOf(B[i]))}
 if(mode==='map')fly({...mapCam(),lo:B[i].lo,la:B[i].la})}
$('plate').onclick=e=>{if(e.target.closest('[data-run]'))run(B[i]);if(e.target.closest('[data-film]'))film(B[i]);if(e.target.closest('[data-dos]')){stopAuto();dossier(e.target)}};

function toMap(){if(mode==='map')return;mode='map';body.classList.add('map');snd.start();G?.europe();pick(i,{force:1});fly({...mapCam(),lo:B[i].lo,la:B[i].la},calm?.01:3)}
function toMenu(){stopAuto();mode='menu';body.classList.remove('map');fly({...menuCam(),la:22},calm?.01:2.4)}
$('go').onclick=()=>{filtrar([]);toMap()};$('back').onclick=toMenu;
$('tour').onclick=()=>{filtrar([]);pos=i=0;toMap();setAuto(true)};
$('films').onclick=()=>{cine(true)};
$('view').onclick=()=>{globe=!globe;$('view').setAttribute('aria-pressed',globe);$('view').textContent=globe?'Mapa':'Globo';fly({...mapCam(),lo:B[i].lo,la:B[i].la},calm?.01:2)};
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
 const EC=['#8f3324','#6b2a5c','#275f63','#5a3a2c'];ERAS.forEach(([id,n],k)=>{const a=B.findIndex(q=>eraDe(q.ano)===id),b=B.findLastIndex(q=>eraDe(q.ano)===id)+1;if(a<0)return;const x=A(a-.5),y=A(b-.5);if(y<-1||x>1)return;dx.beginPath();dx.arc(cx,cy,r-84,-Math.PI/2+x+.004,-Math.PI/2+y-.004);dx.arc(cx,cy,r-106,-Math.PI/2+y-.004,-Math.PI/2+x+.004,true);dx.closePath();dx.fillStyle=EC[k];dx.fill();
  dx.font='700 15px "Alegreya Sans",sans-serif';const vis=Math.asin(Math.min(1,w/2/r)),half=(dx.measureText(n).width/2+n.length*.15+9)/(r-100),l=Math.max(x,-vis)+half,rr=Math.min(y,vis)-half;if(l<=rr)arcText(n,r-100,Math.max(l,Math.min(rr,0)),cx,cy,'700 15px "Alegreya Sans",sans-serif','#fbeedd',.3)});
 for(let k=0;k<N;k++)for(let m=0;m<8;m++){const a=A(k+m/8);if(Math.abs(a)>.9||(k===N-1&&m))continue;dx.save();dx.translate(cx+Math.sin(a)*r,cy-Math.cos(a)*r);dx.rotate(a);dx.fillStyle=m?'#ffd2a866':'#ffe6cc';dx.fillRect(-.8,m?7:6,1.600,m?6:11);dx.restore()}
 for(let k=0;k<N;k++){const a=A(k);if(Math.abs(a)>.9)continue;const s=1-Math.min(1,Math.abs(k-pos));arcText(ano(B[k].ano),r-(76-0*s),a,cx,cy,`800 ${14+2*s}px "Alegreya Sans",sans-serif`,s>.5?'#fff3e2':'#e5bfae');
  const rr=r-40,x=cx+Math.sin(a)*rr,y=cy-Math.cos(a)*rr,z=19+4*s;dx.beginPath();dx.arc(x,y,z,0,7);dx.fillStyle=s>.5?'#ff8f4f':B[k].st==='pronta'?'#2f8f62':'#2a0b18';dx.fill();dx.save();dx.beginPath();dx.arc(x,y,z-2.500,0,7);dx.fillStyle='#8c3a35';dx.fill();dx.clip();const im=thumbs[B[k].id];if(im.complete&&im.naturalWidth){const d=z*2.55;dx.globalAlpha=.6+.4*s;dx.translate(x,y);dx.rotate(a);dx.drawImage(im,-d/2,-d*.54,d,d)}dx.restore()}
 // ponteiro com o ano
 const t=ano(yearAt(pos));dx.font='400 25px Forum,serif';const tw=dx.measureText(t).width/2+20;dx.beginPath();dx.roundRect(cx-tw,2,tw*2,32,16);dx.fillStyle='#fbeedd';dx.shadowColor='#0008';dx.shadowBlur=12;dx.fill();dx.shadowBlur=0;dx.beginPath();dx.moveTo(cx-8,33);dx.lineTo(cx+8,33);dx.lineTo(cx,42);dx.fill();dx.fillStyle='#3a0f18';dx.fillText(t,cx,26)}
const stp=()=>Math.min(.24,86/Math.max(360,dl.clientWidth*.86))*Math.max(360,dl.clientWidth*.86);
dl.addEventListener('pointerdown',e=>{dl.setPointerCapture(e.pointerId);stopAuto();dDrag={x:e.clientX,p:pos,m:0,t:e.timeStamp,lx:e.clientX};dV=0});
dl.addEventListener('pointermove',e=>{if(!dDrag)return;const d=e.clientX-dDrag.x;dDrag.m=Math.max(dDrag.m,Math.abs(d));const dt=Math.max(1,e.timeStamp-dDrag.t);dV=dV*.6+(e.clientX-dDrag.lx)/dt*.4;dDrag.t=e.timeStamp;dDrag.lx=e.clientX;pos=dTo=Math.max(-.4,Math.min(N-.6,dDrag.p-d/stp()));dDirty=true});
const dUp=e=>{if(!dDrag)return;let k;if(dDrag.m<7){const b=dl.getBoundingClientRect();k=Math.round(pos+(e.clientX-b.left-b.width/2)/stp())}else k=Math.round(pos-dV*130/stp());dDrag=null;pick(k)};
dl.addEventListener('pointerup',dUp);dl.addEventListener('pointercancel',dUp);
dl.addEventListener('wheel',e=>{e.preventDefault();stopAuto();dTo=pos=Math.max(0,Math.min(N-1,pos+(e.deltaY+e.deltaX)*.006));dDirty=true;clearTimeout(dl.w);dl.w=setTimeout(()=>pick(Math.round(pos)),180)},{passive:false});
addEventListener('keydown',e=>{if(!$('run').hidden)return;if($('fp').hidden&&X.tecla(e))return;if(!$('fp').hidden){if(e.key==='Escape')endFilm();return}if(!$('cine').hidden){if(e.key==='Escape')cine(false);return}if(e.key==='Escape'){if($('dos').classList.contains('on'))closeDos();else if(mode==='map')toMenu();return}if(mode!=='map'||$('dos').classList.contains('on'))return;const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(d){e.preventDefault();stopAuto();pick(i+d)}});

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
$('dos').onclick=e=>{if(e.target.closest('.x'))closeDos();if(e.target.closest('[data-film]'))film(B[i]);if(e.target.closest('[data-run]'))run(B[i]);const c=e.target.closest('[data-c]');if(c)X.ficha(c.dataset.c,B[i].id,c)};

/* ---------- filmes de abertura ---------- */
const fv=$('fv');let fb_=null;
const reel=()=>{$('reel').innerHTML=ALL.filter(b=>b.film).map(b=>`<button data-f="${b.id}"><img ${b.capa?`class="mini" src="${b.capa}"`:`src="film/${b.id}.jpg"`} alt="" loading="lazy"><i class="rd">${PLAY}</i><div><h3>${b.n.replace(/, \d+$/,'')}</h3><span>${ano(b.ano)} · ${dur(b.film)}</span></div></button>`).join('');$('films').hidden=!ALL.some(b=>b.film)};
// o filme só aparece se batalhas/<id>/art/intro.mp4 existir
const filme=b=>`${b.jogo}art/intro.mp4`,durs=new Map(ALL.filter(b=>b.film).map(b=>[b,b.film]));for(const b of durs.keys())delete b.film;reel();
Promise.all([...durs].map(async([b,d])=>{try{if((await fetch(filme(b),{method:'HEAD'})).ok)b.film=d}catch{}})).then(()=>{reel();plate()});
$('reel').onclick=e=>{const c=e.target.closest('[data-f]');if(c)film(ALL.find(b=>b.id===c.dataset.f))};
function cine(v){$('cine').hidden=!v;busy=v;($(v?'cx':'films')).focus({preventScroll:true})}$('cx').onclick=()=>cine(false);
function film(b){stopAuto();fb_=b;busy=true;snd.duck(true);$('fN').textContent=b.n.replace(/, \d+$/,'');$('fend').hidden=true;$('fmsg').textContent='Carregando o filme';$('fp').hidden=false;fv.poster=b.capa?'':`film/${b.id}.jpg`;fv.src=filme(b);goFilm();$('fskip').focus({preventScroll:true})}
function goFilm(){$('fend').hidden=true;fv.play().catch(()=>{if(!$('fp').hidden)$('fmsg').textContent='Toque para começar'})}
function endFilm(){fv.pause();fv.removeAttribute('src');fv.load();$('fp').hidden=true;busy=!$('cine').hidden;if(!busy)snd.duck(false)}
fv.onplaying=()=>$('fmsg').textContent='';fv.onwaiting=()=>$('fmsg').textContent='Carregando o filme';fv.onerror=()=>{if(fv.getAttribute('src'))$('fmsg').textContent='O filme não abriu. Confira a conexão e tente de novo.'};
fv.ontimeupdate=()=>$('fbar').firstElementChild.style.width=(fv.duration?fv.currentTime/fv.duration*100:0)+'%';fv.onended=()=>$('fend').hidden=false;
$('fp').onclick=e=>{if(!e.target.closest('button')&&$('fend').hidden)fv.paused?goFilm():fv.pause()};
$('fskip').onclick=$('fcl').onclick=endFilm;$('fre').onclick=()=>{fv.currentTime=0;goFilm()};
$('fgo').onclick=()=>{const b=fb_;endFilm();$('cine').hidden=true;closeDos();irPara(b);run(b)};

/* ---------- jogar: a batalha abre dentro do menu, a partir da pasta batalhas/<id>/ ---------- */
function run(b){stopAuto();busy=true;snd.duck(true);$('rN').textContent=b.n;$('run').hidden=false;const f=document.createElement('iframe');f.title=b.n;f.allow='autoplay; fullscreen';f.src=b.jogo+'index.html';
 f.onload=()=>{const x=f.contentDocument?.getElementById('intro');if(x&&!b.film)x.style.display='none';f.contentWindow?.focus()};$('slot').replaceChildren(f);$('quit').focus()}
// a batalha avisa que tem barra própria: a do menu some e o voltar passa a ser o dela
addEventListener('message',e=>{const f=$('slot').firstElementChild;if(!f||e.source!==f.contentWindow||e.origin!==location.origin)return;if(e.data==='painel:pronto'){$('run').firstElementChild.style.display='none';e.source.postMessage('painel:ok',location.origin)}else if(e.data==='painel:sair')$('quit').click()});
$('quit').onclick=()=>{$('run').firstElementChild.style.display='';$('slot').innerHTML='';$('run').hidden=true;busy=false;snd.duck(false);if(mode==='menu')$('go').focus()};

/* ---------- filtrar por idade e ir direto a uma batalha ---------- */
function filtrar(ids){idades=new Set(ids);const at=B[i];B=lista();N=B.length;pins=allPins.filter(p=>B.includes(p.b));for(const p of allPins){p.e.hidden=!B.includes(p.b);p.on=undefined}
 let k=B.indexOf(at);if(k<0)k=Math.max(0,B.findIndex(b=>b.st==='pronta'));pos=dTo=i=k;tick=Math.round(pos*8);dDirty=true;$('filtro').hidden=!idades.size;$('filtroN').textContent=idades.size>2?idades.size+' idades':ERAS.filter(e=>idades.has(e[0])).map((e,k)=>k?e[1].replace('Idade ',''):e[1]).join(' e ');if(mode==='map')pick(i,{force:1})}
function irPara(b){if(!B.includes(b)){if(!cfg.futuras&&b.st!=='pronta')cfg.futuras=true;filtrar([])}if(mode==='menu'){pos=dTo=i=B.indexOf(b);toMap()}else pick(B.indexOf(b))}
function aplicar(k){calm=cfg.calmo;body.classList.toggle('calmo',calm);body.classList.toggle('grande',cfg.grande);snd.volume(cfg.amb/100,cfg.fx/100);if(!k||k==='graf'){q=cfg.graf==='leve'?1:2;qn=0;slow=.016;G?.size(q)}if(k==='futuras')filtrar([...idades]);if(k==='brasas'||k==='calmo'){eb.on=1}}
function salvar(k,v){cfg[k]=v;try{localStorage.setItem('batalhas_cfg',JSON.stringify(cfg))}catch{}aplicar(k)}
const X=makeExtras({$,ALL,ERAS,eraDe,C,ano,snd,get cfg(){return cfg},get idades(){return idades},salvar,restaurar(){cfg={...CFG0};try{localStorage.removeItem('batalhas_cfg')}catch{}aplicar();filtrar([...idades])},
 abriu(){stopAuto();busy=true},fechou(){busy=!$('cine').hidden||!$('run').hidden||!$('fp').hidden},filtrar,irPara,run,closeDos,toMap,emMapa:()=>mode==='map'});
$('trocar').onclick=()=>X.abrir('idades',$('trocar'));$('limpar').onclick=()=>filtrar([]);

/* ---------- brasas ---------- */
const eb=$('emb'),ex=eb.getContext('2d');const P=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),s:.6+Math.random()*2,v:.03+Math.random()*.08,p:Math.random()*6}));let eA=1;
function embers(dt,t){eA+=((mode==='menu'&&cfg.brasas&&!calm?1:0)-eA)*Math.min(1,dt*2);if(eA<.02){if(eb.on){ex.clearRect(0,0,eb.width,eb.height);eb.on=0}return}eb.on=1;ex.clearRect(0,0,eb.width,eb.height);ex.globalCompositeOperation='lighter';for(const p of P){p.y-=p.v*dt;p.x+=Math.sin(t*.7+p.p)*.012*dt+.008*dt;if(p.y<-.03){p.y=1.03;p.x=Math.random()}const x=p.x*eb.width,y=p.y*eb.height,a=eA*(.45+.55*Math.sin(t*3+p.p*4))*Math.min(1,p.y*1.7);if(a<=0)continue;ex.globalAlpha=a*.25;ex.fillStyle='#ff6a2a';ex.beginPath();ex.arc(x,y,p.s*3.4,0,7);ex.fill();ex.globalAlpha=a;ex.fillStyle='#ffd9a0';ex.beginPath();ex.arc(x,y,p.s*.8,0,7);ex.fill()}ex.globalAlpha=1}
let mx=0,my=0,gx=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});

/* ---------- laço ---------- */
function size(){G?.size();eb.width=innerWidth;eb.height=innerHeight;dDirty=true;if(G&&!anim){Object.assign(G.S,mode==='menu'?menuCam():mapCam())}}
addEventListener('resize',size);
function frame(ms){requestAnimationFrame(frame);const t=ms/1000,raw=t-last,dt=Math.min(.05,raw);last=t;if(busy||document.hidden)return;tickAll(dt,t);
 // aparelho lento: baixa a resolução do mapa em vez de travar
 if(G&&cfg.graf==='auto'&&raw<.5&&q>.9){slow=slow*.97+raw*.03;if(++qn>70&&slow>.03){q=q>1.5?1.4:.9;qn=0;slow=.016;G.size(q)}}}
let q=2,qn=0,slow=.016;
function tickAll(dt,t){const dosOn=$('dos').classList.contains('on');
 if(G){if(anim){anim.t+=dt;const k=Math.min(1,anim.t/anim.dur);anim.step(k);if(k===1)anim=null}else if(mode==='menu'){G.S.lo=wrap(G.S.lo+(calm?0:dt*2.4));G.S.la=22-my*5}
  else if(!pt.size&&(Math.abs(vx)+Math.abs(vy)>.002)){move(vx,vy);vx*=.92;vy*=.92}
  G.U.wash.value+=((mode==='map'&&cfg.terr?1:0)-G.U.wash.value)*Math.min(1,dt*2);G.U.cl.value+=((!cfg.nuvens?0:mode==='map'?(globe?.55:.6):.95)-G.U.cl.value)*Math.min(1,dt*2);
  if(!dosOn){G.draw(dt,t);if(mode==='map'){placePins();const lb=G.S.D<(asp()<.8?110:75)?1:0;if(lb!==placePins.l){placePins.l=lb;$('pins').style.setProperty('--lb',lb)}}}}
 if(auto&&!dosOn&&mode==='map'){auto-=dt;if(auto<=0){if(i<N-1){pick(i+1);auto=RIT[cfg.ritmo]}else stopAuto()}}
 if(!dDrag&&Math.abs(dTo-pos)>.001){pos+=(dTo-pos)*Math.min(1,dt*(calm?60:5));if(Math.abs(dTo-pos)<.012)pos=dTo;dDirty=true}
 const k=Math.round(pos*8);if(k!==tick){tick=k;if(mode==='map')snd.tick(k%8===0)}
 if(dDirty&&mode==='map'){drawDial();dDirty=false}
 embers(dt,t);if(mode==='menu'&&!calm){gx+=(mx-gx)*.05;$('aB').style.transform=`translateX(${gx*-14}px)`;$('aF').style.transform=`translateX(${gx*-40}px)`}}
const NT=5;let done=0;const prog=()=>$('lp').setAttribute('stroke-dasharray',`${Math.min(100,++done/NT*100)} 100`);
const img=s=>new Promise(k=>{const m=new Image();m.onload=m.onerror=()=>{prog();k()};m.src=s});
async function boot(){aplicar();plate();try{G=makeGlobe(cv,f=>{if(['w','w_x','cloud'].includes(f))prog()});Object.assign(G.S,menuCam(),{la:22,lo:-20});G.size(q)}catch(e){G=null;cv.style.background='url(tex/w.webp) 55% 30%/auto 100%'}
 await Promise.all([G?.base(),img('art/front.webp'),img('art/back.webp')]);size();pick(i);requestAnimationFrame(t=>{last=t/1000;frame(t)});$('load').style.opacity=0;setTimeout(()=>$('load').remove(),950);document.fonts?.ready.then(()=>dDirty=true);setTimeout(()=>G?.europe(),1500)}
window.__t={X,filtrar,salvar,get B(){return B},get cfg(){return cfg},G_:()=>G,film,cine,tickAll,pick,toMap,get G(){return G},get S(){return{i,mode,anim}},stop(){busy=true},fin(){let n=0;while(anim&&n++<400)tickAll(.05,1)}};
boot();
