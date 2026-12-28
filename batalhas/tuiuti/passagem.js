// ---------- Passagem entre capítulos ----------
// Igual em todas as batalhas. Um capítulo sempre começa onde o anterior terminou:
// quem já está no lugar fica; quem precisa mudar de lugar marcha à vista, com o relógio andando.
// Usa o que a batalha já tem: S, X, Y, ST, ask, startPhase, step, PH.
// Regras de cada batalha em Passagem.liga({...}):
//   fica(id,u,de)  true = a tropa continua onde está; false = marcha até a posição do capítulo
//   via(id,u,a,b)  pontos de passagem [[x,y],...] para desviar de terra, muro ou água
//   some(u)        ponto por onde sai do campo quem não volta no capítulo seguinte
//   corta(id)      true = outro lugar ou outro dia, sem marcha
//   Passagem.suave(f)  roda f() no meio do capítulo; quem mudar de lugar vai andando, sem sumir e reaparecer
//   fala           {id:'texto curto mostrado durante a marcha'}
const Passagem=(()=>{
 let C=null,J=null,tr=null,vis=null,jogo=null,ini=null,iniF=null,dentro=0,antes=null,rel=null;
 const liso=t=>t*t*(3-2*t),angular=()=>typeof A!=='undefined'&&A instanceof Float32Array&&typeof V!=='undefined';
 function foto(){const n=S.N;return{ph:S.ph,x:X.slice(0,n),y:Y.slice(0,n),st:ST.slice(0,n),a:angular()?A.slice(0,n):null,u:S.units.map(u=>({n:u.n,b:u.broken,off:!!u.off,cx:u.cx,cy:u.cy})),h:S.heroes.map(h=>[h.x,h.y,h.alive&&!h.out])}}
 const meio=(u,x,y,q)=>{let a=0,b=0,n=0;for(let i=u.s;i<u.e;i++)if(!q||q(i)){a+=x[i];b+=y[i];n++}return n?[a/n,b/n,n]:null};
 // Os homens de uma tropa são iguais: troca quem vai para onde, para as filas não se cruzarem.
 function arruma(u,o,x,y,ok){const I=[];for(let i=u.s;i<u.e;i++)if(ok(i))I.push(i);if(I.length<3)return;
  const L=Math.hypot(u.bx-u.ax,u.by-u.ay)||1,a=(u.bx-u.ax)/L,b=(u.by-u.ay)/L,f=Math.max(2,Math.round(Math.sqrt(I.length)*1.6));
  const ord=(px,py)=>{const q=I.map(i=>[px[i]*a+py[i]*b,-px[i]*b+py[i]*a,i]).sort((m,n)=>m[1]-n[1]),r=[];for(let k=0;k<q.length;k+=f)r.push(...q.slice(k,k+f).sort((m,n)=>m[0]-n[0]));return r.map(v=>v[2])};
  const de=ord(o.x,o.y),pa=ord(x,y),ox=de.map(i=>o.x[i]),oy=de.map(i=>o.y[i]);pa.forEach((i,k)=>{o.x[i]=ox[k];o.y[i]=oy[k]})}
 // guarda o destino (o que o jogo montou) e volta a mostrar o campo como estava
 function mostra(){const o=J.o,n=S.N;J.x=X.slice(0,n);J.y=Y.slice(0,n);J.a=o.a?A.slice(0,n):null;J.c=S.units.map(u=>[u.cx,u.cy,u.n]);J.h=S.heroes.map(h=>[h.x,h.y]);J.f=[];J.r=[];
  S.units.forEach((u,k)=>{const p=o.u[k];
   if(p.off&&!u.off)for(let i=u.s;i<u.e;i++)if(ST[i])[o.x[i],o.y[i]]=borda(J.x[i],J.y[i]);
   if(!o.a&&!p.off)for(let i=u.s;i<u.e;i++)if(ST[i]&&!o.st[i]){if(o.y[i]<18||o.y[i]>H-18){o.x[i]=J.x[i];o.y[i]=o.y[i]<18?-14:H+14}else if(o.x[i]<18||o.x[i]>W-18){o.y[i]=J.y[i];o.x[i]=o.x[i]<18?-14:W+14}J.r.push(i)}
   if(o.a&&!p.off)for(let i=u.s;i<u.e;i++)if(ST[i]&&!o.st[i])[o.x[i],o.y[i]]=C.volta?C.volta(u):borda(J.x[i],J.y[i]);
   let g=0;for(let i=u.s;i<u.e;i++)if(ST[i]){X[i]=o.x[i];Y[i]=o.y[i];if(o.a)A[i]=o.a[i]}else if(o.st[i]&&!p.off){J.f.push(i);ST[i]=1;X[i]=o.x[i];Y[i]=o.y[i];g++}
   if(g&&!u.n)u.n=g;const m=meio(u,X,Y,i=>ST[i]);if(m){u.cx=m[0];u.cy=m[1]}});
  for(const i of J.r)ST[i]=0;S.heroes.forEach((h,k)=>{const q=o.h[k];if(q&&q[2]){h.x=q[0];h.y=q[1]}})}
 function repoe(){for(const i of J.f)ST[i]=0;for(const i of J.r)ST[i]=1;J.f=[];J.r=[];for(let i=0;i<J.x.length;i++)if(ST[i]){X[i]=J.x[i];Y[i]=J.y[i];if(J.a)A[i]=J.a[i]}
  S.units.forEach((u,k)=>{[u.cx,u.cy,u.n]=J.c[k]});S.heroes.forEach((h,k)=>{if(J.h[k])[h.x,h.y]=J.h[k]})}
 function parte(id){const o=J.o,de=o.ph;
  S.units.forEach((u,k)=>{if(!u.n||u.off)return;const p=o.u[k],vivo=i=>ST[i]&&o.st[i],m=meio(u,o.x,o.y,vivo);
   const movido=J.l&&(Math.abs(u.ax-J.l[k][0])+Math.abs(u.ay-J.l[k][1])+Math.abs(u.bx-J.l[k][2])+Math.abs(u.by-J.l[k][3])>1);
   if(m&&m[2]>u.n*.5&&!p.b&&!p.off&&C.fica&&(!movido||C.remonta)&&C.fica(id,u,de)){
    // continua exatamente onde está; só quem tinha fugido volta para junto dos outros
    const cx=(u.ax+u.bx)/2,cy=(u.ay+u.by)/2,dx=m[0]-cx-(u.cx-cx),dy=m[1]-cy-(u.cy-cy);setLine(u,u.ax+dx,u.ay+dy,u.bx+dx,u.by+dy,u.fx,u.fy);u.hx=m[0];u.hy=m[1];
    for(let i=u.s;i<u.e;i++)if(ST[i]){if(vivo(i)||Math.hypot(o.x[i]-m[0],o.y[i]-m[1])<150&&o.y[i]>14&&o.y[i]<H-14){X[i]=o.x[i];Y[i]=o.y[i]}else{X[i]=SX[i];Y[i]=SY[i]}}
    [u.cx,u.cy]=meio(u,X,Y,i=>ST[i])}
   else if(!o.a){arruma(u,o,X,Y,i=>ST[i]&&o.st[i]);arruma(u,o,X,Y,i=>ST[i]&&!o.st[i])}});
  S.heroes.forEach((h,k)=>{if(!h.alive||h.out||h.uid<0||!S.units[h.uid]?.n)return;const u=S.units[h.uid],q=o.h[k];if(q&&q[2]&&C.fica&&C.fica(id,u,de)&&Math.hypot(q[0]-u.cx,q[1]-u.cy)<130){h.x=q[0];h.y=q[1]}});
  mostra();for(const i of J.r)ST[i]=1;tr={id,t:0,D:0,u:[],f:[]};let mx=0,bx=0,by=0,bn=0;
  S.units.forEach((u,k)=>{const a=meio(u,o.x,o.y,i=>ST[i]&&!J.f.includes(i)&&o.st[i])||meio(u,o.x,o.y,i=>ST[i]&&!J.f.includes(i));if(!a||u.off)return;let q=0;const F=J.fs??=new Set(J.f);
   for(let i=u.s;i<u.e;i++)if(ST[i]&&!F.has(i))q=Math.max(q,Math.hypot(J.x[i]-o.x[i],J.y[i]-o.y[i]));
   const b=J.c[k];let P=q>12&&C.via&&C.via(id,u,a,b)||null;if(P)P=[[a[0],a[1]],...P,[b[0],b[1]]];
   let l=q;if(P){l=0;for(let j=1;j<P.length;j++)l+=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1])}
   mx=Math.max(mx,l);if(l>30){bx+=b[0]*u.n;by+=b[1]*u.n;bn+=u.n}tr.u.push({u,P,l,a,b})});
  J.fs=null;for(const i of J.r)ST[i]=0;J.r.sort(()=>Math.random()-.5);tr.r=0;const vai=J.f.map(i=>{const u=S.units[U[i]],s=C.some&&C.some(u,o.x[i],o.y[i]);return s||[o.x[i],o.y[i]<130?-25:o.y[i]>H-130?H+25:(C.rumo?C.rumo[u.side]:u.side?1:-1)<0?-25:H+25]});tr.g=vai;J.f.forEach((i,k)=>{mx=Math.max(mx,Math.hypot(vai[k][0]-o.x[i],vai[k][1]-o.y[i])*.8)});tr.D=clamp(mx/75,1.6,6);
  if(bn)S.heat=[bx/bn,by/bn];if(S.launch)S.launch=Math.min(S.launch,mx>20?.5:1);
  if(C.fala&&C.fala[id]&&mx>40&&bn)S.news.push({t:C.fala[id],x:bx/bn,y:by/bn})}
 const noCaminho=(w,k,i,o)=>{const P=w.P,m=k*w.lp,ox=o.x[i]-P[0][0],oy=o.y[i]-P[0][1],n=P.length-1,dx=J.x[i]-P[n][0],dy=J.y[i]-P[n][1];let s=0;for(let j=1;j<=n;j++){const l=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);if(m<=s+l||j==n){const q=l?Math.min(1,(m-s)/l):1;return[P[j-1][0]+(P[j][0]-P[j-1][0])*q+ox*(1-k)+dx*k,P[j-1][1]+(P[j][1]-P[j-1][1])*q+oy*(1-k)+dy*k]}s+=l}};
 function marcha(dt){const o=J.o;tr.t+=dt;S.t+=dt;S.tk=(S.tk|0)+1;const g=Math.min(1,tr.t/tr.D),mx=tr.D*75;
  for(const w of tr.u){const u=w.u;if(w.l<.5&&tr.t>dt*1.5)continue;w.lp=w.l;const du=clamp(.5+.5*w.l/mx,.5,1),k=liso(clamp(g/du,0,1));let sx=0,sy=0,n=0;
   for(let i=u.s;i<u.e;i++){if(!ST[i])continue;let x,y;if(w.P)[x,y]=noCaminho(w,k,i,o);else{x=o.x[i]+(J.x[i]-o.x[i])*k;y=o.y[i]+(J.y[i]-o.y[i])*k}
    if(o.a){const dx=x-X[i],dy=y-Y[i],d=Math.hypot(dx,dy);V[i]=d/dt;const al=d>.15&&k<.86?Math.atan2(dy,dx):J.a[i];A[i]=wrap(A[i]+clamp(wrap(al-A[i]),-2.6*dt,2.6*dt));if(g>=1)A[i]=J.a[i]}
    X[i]=x;Y[i]=y;sx+=x;sy+=y;n++}
   if(n){u.cx=sx/n;u.cy=sy/n}}
  J.f.forEach((i,k)=>{const q=g*g;X[i]=o.x[i]+(tr.g[k][0]-o.x[i])*q;Y[i]=o.y[i]+(tr.g[k][1]-o.y[i])*q});
  S.heroes.forEach((h,k)=>{const q=o.h[k],z=J.h[k];if(!q||!q[2]||!z||!h.alive||h.out)return;const e=liso(g);h.x=q[0]+(z[0]-q[0])*e;h.y=q[1]+(z[1]-q[1])*e});
  const lev=g>=1?J.r.length:Math.ceil(J.r.length*Math.min(1,g*1.7));while(tr.r<lev){const i=J.r[tr.r++];ST[i]=1;
   // quem se levanta no meio da marcha parte de onde caiu, sem pular para o meio do caminho
   const w=tr.u.find(w=>w.u.id==U[i]);if(w&&g<.95){const k=liso(clamp(g/clamp(.5+.5*w.l/mx,.5,1),0,1));if(k<.97){w.lp=w.l;const x0=o.x[i],y0=o.y[i],p=w.P?noCaminho(w,k,i,o):[x0+(J.x[i]-x0)*k,y0+(J.y[i]-y0)*k];o.x[i]+=(x0-p[0])/(1-k);o.y[i]+=(y0-p[1])/(1-k);X[i]=x0;Y[i]=y0}}}
  if(C.passo)C.passo(tr.id,g,J);
  for(const t of S.talk)t.d-=dt;S.talk=S.talk.filter(t=>t.d>0);let k=0;for(const f of S.fx){f.t+=dt;if(f.t<f.d)S.fx[k++]=f}S.fx.length=k;
  if(g>=1){const man=S.units.map(u=>[u.cx,u.cy]);repoe();S.units.forEach((u,k)=>{if(u.n)[u.cx,u.cy]=man[k]});tr=null;J=null;ini=vis}}
 // relógio: nunca volta e nunca pula. Durante a marcha ele corre até a hora do capítulo novo
 // quem entra em campo ou é deslocado no meio do capítulo vai andando até o lugar
 let levas=[];
 const borda=(x,y)=>{const d=[x,W-x,y,H-y],m=Math.min(...d);return m==d[0]?[-14,y]:m==d[1]?[W+14,y]:m==d[2]?[x,-14]:[x,H+14]};
 function suave(f,via){const n=S.N,a=X.slice(0,n),b=Y.slice(0,n),t=ST.slice(0,n);f();for(let i=0;i<n;i++)if(ST[i]){const d=t[i]?Math.hypot(X[i]-a[i],Y[i]-b[i]):99;if(d<12)continue;const o=t[i]?[a[i],b[i]]:borda(X[i],Y[i]),P=[o,...(via?via(i,o):[]),[X[i],Y[i]]];let l=0;for(let j=1;j<P.length;j++)l+=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);levas=levas.filter(q=>q.i!=i);levas.push({i,P,l,t:0,d:clamp(l/110,.8,5),s:S});X[i]=o[0];Y[i]=o[1]}}
 function leva(dt){let k=0;for(const q of levas){if(q.s!==S||!ST[q.i])continue;q.t+=dt;let m=Math.min(1,q.t/q.d)*q.l,p=q.P[q.P.length-1];for(let j=1;j<q.P.length;j++){const a=q.P[j-1],b=q.P[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(m<=l){p=l?[a[0]+(b[0]-a[0])*m/l,a[1]+(b[1]-a[1])*m/l]:b;break}m-=l}X[q.i]=p[0];Y[q.i]=p[1];if(q.t<q.d)levas[k++]=q}levas.length=k}
 const o0=()=>J.o.ph&&PH[J.o.ph]?J.o.ph:S.ph;
 function hora(f){rel=f;if(typeof S==='undefined'||!S)return 0;if(S!==jogo){jogo=S;vis=ini=iniF=null;J=tr=null}
  const em=(id,pt)=>{const a=S.ph,b=S.pt;S.ph=id;S.pt=pt;const v=f();S.ph=a;S.pt=b;return v};
  if(!S.ph||typeof PH==='undefined'||!PH[S.ph])return f();if(!C)return f();
  if(J&&!tr)return vis??f();const s=em(S.ph,0);
  if(tr){const de=J.v??em(o0(),0);return vis=Math.max(vis??0,de+(Math.max(s,de)-de)*Math.min(1,tr.t/tr.D))}
  if(iniF?.id!=S.ph||iniF.k!=S.path.length&&S.pt<.2){let nx=1e9;for(const k in PH)if(!PH[k].alt&&k!=S.ph){const h=em(k,0);if(h>s+4)nx=Math.min(nx,h)}const e=em(S.ph,(PH[S.ph].d||60)+6)-s;iniF={id:S.ph,k:S.path.length,s:Math.max(s,ini??0),r:Math.min(1,Math.max(.05,.94*(nx-Math.max(s,ini??0))/e))};if(vis!=null&&iniF.s<vis)iniF.s=vis}
  return vis=Math.max(vis??0,iniF.s+(f()-s)*iniF.r)}
 function liga(c){C=c;const ask0=ask,start0=startPhase,step0=step;
  window.ask=ask=function(next,...r){const o=antes&&antes.x.length==S.N&&antes.s===S?antes:foto();levas=[];dentro++;ask0(next,...r);dentro--;if(S.over||!S.ask||dentro)return;if(C.corta&&C.corta(next)){J=null;return}
   J={o,v:vis};mostra();J.l=S.units.map(u=>[u.ax,u.ay,u.bx,u.by])};
  window.startPhase=startPhase=function(id,k){if(dentro)return start0(id,k);levas=[];const o1=J?null:foto(),v1=vis;if(J)repoe();dentro++;start0(id,k);dentro--;
   if(!J&&!S.over&&S.wait&&S.ask&&!(C.corta&&C.corta(S.ask.next)))J={o:o1,v:v1};
   if(!J)return;if(S.over){mostra();J=null;return}if(C.corta&&C.corta(S.ph)){J=null;return}
   if(S.wait&&S.ask){mostra();J.l=S.units.map(u=>[u.ax,u.ay,u.bx,u.by]);return}parte(S.ph)};
  window.step=step=function(dt){if(S.over||S.wait)return;if(tr)return marcha(dt);if(S.ph&&!S.ask){antes=foto();antes.s=S}step0(dt);if(levas.length)leva(dt)};
  if(typeof launch=='function'){const l0=launch;window.launch=launch=()=>suave(l0)}}
 return{liga,suave,fracao:()=>tr?tr.t/tr.D:1,hora,relogio:()=>rel?hora(rel):0,get andando(){return!!tr},get junta(){return J}}})();
