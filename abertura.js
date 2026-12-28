// Entrada do jogo: vinheta da Benicata (3 s) e filme de abertura (15 s), no mesmo arquivo.
// Só no primeiro acesso, ou sempre, se a pessoa ligar em Configurações. O primeiro toque libera o som no navegador;
// depois dele, qualquer tecla ou toque encerra o filme e entra no menu.
const $=i=>document.getElementById(i),el=$('ab'),v=el.querySelector('video'),som=$('abSom'),dica=$('abDica'),fundo=$('abF');
const VINHETA=3,ler=k=>{try{return localStorage.getItem(k)}catch{return null}},grava=(k,x)=>{try{localStorage.setItem(k,x)}catch{}};
let cfg={};try{cfg=JSON.parse(ler('batalhas_cfg')||'{}')||{}}catch{}
let fim,vigia,fase='',t0=0,volta=null;
const muda=()=>{som.setAttribute('aria-pressed',!v.muted);som.setAttribute('aria-label',v.muted?'Ligar o som':'Desligar o som');som.classList.toggle('mudo',v.muted)};
const diz=s=>{dica.textContent=s};
async function roda(de){fase='filme';t0=performance.now();el.classList.remove('ini');diz('Toque ou aperte qualquer tecla para pular');som.hidden=false;try{if(v.currentTime!==de)v.currentTime=de}catch{}v.muted=ler('som')==='0';muda();grava('abertura_vista','1');
 clearTimeout(vigia);vigia=setTimeout(()=>{if(v.currentTime<=de+.05)fechar()},12000);pinta();
 try{await v.play()}catch{if(fase!=='filme')return;v.muted=true;muda();try{await v.play()}catch{fechar()}}}
// em tela larga, o filme vertical ganha um fundo desfocado dele mesmo
function pinta(){if(fase!=='filme')return;if(innerWidth>innerHeight*.8&&v.readyState>1)try{fundo.getContext('2d').drawImage(v,0,320,720,640,0,0,48,42)}catch{}requestAnimationFrame(pinta)}
export const Abertura={get ativa(){return!!fase},
 entrada(cb){fim=cb;fase='espera';v.preload='auto';v.load();el.hidden=false;el.classList.add('ini');som.hidden=true;diz('Toque ou aperte uma tecla para começar')},
 rever(cb){fim=cb;volta=document.activeElement;el.hidden=false;el.classList.remove('sai');roda(VINHETA)}};
function fechar(){if(!fase)return;fase='';clearTimeout(vigia);fim?.();el.classList.add('sai');const de=v.volume,i=performance.now();const some=()=>{const k=Math.min(1,(performance.now()-i)/650);v.volume=de*(1-k);if(k<1)return setTimeout(some,40);if(fase)return;v.pause();v.volume=de;el.hidden=true};some();if(volta?.isConnected&&volta!==document.body)volta.focus({preventScroll:true});volta=null}
function acao(){if(fase==='espera')roda(0);else if(fase==='filme'&&performance.now()-t0>600)fechar()}
v.onended=fechar;v.onerror=()=>{if(fase==='filme')fechar()};
som.onclick=e=>{e.stopPropagation();v.muted=!v.muted;muda()};
el.onclick=e=>{if(!e.target.closest('button'))acao()};
addEventListener('keydown',e=>{if(!fase||e.repeat||['Shift','Control','Alt','Meta','Tab'].includes(e.key)||e.ctrlKey||e.metaKey)return;if(e.target===som&&(e.key==='Enter'||e.key===' '))return;e.preventDefault();e.stopImmediatePropagation();acao()},true);
document.addEventListener('visibilitychange',()=>{if(fase!=='filme')return;document.hidden?v.pause():v.play().catch(()=>{})});
const calmo=cfg.calmo??matchMedia('(prefers-reduced-motion:reduce)').matches;
export const deveTocar=!calmo&&(cfg.abreSempre===true||ler('abertura_vista')!=='1')&&!window.claude?.hot?.data;
if(!deveTocar)el.hidden=true;
