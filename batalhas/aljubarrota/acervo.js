// Acervo: ficha com foto real e explicação de cada tropa, navio e arma. Usa FICHAS e CREDITOS.
const Acervo=(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const X='<svg viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16"/></svg>',src=k=>'ref/'+k+'.jpg';
let cx={},box=null,back=null,lista=false;
function shell(){if(!box){back=document.activeElement;cx.abrir?.();box=el('div');box.id='acv';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.onclick=e=>{if(e.target==box)fechar()};document.body.append(box)}
 const f=el('div','fl'),x=el('button','fec');x.innerHTML=X;x.ariaLabel='Fechar';x.onclick=fechar;const r=el('div','rol');f.append(x,r);if(box.firstChild)f.style.animation='none';box.replaceChildren(f);x.focus({preventScroll:true});return[f,r]}
function fechar(){if(!box)return;box.remove();box=null;lista=false;cx.fechar?.();back?.focus?.({preventScroll:true})}
function abrir(k){const d=FICHAS[k];if(!d)return;const[f,r]=shell();box.setAttribute('aria-label',d.n);
 const fo=el('div','fot'),lg=el('p','leg');
 const leg=i=>{const[im,t]=d.f[i],c=CREDITOS[im];lg.replaceChildren(t+' Foto: '+c[0]+', '+c[1]+', ');const a=el('a','','Wikimedia Commons');a.href='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(c[2].replace(/ /g,'_'));a.target='_blank';a.rel='noopener';lg.append(a,d.f.length>1?`. Foto ${i+1} de ${d.f.length}, deslize para ver.`:'.')};
 d.f.forEach(([im,t])=>{const b=el('button'),q=el('img','fu'),p=el('img');q.src=p.src=src(im);q.alt='';p.alt=t;b.ariaLabel='Ampliar foto';b.append(q,p);b.onclick=()=>{const g=el('button','big'),i=el('img');i.src=src(im);i.alt=t;g.ariaLabel='Voltar';g.append(i);g.onclick=()=>g.remove();f.append(g)};fo.append(b)});
 fo.onscroll=()=>leg(Math.min(d.f.length-1,Math.round(fo.scrollLeft/fo.clientWidth)));leg(0);
 const cb=el('div','cab'),ic=cx.icone?.(k);if(ic){const g=el('div','fig');Object.assign(g.style,ic);g.title='Como aparece no jogo';cb.append(g)}
 const tt=el('div');tt.append(el('h2','',d.n),el('p','',cx.lados[d.l]));cb.append(tt);
 const dl=el('dl');for(const[a,b]of d.q){const w=el('div');w.append(el('dt','',a),el('dd','',b));dl.append(w)}
 r.append(fo,lg,cb,dl);for(const[t,x]of[['Origem',d.o],['Material',d.m],['Como lutava',d.c],['Nesta batalha',d.b]])r.append(el('h3','',t),el('p','tx',x));
 const v=el('div','vc');v.append(el('h3','','Você sabia?'),el('p','',d.v));r.append(v);
 const ks=Object.keys(FICHAS),i=ks.indexOf(k),n=el('div','nav'),pr=el('button','','Ver todo o acervo'),nx=ks[(i+1)%ks.length],ne=el('button','','Próxima: '+FICHAS[nx].n);pr.onclick=todos;ne.onclick=()=>abrir(nx);n.append(pr,ne);r.append(n)}
function todos(){const[f,r]=shell();box.setAttribute('aria-label','Acervo');const l=el('div','lst');l.append(el('h2','','Acervo'),el('p','','Fotos reais das peças, dos lugares e dos povos desta batalha. Toque para ler.'));
 [0,1,2].forEach(s=>{const ks=Object.keys(FICHAS).filter(k=>FICHAS[k].l==s);if(!ks.length)return;l.append(el('h3','',cx.lados[s]));const g=el('div','gr');for(const k of ks){const b=el('button'),i=el('img');i.loading='lazy';i.src=src(FICHAS[k].f[0][0]);i.alt='';b.append(i,el('span','',FICHAS[k].n));b.onclick=()=>abrir(k);g.append(b)}l.append(g)});r.append(l)}
addEventListener('keydown',e=>{if(!box)return;e.stopImmediatePropagation();if(e.key=='Escape'){const g=box.querySelector('.big');g?g.remove():fechar()}
 if(e.key=='Tab'){const q=[...box.querySelectorAll('button,a')],a=document.activeElement,i=q.indexOf(a);if(e.shiftKey&&i<=0){e.preventDefault();q[q.length-1].focus()}else if(!e.shiftKey&&i==q.length-1){e.preventDefault();q[0].focus()}}},true);
return{init:c=>{cx=c},abrir,todos,fechar,get aberto(){return!!box}}})();
