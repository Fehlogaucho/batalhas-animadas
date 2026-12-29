// Luz: motor de iluminação das batalhas (WebGL2). Igual em todas as batalhas.
// Desenha chão, tropas, partículas, luz e cor numa tela por baixo; nomes, bandeiras e balões continuam na tela 2D por cima.
// Sem WebGL2, ou com "Clássico" escolhido, Luz.on fica falso e o jogo usa o desenho antigo.
const Luz=(()=>{
const KEY='batalhas_graficos',ler=()=>{try{return localStorage.getItem(KEY)||'auto'}catch{return'auto'}};
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const L={on:false,modo:ler(),tex:{},stats:{}};let gl=null,tela=null,cv=null,W=1,H=1,cx=null;
if(L.modo!='classico'){try{tela=document.createElement('canvas');gl=tela.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
 if(gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=8192)L.on=true}catch{}}
const mk=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e},clamp=(v,a,b)=>v<a?a:v>b?b:v,R=(a,b)=>a+Math.random()*(b-a);

// ---------- sombreadores ----------
const HD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`,COM=`
uniform sampler2D uNoise,uEnv,uLand,uMat,uWat,uSh,uRef,uLit,uTorch;
uniform vec4 uCam;// x0,y0 do mundo no canto, mundo por pixel, zoom em px
uniform vec2 uRes,uWH;uniform vec3 uL,uG,uSunC;uniform float uT,uDk,uTk,uSea,uFog;uniform vec2 uWind;
const vec3 V=vec3(0.,.5,.866);
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
vec2 dir2uv(vec3 d){return vec2(atan(d.y,d.x)/6.28318+.5,acos(clamp(d.z,-1.,1.))/3.14159);}
vec3 env(vec3 d,float l){return textureLod(uEnv,dir2uv(d),l).rgb;}
float nuv(vec2 p){float c=textureLod(uNoise,p/820.+uWind,0.).r*.68+textureLod(uNoise,p/310.+uWind*1.7,0.).a*.32;return smoothstep(.49,.66,c);}
float sol(vec2 p){return 1.-nuv(p)*.62*(1.-uDk);}
float ggx(vec3 n,vec3 h,float r){float a=r*r,a2=a*a,d=max(dot(n,h),0.);d=d*d*(a2-1.)+1.;return a2/(3.14159*d*d+1e-5);}
// luz principal: chão plano ao sol devolve a própria cor, então a paleta de cada batalha é preservada
vec3 luz(vec3 alb,vec3 N,float ro,float ao,float metal,float sh,float sss,vec3 tint,vec3 extra){
 float nl=dot(N,uL),k=clamp(nl/uL.z,0.,1.7);vec3 up=env(vec3(0,0,1),5.);vec3 am=env(N,5.)/max(lum(up),.02);am=mix(vec3(lum(am)),am,.6);
 vec3 g=uG;vec3 c=alb*g*(uSunC*.80*k*sh+am*.25*ao)+alb*extra*ao;
 c+=tint*alb*g*uSunC*sss*sh*(.35*clamp(.5-nl*.5+.35,0.,1.)+.5*pow(clamp(dot(-V,uL)+.75,0.,1.),2.));
 vec3 h=normalize(uL+V);float vh=1.-max(dot(V,h),0.);vec3 F0=mix(vec3(.04),alb*1.4,metal);vec3 F=F0+(1.-F0)*vh*vh*vh*vh*vh;
 c+=min(ggx(N,h,ro),14.)*F*max(nl,0.)*uSunC*g*sh*.55;
 vec3 r=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),5.);c+=env(r,ro*5.5)*(F0+(max(vec3(1.-ro),F0)-F0)*f)*ao*mix(.35,1.,metal)*g;return c;}
`;
const FS=`in vec2 vUv;out vec4 o;`,VQ=HD+`out vec2 vUv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const SRC={
// céu HDR gerado: gradiente, sol, nuvens, estrelas. Vira luz ambiente e reflexo (os níveis menores servem de versão borrada)
ceu:HD+FS+COM+`void main(){float a=(vUv.x-.5)*6.28318,e=vUv.y*3.14159;vec3 d=vec3(cos(a)*sin(e),sin(a)*sin(e),cos(e));float s=max(dot(d,uL),0.),h=clamp(d.z,0.,1.),low=1.-smoothstep(.25,.75,uL.z);
 vec3 zen=mix(vec3(.16,.34,.78),vec3(.02,.035,.09),uDk),hor=mix(mix(vec3(.72,.84,.98),vec3(1.05,.62,.36),low*.8),vec3(.07,.09,.17),uDk);
 vec3 c=mix(hor,zen,pow(h,.55));c+=uSunC*mix(1.,.25,uDk)*(pow(s,8.)*.35+pow(s,60.)*1.4+smoothstep(.994,.999,s)*42.);
 vec2 q=d.xy/(d.z+.22);float n=texture(uNoise,q*.11+uWind*2.).r*.65+texture(uNoise,q*.31+uWind*3.).a*.35,cl=smoothstep(.48,.72,n)*smoothstep(0.,.18,d.z);
 vec3 cc=mix(vec3(1.05,1.03,1.),vec3(.1,.12,.2),uDk)*(.72+.5*pow(s,3.))*mix(vec3(1),vec3(1.15,.85,.68),low*.7);c=mix(c,cc,cl*.8);
 vec3 gr=mix(vec3(.34,.3,.2),vec3(.03,.03,.05),uDk);c=mix(gr,c,smoothstep(-.06,.03,d.z));o=vec4(c,1);}`,
// mapa de material do chão: normal (rg), aspereza (b), oclusão (a), tirados do terreno e de ruído procedural
matc:HD+FS+COM+`uniform vec2 uPx;float al(vec2 u){float h=0.;h+=lum(textureLod(uLand,u,1.).rgb)*.30+lum(textureLod(uLand,u,2.).rgb)*.40+lum(textureLod(uLand,u,3.5).rgb)*.55-lum(textureLod(uLand,u,5.5).rgb)*1.05;
 vec2 p=u*uWH;h+=(texture(uNoise,p/90.).r-.5)*.10+(texture(uNoise,p/23.).a-.5)*.05;return h;}
void main(){vec2 u=vUv;vec2 e=uPx*1.5;float hx=al(u+vec2(e.x,0))-al(u-vec2(e.x,0)),hy=al(u+vec2(0,e.y))-al(u-vec2(0,e.y));vec2 n=clamp(-vec2(hx,hy)*3.1,-1.,1.);
 vec3 c=textureLod(uLand,u,0.).rgb,b=textureLod(uLand,u,2.).rgb;float l2=lum(b),l5=lum(textureLod(uLand,u,5.).rgb),l0=lum(c);
 float ao=clamp(1.-max(l5-l2,0.)*1.5-max(l2-l0,0.)*.9,.45,1.);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/(mx+.01),veg=smoothstep(.0,.1,c.g-max(c.r*.96,c.b));
 vec2 p=u*uWH;float ro=.86-.22*smoothstep(.35,.1,sat)*smoothstep(.35,.7,mx)-.12*veg+(texture(uNoise,p/40.).g-.5)*.3;o=vec4(n*.5+.5,clamp(ro,.25,1.),ao);}`,
// limpa a sombra pintada da figura e guarda silhueta e brilho
limpa:HD+FS+`uniform sampler2D uA;void main(){vec4 c=texture(uA,vUv);float m=max(c.r,max(c.g,c.b))/max(c.a,.01),s=smoothstep(.12,.05,m)*smoothstep(.965,.88,c.a);float a=c.a*(1.-s);o=vec4(a,dot(c.rgb,vec3(.3,.59,.11)),max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),1);}`,
// mapa de normais das figuras: volume pela silhueta, dobras pelo brilho; b = espessura, a = aspereza
matf:HD+FS+`uniform sampler2D uA;uniform vec2 uPx;float h(vec2 u){return textureLod(uA,u,1.).r*.25+textureLod(uA,u,2.).r*.55+textureLod(uA,u,3.).r*.8+textureLod(uA,u,0.).g*.42+textureLod(uA,u,1.).g*.3;}
void main(){vec2 u=vUv,e=uPx;vec2 n=vec2(h(u+vec2(e.x,0))-h(u-vec2(e.x,0)),h(u+vec2(0,e.y))-h(u-vec2(0,e.y)));vec4 c=textureLod(uA,u,0.);float t=textureLod(uA,u,3.).r;
 float sat=c.b/max(c.g,.05),metal=smoothstep(.55,.2,sat)*smoothstep(.22,.42,c.g)*smoothstep(.92,.75,c.g);o=vec4(clamp(-n*1.25,-1.,1.)*.5+.5,t,mix(.78,.3,metal));}`,
copia:HD+FS+`uniform sampler2D uA;uniform vec4 uQ;void main(){o=texture(uA,vUv);}`,
// chão e água
chao:HD+FS+COM+`uniform sampler2D uTop;uniform float uCamada,uAlfa,uTemMuro,uAgua;uniform vec4 uMuro;
const mat2 M1=mat2(.8,.6,-.6,.8),M2=mat2(.28,.96,-.96,.28);
// altura do solo de perto: torrões, capim deitado e pedrinhas
float solo(vec2 p,float veg,float det){float h=texture(uNoise,M1*p/43.).r*.8+texture(uNoise,M2*p/13.).a*.55;if(det>.01){vec2 q=M2*p;h+=det*(texture(uNoise,vec2(q.x/9.,q.y/31.)).a*(.3+veg*.6)+texture(uNoise,M1*p/7.7+.4).a*.35);}return h;}
float onda(vec2 p){float w=uT*.05;return textureLod(uNoise,vec2(p.x/150.,p.y/92.)+vec2(w,w*.4)*.5,1.6).r*.62+textureLod(uNoise,M1*vec2(p.x/74.,p.y/50.)+vec2(-w*.9,w*.7),1.2).a*.38+textureLod(uNoise,M2*p/31.+vec2(w,-w*.8),.8).a*.10;}
void main(){vec2 px=vec2(vUv.x,1.-vUv.y)*uRes,wp=uCam.xy+px*uCam.z,uv=wp/uWH,sc=vUv;
 if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.){vec2 e=max(-uv,uv-1.);float f=max(e.x,e.y);vec3 q=pow(textureLod(uLand,clamp(abs(1.-abs(1.-uv)),0.,1.),2.).rgb,vec3(2.2));o=vec4(mix(q*.16,vec3(.004,.007,.008),smoothstep(0.,.55,f)),1.);if(uCamada>.5)o=vec4(0);return;}
 float det=smoothstep(1.2,5.,uCam.w);vec4 top=vec4(0);vec2 u2=uv;
 if(uCamada>.5){vec2 sw=vec2(sin(uT*1.3+wp.x*.05+wp.y*.03),cos(uT*1.1+wp.x*.04))*.55/uWH;u2=uv+sw;top=texture(uTop,u2);if(top.a<.01){o=vec4(0);return;}}
 vec3 s=uCamada>.5?top.rgb/top.a:texture(uLand,uv).rgb;
 if(uTemMuro>.5&&uCamada<.5&&wp.y>uMuro.x&&wp.y<uMuro.x+uMuro.y){vec4 m=texture(uTop,vec2(uv.x,(wp.y-uMuro.x)/uMuro.y));s=s*(1.-m.a)+m.rgb;}
 vec4 m=texture(uMat,u2);vec2 nxy=(m.xy*2.-1.);float ro=m.z,ao=m.w;
 // relevo fino procedural: grão, torrões e capim que aparecem ao aproximar
 float vg=smoothstep(.01,.12,s.g-max(s.r*.95,s.b)),veg0=vg;if(uCamada<.5){float e=.32,h0=solo(wp,vg,det),hx=solo(wp+vec2(e,0),vg,det),hy=solo(wp+vec2(0,e),vg,det);nxy-=clamp(vec2(hx-h0,hy-h0)*2.,-.6,.6);float md=.675+det*(.325+veg0*.3);s*=1.+(h0-md)*.2;s*=mix(vec3(1),vec3(1.03,.99,.95),(texture(uNoise,wp/173.).r-.5)*1.2);ro=clamp(ro-(h0-md)*.15,.3,1.);}
 vec3 a=lin(s),N=normalize(vec3(nxy,1.));
 vec4 sb=texture(uSh,sc);float cs=sol(wp),sh=cs*(1.-sb.r*mix(.94,.5,uDk)),oc=ao*(1.-sb.a*.72);
 vec3 ex=texture(uLit,sc).rgb;if(uTk>.001){vec3 tc=lin(texture(uTorch,uv).rgb);ex+=mix(vec3(lum(tc)),tc,.7)*uTk*1.2;}
 float veg=vg;
 vec3 c=luz(a,N,ro,oc,0.,sh,veg*.6,vec3(.75,1.,.25),ex);if(uTk>.001)c+=lin(texture(uTorch,uv).rgb)*uTk*.85;
 if(uAgua>.5&&uCamada<.5){vec4 q=texture(uWat,uv);float b=smoothstep(1.06,1.24,s.b/max(s.r,.02)),w=smoothstep(.25,.6,q.r)*max(b,uSea*smoothstep(.6,.95,q.r));if(w>.004){
  float e=.8,h0=onda(wp),hx=onda(wp+vec2(e,0)),hy=onda(wp+vec2(0,e));float am=mix(6.5,8.,uSea);vec3 n=normalize(vec3(-(hx-h0)*am,-(hy-h0)*am*1.2,1.));
  float fundo=smoothstep(.0,.8,q.b);vec3 base=lin(texture(uLand,uv+n.xy*.0025,3.).rgb)*uG;vec3 deep=base*mix(vec3(.72,.92,.94),mix(vec3(.26,.46,.58),vec3(.16,.44,.56),uSea),fundo);
  float crista=smoothstep(.45,.85,h0);vec3 sss=vec3(.02,.20,.18)*uG*uSunC*crista*(.3+.7*(1.-fundo))*sh*(1.-uDk*.8);
  float cd=clamp(dot(n,V),0.,1.),F=.05+.95*pow(1.-cd,4.);F=clamp(F*1.25+.02,0.,.6);
  vec3 r=reflect(-V,n);vec3 ceu=env(normalize(vec3(r.xy*1.6,r.z)),1.6)*mix(vec3(1),uG,.6);
  // reflexo plano: figuras espelhadas e a margem de cima
  float du=q.g*40.;vec2 rv=vec2(wp.x+n.x*9.,wp.y-2.*du-n.y*7.)/uWH;vec3 marg=lin(texture(uLand,rv,1.5).rgb)*uG*.85;ceu=mix(ceu,marg,smoothstep(26.,3.,du)*step(q.g,.98)*.85);
  vec4 pl=texture(uRef,sc+vec2(n.x,-n.y)*.018);ceu=ceu*(1.-pl.a)+pl.rgb;F=mix(F,.62,pl.a*.9);
  vec3 wc=deep*vec3(.92,1.12,1.16)*(.5+.6*sh)*(.8+.45*smoothstep(.3,.75,h0))*(1.-sb.a*.35)+sss;wc+=(a-lin(texture(uLand,uv,3.).rgb))*uG*.75;wc=mix(wc,ceu,F);
  vec3 hv=normalize(uL+V);wc+=min(ggx(n,hv,.2),12.)*.032*uSunC*uG*cs*mix(1.,.5,uDk);wc+=ex*base*1.5;
  float bd=1.-smoothstep(.02,.34,q.b+(texture(uNoise,wp/16.+uT*.02).g-.5)*.3),fo=smoothstep(.55,.8,texture(uNoise,wp/11.+vec2(uT*.03,-uT*.02)).b)*bd;fo+=uSea*smoothstep(.66,.86,h0)*smoothstep(.5,.85,textureLod(uNoise,M1*wp/19.+uT*.015,0.).b)*.5;
  wc=mix(wc,uG*(uSunC*.8*sh+.2)*.9,clamp(fo,0.,1.)*.6);c=mix(c,wc,w);}}
 if(uCamada>.5){float k=top.a*uAlfa;o=vec4(c*k,k);}else o=vec4(c,1);}`,
// feixes de luz: atravessa o céu nublado na direção do sol e soma a claridade que sobra na névoa
raios:HD+FS+COM+`uniform float uForca;void main(){vec2 px=vec2(vUv.x,1.-vUv.y)*uRes,wp=uCam.xy+px*uCam.z;vec2 d=uL.xy/max(uL.z,.35);float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),a=0.,b=0.;
 for(int i=0;i<12;i++){float z=(float(i)+j)*16.;vec2 p=wp+d*z;float cl=textureLod(uNoise,p/420.+uWind*2.,0.).r*.6+textureLod(uNoise,p/150.+uWind*3.,0.).a*.4,ab=smoothstep(.53,.42,cl),f=textureLod(uNoise,p/260.-uWind*4.+z*.002,0.).a;a+=ab*(.35+f*1.1)*exp(-z*.006);b+=f;}
 a/=12.;b/=12.;float neb=smoothstep(.45,.8,b)*uFog;vec3 c=uSunC*uG*max(a-.12,0.)*uForca;c+=mix(vec3(.55,.62,.72),vec3(.12,.16,.28),uDk)*uG*neb*.015;c+=texture(uLit,vUv).rgb*(.035+.10*uDk+neb*.2);
 if(uTk>.001)c+=lin(textureLod(uTorch,wp/uWH,5.).rgb)*uTk*.28;o=vec4(c,1);}`,
desce:HD+FS+`uniform sampler2D uA;uniform vec2 uPx;uniform float uCorte;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;vec3 q=texture(uA,vUv+d*uPx).rgb;if(uCorte>0.){float m=max(q.r,max(q.g,q.b));q*=smoothstep(uCorte,uCorte*1.9,m);q=min(q,vec3(9));}c+=q;}o=vec4(c*.25,1);}`,
sobe:HD+FS+`uniform sampler2D uA;uniform vec2 uPx;uniform float uK;void main(){vec3 c=texture(uA,vUv).rgb*4.;c+=(texture(uA,vUv+uPx*vec2(1,0)).rgb+texture(uA,vUv-uPx*vec2(1,0)).rgb+texture(uA,vUv+uPx*vec2(0,1)).rgb+texture(uA,vUv-uPx*vec2(0,1)).rgb)*2.;c+=texture(uA,vUv+uPx).rgb+texture(uA,vUv-uPx).rgb+texture(uA,vUv+uPx*vec2(1,-1)).rgb+texture(uA,vUv+uPx*vec2(-1,1)).rgb;o=vec4(c/16.*uK,1);}`,
// acabamento: nitidez, brilho, curva de filme, cor por horário, vinheta e grão
fim:HD+FS+`uniform sampler2D uA,uB,uC;uniform vec2 uRes;uniform float uT,uDk,uLow,uSang;float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
void main(){vec2 u=vUv;vec3 c;vec2 e=1./uRes;c=texture(uA,u).rgb;
 // nitidez: realça o contorno sem passar do claro e do escuro dos vizinhos
 vec3 n1=texture(uA,u+vec2(0,e.y)).rgb,n2=texture(uA,u-vec2(0,e.y)).rgb,n3=texture(uA,u+vec2(e.x,0)).rgb,n4=texture(uA,u-vec2(e.x,0)).rgb,lo=min(c,min(min(n1,n2),min(n3,n4))),hi=max(c,max(max(n1,n2),max(n3,n4)));c=clamp(c+(c*4.-n1-n2-n3-n4)*.22,lo*.8,hi*1.12);
 vec3 f=texture(uC,u).rgb;c=c*(1.-clamp(lum(f)*.8,0.,.4))+f;c+=texture(uB,u).rgb*.28;
 vec3 k=vec3(.62);c=mix(c,k+(1.-k)*(1.-exp(-(c-k)/(1.-k))),step(k,c));
 float l=lum(c);c=mix(vec3(l),c,1.05-.1*uDk);vec3 so=mix(vec3(.94,1.,1.07),vec3(.95,.99,1.06),uDk),al=mix(vec3(1.05,1.01,.94),vec3(1.10,1.,.86),uLow);c*=mix(so,al,smoothstep(.02,.45,l));
 c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.2);
 vec2 q=(u-.5)*vec2(1.,.9);float vg=1.-smoothstep(.36,.9,length(q))*.34;c*=vg;c=mix(c,c*vec3(1.05,.8,.76),uSang);
 float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.022;o=vec4(c,1);}`
};
// figuras: uma chamada só, na ordem de trás para a frente
const VS_F=HD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;
uniform vec4 uCam;uniform vec2 uRes,uSv;uniform int uPasse;uniform vec2 uTs[4];out vec2 vUv;out vec2 vP;out vec2 vW;flat out vec4 vR;flat out vec4 vI;flat out vec4 vK;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 s=a0.zw;float ft=a2.w;vec2 d=vec2(q.x-.5,q.y-ft)*s;vec2 f=a0.xy;float fp=a3.w,alt=(fp-q.y)*s.y,bs=(fp-ft)*s.y;vP=vec2(q.x*2.-1.,(fp-q.y)/fp);
 if(a2.x!=0.){float c=cos(a2.x),n=sin(a2.x);d=mat2(c,n,-n,c)*d;}
 if(uPasse==1){if(a3.z<.5)d.y=bs+alt;else d+=vec2(0,3.2);}
 if(uPasse==2){if(a3.z<.5){float h=max(alt,-s.y*.05);d=vec2(d.x*.92,bs-.35)+uSv*h;}else d+=uSv*2.2;}
 if(uPasse>0&&a3.z>1.5)d*=0.;vec2 w=f+d-vec2(0,uPasse==0?a3.x:0.);vW=f;vUv=a1.xy+q*a1.zw;vR=vec4(a1.xy,a1.xy+a1.zw);int t=int(a2.z);float tx=a1.z*uTs[t].x/(s.x*uCam.w);vI=vec4(a2.z,a2.y,max(log2(tx)-.6,0.),a2.x);vK=vec4(a3.y,a3.z,0.,s.y);
 vec2 p=(w-uCam.xy)*uCam.w/uRes;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
const FS_F=HD+`in vec2 vUv;in vec2 vP;in vec2 vW;flat in vec4 vR;flat in vec4 vI;flat in vec4 vK;out vec4 o;uniform int uPasse;uniform sampler2D uS0,uS1,uS2,uS3,uN0,uN1,uN2,uN3;uniform float uPlanta;`+COM+`
vec4 cor(vec2 u,float l){int t=int(vI.x);return t==0?textureLod(uS0,u,l):t==1?textureLod(uS1,u,l):t==2?textureLod(uS2,u,l):textureLod(uS3,u,l);}
vec4 mat(vec2 u,float l){int t=int(vI.x);return t==0?textureLod(uN0,u,l):t==1?textureLod(uN1,u,l):t==2?textureLod(uN2,u,l):textureLod(uN3,u,l);}
void main(){vec2 u=vUv;vec4 c;
 if(uPasse==2){float hh=clamp(vP.y,0.,1.);float l=vI.z+.6+hh*2.3;vec2 m=(vR.zw-vR.xy)*.03;c=cor(clamp(u,vR.xy+m,vR.zw-m),min(l,3.6));float x=max(c.r,max(c.g,c.b))/max(c.a,.01),s=smoothstep(.12,.05,x)*smoothstep(.965,.88,c.a);o=vec4(c.a*(1.-s)*mix(1.,.55,hh)*vI.y,0,0,0);return;}
 c=cor(u,vI.z);if(c.a<.01)discard;vec3 al=c.rgb/c.a;float mx=max(al.r,max(al.g,al.b)),s=smoothstep(.12,.05,mx)*smoothstep(.965,.88,c.a),a=c.a*(1.-s);if(a<.01)discard;
 if(uPasse==1){o=vec4(lin(al)*uG*.9,1)*a*vI.y*.85*smoothstep(1.15,.2,vP.y);return;}
 vec4 m=mat(u,max(vI.z-1.,0.));vec2 n=m.xy*2.-1.;if(vI.w!=0.){float k=cos(vI.w),q=sin(vI.w);n=mat2(k,q,-q,k)*n;}
 vec3 N=vK.y>.5?normalize(vec3(n*.9,1.)):normalize(vec3(n.x,0,0)*1.15+vec3(0,-V.z,V.y)*(-n.y*1.15)+mix(V,vec3(0,0,1),.45));
 vec3 A=lin(al);float ro=m.w,me=smoothstep(.6,.34,ro);float pele=smoothstep(.04,.12,al.r-al.g)*smoothstep(.0,.08,al.g-al.b)*smoothstep(.34,.45,al.r)*smoothstep(.42,.55,al.g/max(al.r,.01))*smoothstep(.75,.62,al.b/max(al.r,.01));
 vec2 sc=((vW-uCam.xy)*uCam.w/uRes);sc.y=1.-sc.y;vec3 ex=texture(uLit,sc).rgb;if(uTk>.001){vec3 tc=lin(textureLod(uTorch,vW/uWH,3.).rgb);ex+=mix(vec3(lum(tc)),tc,.6)*uTk*1.5;};
 float ao=mix(.35,1.,smoothstep(-.05,.45,vP.y+vK.y)),fina=1.-smoothstep(.35,.95,m.z);
 vec3 tin=mix(vec3(1.),vec3(1.25,.42,.26),pele);float ss=mix(.12,1.,pele)*(.3+.7*fina);
 vec3 r=luz(A,N,mix(ro,.5,pele*.6),ao,me,sol(vW),ss,tin,ex);
 float rim=fina*smoothstep(-.2,.7,dot(N,normalize(vec3(uL.xy,.15))));r+=A*uSunC*uG*rim*.32*sol(vW);r*=mix(.9,.7,smoothstep(.45,.85,mx))*(vK.y>.5?.8:1.);
 r=mix(r,vec3(.55,.03,.02)*uG,clamp(vK.x,0.,1.)*.22);o=vec4(r,1)*a*vI.y;}`;
// partículas: poeira e fumaça iluminadas, fogo, faíscas, espuma, destroços
const VS_P=HD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;uniform vec4 uCam;uniform vec2 uRes;out vec2 p;out vec2 vW;flat out vec4 vC;flat out vec4 vI;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;p=q;vC=a1;vI=a2;float c=cos(a2.w),s=sin(a2.w);vec2 d=mat2(c,s,-s,c)*(q*a0.zw);vW=a0.xy;vec2 w=(a0.xy+d-uCam.xy)*uCam.w/uRes;gl_Position=vec4(w.x*2.-1.,1.-w.y*2.,0,1);}`;
const FS_P=HD+`in vec2 p;in vec2 vW;flat in vec4 vC;flat in vec4 vI;out vec4 o;`+COM+`
void main(){int t=int(vI.x);float q=vI.y,sd=vI.z,r=length(p);vec3 c=vC.rgb;float a=vC.a;
 if(t==0){if(r>1.)discard;vec2 u=p*.17+vec2(sd*.37,sd*.71);float n=texture(uNoise,u+vec2(0,q*.09)).r*.62+texture(uNoise,u*2.7-vec2(q*.12,0)).a*.38;float d=smoothstep(1.,.12,r+(.52-n)*2.1)*smoothstep(1.,.75,r);d*=smoothstep(q*.55-.12,q*.55+.3,n+.12);
  float e=.02,nx=texture(uNoise,u+vec2(e,q*.09)).r-texture(uNoise,u+vec2(-e,q*.09)).r,ny=texture(uNoise,u+vec2(0,q*.09+e)).r-texture(uNoise,u+vec2(0,q*.09-e)).r;vec3 N=normalize(vec3(p*.75-vec2(nx,ny)*5.,.75));float l=clamp(dot(N,uL)*.6+.45,0.,1.4);
  vec2 sc=(vW-uCam.xy)*uCam.w/uRes;sc.y=1.-sc.y;vec3 am=env(N,5.);am/=max(lum(env(vec3(0,0,1),5.)),.02);vec3 k=lin(c)*(uG*(uSunC*l*.85*sol(vW)+mix(vec3(1),am,.5)*.3)+texture(uLit,sc).rgb*1.6);k+=uSunC*uG*lin(c)*pow(1.-d,2.)*.25;o=vec4(k,1)*clamp(d*a,0.,1.);}
 else if(t==1){vec2 u=vec2(p.x,p.y);float y=(1.-p.y)*.5;float n=texture(uNoise,vec2(u.x*.16+sd,u.y*.13+uT*.42+sd*3.)).r*.6+texture(uNoise,vec2(u.x*.4-sd,u.y*.3+uT*.8)).a*.4;float w=(1.-y)*.72*smoothstep(0.,.14,y+.04);float d=smoothstep(w,w*.1,abs(u.x+(n-.5)*.9*y)+(n-.5)*.55*y+ .0);d*=smoothstep(1.02,.35,y+(n-.5)*1.1);d*=a;
  vec3 k=mix(vec3(1.,.09,.01),vec3(1.,.36,.04),smoothstep(.12,.6,d));k=mix(k,vec3(1.,.78,.32),smoothstep(.6,1.,d));o=vec4(k*d*(.35+d*1.15),d*.62);}
 else if(t==2){float d=pow(max(1.-r,0.),2.2);o=vec4(lin(c)*d*a,0);}
 else if(t==3){float d=pow(max(1.-abs(p.y),0.),2.)*smoothstep(1.,.2,abs(p.x))*(p.x*.5+.5);o=vec4(c*d*a,0);}
 else if(t==4){float d=smoothstep(1.,.86,r)*mix(.4,1.,smoothstep(.55,.85,r));if(r>1.)discard;o=vec4(lin(c),1)*d*a;}
 else if(t==5){vec4 wt=textureLod(uWat,(vW)/uWH,0.);float x=p.x*.5+.5,v=abs(p.y),b=mix(.95,.08,x),n=texture(uNoise,vec2(p.x*.35+sd,p.y*.3)+uT*.03).b*.6+texture(uNoise,p*.5+sd).g*.5;float d=smoothstep(.2,.0,abs(v-b*.8))*x*1.1+smoothstep(b*.7,0.,v)*x*.7;d*=smoothstep(.32,.72,n+x*.25)*smoothstep(1.,.93,x)*smoothstep(0.,.25,x);o=vec4(uG*(uSunC*.75+.25)*.95,1)*clamp(d*a,0.,1.)*smoothstep(.2,.5,wt.r);}
 else if(t==6){if(r>1.)discard;vec3 N=vec3(p,sqrt(max(1.-r*r,0.)));float l=.35+.75*max(dot(N,uL),0.)+.8*pow(max(dot(N,normalize(uL+V)),0.),30.);o=vec4(lin(c)*uG*l,1)*smoothstep(1.,.8,r)*a;}
 else if(t==7){if(r>1.)discard;float n=texture(uNoise,p*.3+sd+q*.05).b*.6+texture(uNoise,p*.7+sd).g*.5,d=smoothstep(1.,.5,r+(.6-n)*.9)*smoothstep(q*.9,q*.9+.25,n+.15);float an=vI.w>5.?smoothstep(q-.45,q,r):1.;o=vec4(uG*(uSunC*.8+.25),1)*clamp(d*a*an,0.,1.);}
 else{float d=smoothstep(1.,.6,abs(p.x)+abs(p.y)*1.7);o=vec4(lin(c)*uG*(uSunC*.8+.3),1)*d*a;}}`;
const FS_L=HD+`in vec2 p;in vec2 vW;flat in vec4 vC;flat in vec4 vI;out vec4 o;void main(){float r=length(p);if(r>1.)discard;float d=1.-r;d=d*d/(1.+7.*r*r)*(1.-r*r);o=vec4(vC.rgb*vC.a*d*2.4,0);}`;
const FS_O=HD+`in vec2 p;in vec2 vW;flat in vec4 vC;flat in vec4 vI;out vec4 o;void main(){float r=length(p);if(r>1.)discard;o=vec4(0,0,0,vC.a*(1.-r)*(1.-r));}`;

// ---------- utilitários de GL ----------
const P={};function prog(n,v,f){const s=(t,x)=>{const h=gl.createShader(t);gl.shaderSource(h,x);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(n+': '+gl.getShaderInfoLog(h));return h};const p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,v));gl.attachShader(p,s(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(n+': '+gl.getProgramInfoLog(p));const u={};for(let i=0,k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)|0;i<k;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return P[n]={p,u,s:{}}}
let cur=null,UN={};const use=n=>{cur=P[n];gl.useProgram(cur.p);unit=0;return cur.u};let unit=0;
const F1=(n,v)=>{const u=cur.u[n];if(u)gl.uniform1f(u,v)},F2=(n,a,b)=>{const u=cur.u[n];if(u)gl.uniform2f(u,a,b)},F3=(n,a)=>{const u=cur.u[n];if(u)gl.uniform3f(u,...a)},F4=(n,a)=>{const u=cur.u[n];if(u)gl.uniform4f(u,...a)},I1=(n,v)=>{const u=cur.u[n];if(u)gl.uniform1i(u,v)};
const TX=(n,t)=>{const u=cur.u[n];if(!u)return;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t||vazio);gl.uniform1i(u,unit++)};let vazio;
function tex(w,h,o={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const f=o.hdr;const lv=o.mip?Math.floor(Math.log2(Math.max(w,h)))+1:1;gl.texStorage2D(gl.TEXTURE_2D,lv,f?gl.RGBA16F:gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,o.rep==1?gl.REPEAT:gl.CLAMP_TO_EDGE);t.w=w;t.h=h;return t}
function alvo(w,h,o){const t=tex(w,h,o),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
const solta=a=>{if(a){gl.deleteTexture(a.t);gl.deleteFramebuffer(a.f)}};
const para=(a,limpa)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,a?a.f:null);gl.viewport(0,0,a?a.w:tela.width,a?a.h:tela.height);if(limpa){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}};
const tri=()=>{gl.bindVertexArray(vaoV);gl.drawArrays(gl.TRIANGLES,0,3)};
function img(i,o={}){const w=i.naturalWidth||i.width,h=i.naturalHeight||i.height;const t=tex(w,h,{mip:1,...o});gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);return t}
const OP=()=>gl.disable(gl.BLEND),PM=()=>{gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)};
let vaoV;function lote(n,k){// instâncias
 const o={d:new Float32Array(n*k*4),n:0,k,cap:n,b:gl.createBuffer(),v:gl.createVertexArray()};gl.bindVertexArray(o.v);gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.bufferData(gl.ARRAY_BUFFER,o.d.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<k;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,k*16,i*16);gl.vertexAttribDivisor(i,1)}return o}
const sobe=o=>{if(!o.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.bufferData(gl.ARRAY_BUFFER,o.d.byteLength,gl.DYNAMIC_DRAW);gl.bufferSubData(gl.ARRAY_BUFFER,0,o.d,0,o.n*o.k*4)},pinta=o=>{if(!o.n)return;gl.bindVertexArray(o.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,o.n)};

// ---------- ruído procedural (ladrilho 256) ----------
function ruido(){const N=256,d=new Uint8Array(N*N*4);const rede=(p,s)=>{const g=new Float32Array(p*p);let r=s;for(let i=0;i<p*p;i++){r=(r*16807)%2147483647;g[i]=r/2147483647}return(x,y)=>{const u=x/N*p,v=y/N*p,i=u|0,j=v|0;let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(m,n)=>g[(n%p)*p+m%p];return(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}};
 const fb=(p,s,o)=>{const L=[];let w=1,t=0;for(let i=0;i<o;i++){L.push([rede(Math.min(p<<i,N),s+i*977),w]);t+=w;w*=.52}return(x,y)=>{let v=0;for(const[f,k]of L)v+=f(x,y)*k;return v/t}};
 const A=fb(4,31,6),B=fb(24,771,4),D=fb(5,4243,6);const C=14,pt=[];let r=991;for(let i=0;i<C*C;i++){r=(r*16807)%2147483647;const a=r/2147483647;r=(r*16807)%2147483647;pt.push([a,r/2147483647])}
 const cel=(x,y)=>{const u=x/N*C,v=y/N*C,i=u|0,j=v|0;let m=9;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const q=pt[((j+b+C)%C)*C+(i+a+C)%C],e=(i+a+q[0]-u)**2+(j+b+q[1]-v)**2;if(e<m)m=e}return Math.min(1,Math.sqrt(m))};
 const esc=(v)=>clamp((v-.5)*1.7+.5,0,1);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=esc(A(x,y))*255;d[i+1]=esc(B(x,y))*255;d[i+2]=cel(x,y)*255;d[i+3]=esc(D(x,y))*255}
 const t=tex(N,N,{mip:1,rep:1});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);return t}
// água: máscara, distância até a margem de cima e distância até a borda mais próxima
function achaAgua(im){const w=256,h=Math.round(w*H/W),e=mk(w,h),g=e.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);const d=g.getImageData(0,0,w,h).data;let m=new Uint8Array(w*h);for(let i=0;i<w*h;i++){const r=d[i*4],G=d[i*4+1],b=d[i*4+2];m[i]=b>r*1.2&&G>r*1.1?1:0}
 const v=new Uint8Array(w*h),out=new Uint8Array(w*h);let tot=0;for(let s=0;s<w*h;s++)if(m[s]&&!v[s]){const f=[s];v[s]=1;for(let k=0;k<f.length;k++){const i=f[k],x=i%w,y=i/w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(m[j]&&!v[j]){v[j]=1;f.push(j)}}}if(f.length>(cx.aguaMin||260)){for(const i of f)out[i]=1;tot+=f.length}}
 // fecha furos de 1 célula e mede distâncias
 const D=new Float32Array(w*h).fill(99);for(let i=0;i<w*h;i++)if(!out[i])D[i]=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(x)D[i]=Math.min(D[i],D[i-1]+1);if(y)D[i]=Math.min(D[i],D[i-w]+1)}for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(x<w-1)D[i]=Math.min(D[i],D[i+1]+1);if(y<h-1)D[i]=Math.min(D[i],D[i+w]+1)}
 const o=new Uint8Array(w*h*4),un=W/w;for(let x=0;x<w;x++){let k=99;for(let y=0;y<h;y++){const i=y*w+x;let viz=out[i];if(!viz)for(const j of[i-1,i+1,i-w,i+w])if(out[j])viz=1;k=out[i]?k+1:0;o[i*4]=viz?255:0;o[i*4+1]=Math.min(255,k*un/40*255);o[i*4+2]=Math.min(255,D[i]*un/22*255);o[i*4+3]=255}}
 aguaM={w,h,m:out};if(texW)gl.deleteTexture(texW);texW=tex(w,h);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,o);return tot>300}

// ---------- estado ----------
let texR,texW=null,aguaM=null,temAgua=false,land=null,landF=null,mat=null,torch=null,topo=null,muro=null,sheets=[],amb,FG,CHN,AR,LZ,OCL,cena,som,ref,lit,vol,b0,b1,b2,tam='',esc=1,ambM=-99,sujo=0,sujoT=0,prev=null,rasc=null,rascT=null;
const POOL=[];let t0=performance.now(),tr=0,dtq=0,q0=[],nivel=3;
const cq={};
L.init=(c)=>{cx=c;cv=c.cv;W=c.W;H=c.H;if(!L.on)return;try{
 tela.id='luz';tela.setAttribute('aria-hidden','true');const s=getComputedStyle(cv);if(s.position=='static')cv.style.position='relative';tela.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none';cv.parentNode.insertBefore(tela,cv);cv.style.background='transparent';if(getComputedStyle(cv.parentNode).position=='static')cv.parentNode.style.position='relative';
 tela.addEventListener('webglcontextlost',e=>{e.preventDefault();L.desliga()});
 vaoV=gl.createVertexArray();vazio=tex(1,1);for(const k in SRC)prog(k,VQ,SRC[k]);prog('fig',VS_F,FS_F);prog('part',VS_P,FS_P);prog('luzes',VS_P,FS_L);prog('ocl',VS_P,FS_O);
 texR=ruido();amb=alvo(128,64,{hdr:1,mip:1,rep:2});FG=lote(3200,4);CHN=lote(3200,3);AR=lote(2600,3);LZ=lote(160,3);OCL=lote(3200,3);
 rasc=mk(256,256);rasc.g=rasc.getContext('2d');rascT=tex(256,256);nivel=L.modo=='leve'?1:3;esc=L.modo=='leve'?.8:1}catch(e){console.warn('Luz desligada:',e.message);L.on=false;tela.remove()}};
L.desliga=()=>{if(!L.on)return;L.on=false;tela.remove();cx?.volta?.()};
const cheio=(o)=>{if(o.n<o.cap)return true;if(o.cap>24000)return false;const d=new Float32Array(o.cap*2*o.k*4);d.set(o.d);o.d=d;o.cap*=2;return true};
// figuras: folha de sprites e o mapa de normais feito dela
// onde o pé toca o chão em cada linha da folha: a sombra e o reflexo nascem ali
function pes(im,c){const n=Math.round(im.naturalHeight/c),e=mk(c,n*c),g=e.getContext('2d',{willReadFrequently:true}),o=[];g.drawImage(im,0,0,c,n*c,0,0,c,n*c);const d=g.getImageData(0,0,c,n*c).data;for(let r=0;r<n;r++){let y=c-1;for(;y>c*.5;y--){let k=0;for(let x=0;x<c;x++){const i=((r*c+y)*c+x)*4;if(d[i+3]>235&&Math.max(d[i],d[i+1],d[i+2])>15)k++}if(k>1)break}o.push((y+.5)/c)}return o}
L.folha=(i,im,cel)=>{if(!L.on||!im?.naturalWidth)return;const c=img(im),w=im.naturalWidth>>1,h=im.naturalHeight>>1;const a=alvo(w,h,{mip:1}),b=alvo(w,h,{mip:1});OP();use('limpa');TX('uA',c);para(a);tri();gl.bindTexture(gl.TEXTURE_2D,a.t);gl.generateMipmap(gl.TEXTURE_2D);use('matf');TX('uA',a.t);F2('uPx',1/w,1/h);para(b);tri();gl.bindTexture(gl.TEXTURE_2D,b.t);gl.generateMipmap(gl.TEXTURE_2D);solta(a);gl.deleteFramebuffer(b.f);sheets[i]={c,m:b.t,w:im.naturalWidth,h:im.naturalHeight,pe:pes(im,cel)}};
let landI=null;L.terreno=(im)=>{if(!L.on||!im?.naturalWidth)return;const novo=im!=landI;landI=im;if(land&&novo){solta({t:land,f:landF});land=null}
 if(!land){land=img(im);landF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,landF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,land,0)}else if(sujo!==0||carimbos){gl.bindTexture(gl.TEXTURE_2D,land);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D)}carimbos=0;sujo=0;POOL.length=0;
 if(novo){if(mat)solta(mat);const k=Math.min(1,2048/Math.max(land.w,land.h)),w=land.w*k|0,h=land.h*k|0;mat=alvo(w,h,{mip:1});OP();use('matc');TX('uLand',land);TX('uNoise',texR);F2('uWH',W,H);F2('uPx',1/w,1/h);para(mat);tri();gl.bindTexture(gl.TEXTURE_2D,mat.t);gl.generateMipmap(gl.TEXTURE_2D);temAgua=achaAgua(im)}};
L.tocha=im=>{if(L.on&&im?.naturalWidth)torch=img(im)};L.copa=(im,a)=>{if(!L.on)return;topo={t:img(im),a}};L.copaA=a=>{if(topo)topo.a=a};
L.muralha=(cvs,y,h)=>{if(!L.on)return;if(!muro)muro={t:tex(cvs.width,cvs.height,{mip:1}),y,h};gl.bindTexture(gl.TEXTURE_2D,muro.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,cvs);gl.generateMipmap(gl.TEXTURE_2D)};
// marcas no chão (caídos, sangue, crateras): desenha cada uma num rascunho e grava no terreno da placa de vídeo
let carimbos=0;L.carimbo=(S,passo,TS,up,f)=>{const d=S.dead,g=rasc.g,pr=CanvasRenderingContext2D.prototype,n=Math.min(d.length/passo,7),u=256/TS;for(let k=0;k<n;k++){const e=d.splice(0,passo),x0=e[0]-u/2,y0=e[1]-(up?up(e[0],e[1]):0)-u/2;pr.setTransform.call(g,1,0,0,1,0,0);g.clearRect(0,0,256,256);g.globalAlpha=1;g.setTransform=()=>pr.setTransform.call(g,TS,0,0,TS,-x0*TS,-y0*TS);S.dead=e;f(g);S.dead=d;
  gl.bindTexture(gl.TEXTURE_2D,rascT);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,rasc);
  const s=land.w/W;gl.bindFramebuffer(gl.FRAMEBUFFER,landF);gl.viewport(Math.round(x0*s),Math.round(y0*s),Math.round(u*s),Math.round(u*s));PM();use('copia');TX('uA',rascT);tri();carimbos++;sujo=1}};
// troca um pedaço do terreno durante a batalha (obra que cresce, paliçada que cai). e = canvas com transparência; x,y,w,h no mundo
let remT=null;L.remendo=(e,x,y,w,h)=>{if(!L.on||!land)return;if(remT)gl.deleteTexture(remT);remT=img(e);const s=land.w/W;gl.bindFramebuffer(gl.FRAMEBUFFER,landF);gl.viewport(Math.round(x*s),Math.round(y*s),Math.round(w*s),Math.round(h*s));PM();use('copia');TX('uA',remT);tri();carimbos++;sujo=1;refaz=1};let refaz=0;
// ---------- filas do quadro ----------
// figura: folha i, recorte em px, posição do pé, tamanho, fração do pé, giro, alfa, tipo (1 = visto de cima), altura do chão
L.f=(i,sx,sy,sw,sh,x,y,w,h,pe,o)=>{const s=sheets[i];if(!s||!cheio(FG))return;const d=FG.d,k=FG.n++*16;d[k]=x;d[k+1]=y;d[k+2]=w;d[k+3]=h;d[k+4]=(sx+.5)/s.w;d[k+5]=(sy+.5)/s.h;d[k+6]=(sw-1)/s.w;d[k+7]=(sh-1)/s.h;d[k+8]=o?.rot||0;d[k+9]=o?.a??1;d[k+10]=i;d[k+11]=pe;d[k+12]=o?.z||0;d[k+13]=o?.hit||0;d[k+14]=o?.cima||0;const fp=o?.cima?pe:s.pe[sy/sh|0]??pe,yb=y+(fp-pe)*h;d[k+15]=fp;
 if(o?.cima!=2&&cheio(OCL)){const e=OCL.d,q=OCL.n++*12;const r=o?.cima?w*.42:w*.34;e[q]=x;e[q+1]=yb-(o?.cima?0:.6);e[q+2]=r;e[q+3]=o?.cima?r:r*.62;e[q+7]=(o?.a??1)*(o?.cima?.35:.62);e[q+11]=0}};
const poe=(o,t,x,y,rx,ry,r,g,b,a,q=0,s=0,rot=0)=>{if(!cheio(o))return;const d=o.d,k=o.n++*12;d[k]=x;d[k+1]=y;d[k+2]=rx;d[k+3]=ry;d[k+4]=r;d[k+5]=g;d[k+6]=b;d[k+7]=a;d[k+8]=t;d[k+9]=q;d[k+10]=s;d[k+11]=rot};
L.chao=(t,...a)=>poe(CHN,t,...a);L.ar=(t,...a)=>poe(AR,t,...a);L.luz=(x,y,r,c,a)=>{if(LZ.n<150)poe(LZ,0,x,y,r,r*.85,c[0],c[1],c[2],a)};
L.anel=(x,y,r,cor=[1,.86,.48],a=.55)=>poe(CHN,4,x,y,r,r*.68,...cor,a);L.brilho=(x,y,r,a=.5)=>poe(CHN,2,x,y,r,r*.68,1,.82,.42,a);
L.po=(x,y,r,q,cor=[.80,.70,.53],a=.5)=>poe(AR,0,x,y-q*6,r,r*.86,...cor,a*Math.min(1,q*7)*(1-q),q,(x*.13+y*.07)%7);
L.solta=(o)=>{if(POOL.length<(nivel>1?620:260))POOL.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:60,t:0,d:1,k:'f',r:1,...o,s:Math.random()*7})};
L.faisca=(x,y,n=3)=>{for(let i=0;i<n;i++)L.solta({x,y,z:5,vx:R(-26,26),vy:R(-14,14),vz:R(4,34),d:R(.18,.5),k:'f',r:R(.5,1)});if(Math.random()<.5)L.solta({x,y,z:3,vx:R(-5,5),vy:R(-3,3),vz:R(2,6),g:0,d:R(.7,1.3),k:'p',r:R(2.5,5)})};
L.sangue=(x,y)=>{for(let i=0;i<3;i++)L.solta({x,y,z:R(4,8),vx:R(-13,13),vy:R(-7,7),vz:R(4,22),g:70,d:R(.35,.6),k:'s',r:R(.35,.8)})};
L.fogo=(x,y,r,f=1)=>{const n=nivel>1?7:4;for(let i=0;i<n;i++){const a=i*2.4,q=r*(i%4)/4,s=(11+(i*7%6))*f;poe(AR,1,x+Math.cos(a)*q,y+Math.sin(a)*q*.7-s*.75,s*.75,s*1.3,1,1,1,.85,0,i*.61+x*.01)}L.luz(x,y-4,r*5+46,[1,.42,.12],(.42+.07*Math.sin(tr*11+x)+.05*Math.sin(tr*17+y))*f);if(dtq&&Math.random()<.5)L.solta({x:x+R(-r,r),y:y+R(-r,r)*.6,z:R(4,14),vx:R(-3,7),vy:R(-2,2),vz:R(14,34),g:-4,d:R(.9,2.2),k:'b',r:R(.35,.75)});if(dtq&&Math.random()<.28)L.solta({x:x+R(-r,r)*.6,y,z:16,vx:R(3,9),vy:R(-1,1),vz:R(12,20),g:0,d:R(2,3.6),k:'n',r:R(9,16)})};
L.tiro=(x,y,r,q)=>{if(q<.3)L.luz(x,y,r*6+30,[1,.62,.28],1.3*(1-q/.3));if(q<.16){poe(AR,2,x,y-3,r*1.5,r*1.3,1,.66,.26,3.2*(1-q/.16));}};
const visto=new WeakSet();
// efeitos do jogo: batida, fumaça de pólvora, poeira, ordem dada
L.efeito=(f,cor=[.70,.64,.54],agua)=>{const q=f.t/f.d;if(f.k=='o'){poe(CHN,4,f.x,f.y,5+q*11,(5+q*11)*.68,1,.85,.45,.9*(1-q));return}if(f.k=='dust'){L.po(f.x,f.y,f.r*(.7+q*1.6),q,[.82,.72,.54],.62);return}
 const novo=!visto.has(f);if(novo)visto.add(f);L.tiro(f.x,f.y,f.r,q);if(novo&&!agua){const n=f.k=='hit'?16:4;for(let i=0;i<n;i++)L.solta({x:f.x,y:f.y,z:2,vx:R(-1,1)*f.r*2.6,vy:R(-1,1)*f.r*1.5,vz:R(18,60),g:110,d:R(.5,1.1),k:'t',r:R(.5,1.5)});L.faisca(f.x,f.y,f.k=='hit'?10:7)}
 if(agua){poe(AR,7,f.x,f.y,f.r*(.6+q*1.3),f.r*(.45+q),1,1,1,.95*(1-q),q,f.x%5,0);if(novo)for(let i=0;i<12;i++)L.solta({x:f.x,y:f.y,z:1,vx:R(-15,15),vy:R(-9,9),vz:R(12,36),g:70,d:R(.5,.95),k:'a',r:R(.4,1)});return}
 for(let k=0;k<5;k++){const r=f.r*(.55+q*1.05),a=k*1.3+f.x;poe(AR,0,f.x+Math.cos(a)*f.r*q*.8,f.y+Math.sin(a)*f.r*q*.5-(f.k=='muz'?q*18:q*5),r,r*.9,...(f.k=='muz'||f.k=='mz'?[.93,.91,.87]:cor),(1-q)*.85,q,a%7)}};
L.ferido=(x,y)=>{if(FG.n)FG.d[FG.n*16-3]=.8;if(dtq&&Math.random()<.14)L.sangue(x,y)};
L.arranque=(FAI,dt)=>{let k=0;for(const p of FAI){if(p[2]==0)L.faisca(p[0],p[1]);p[2]+=Math.max(dt,.001);if(p[2]<.2){poe(AR,2,p[0],p[1],2.2,2.2,1,.75,.4,1.1*(1-p[2]/.2));FAI[k++]=p}}FAI.length=k};
function roda(dt){let k=0;for(const p of POOL){p.t+=dt;if(p.t>=p.d)continue;p.vz-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const q=p.t/p.d;if(p.z<0){p.z=0;p.vz*=-.3;p.vx*=.5;p.vy*=.5;if(p.k=='s'||p.k=='a')continue}const y=p.y-p.z;
 if(p.k=='f'){const v=Math.hypot(p.vx,p.vz-p.vy)||1;poe(AR,3,p.x,y,1+v*.045,.32*p.r+.12,3.4,1.9-q,.75-q*.6,1-q,q,0,Math.atan2(p.vy-p.vz,p.vx))}
 else if(p.k=='b')poe(AR,2,p.x+Math.sin(p.t*5+p.s)*2,y,p.r*1.7,p.r*1.7,1,.5,.16,7*(1-q));
 else if(p.k=='n')poe(AR,0,p.x,y,p.r*(.7+q*1.7),p.r*(.65+q*1.5),.2,.19,.19,.55*Math.min(1,q*6)*(1-q),q,p.s);
 else if(p.k=='p')L.po(p.x,y,p.r*(.6+q),q,[.74,.64,.48],.28);
 else if(p.k=='s')poe(AR,6,p.x,y,p.r,p.r,.55,.04,.03,1);else if(p.k=='a')poe(AR,6,p.x,y,p.r,p.r*1.2,.86,.95,.97,.85*(1-q));
 else if(p.k=='l')poe(AR,8,p.x+Math.sin(p.t*1.7+p.s)*5,y,1.5*p.r,.9*p.r,...p.c,Math.min(1,q*8,(1-q)*8),q,0,p.s+p.t*(1.5+p.s*.3));
 else poe(AR,6,p.x,y,p.r,p.r*.85,.27,.22,.16,1);POOL[k++]=p}POOL.length=k}

// ---------- quadro ----------
function medidas(w,h){const k=Math.min(1,1900/Math.max(w,h))*esc,a=Math.max(2,w*k|0),b=Math.max(2,h*k|0),s=a+'x'+b;if(s==tam)return;tam=s;tela.width=a;tela.height=b;[cena,som,ref,lit,vol,b0,b1,b2].forEach(solta);cena=alvo(a,b,{hdr:1});som=alvo(a>>1||1,b>>1||1);ref=alvo(a>>1||1,b>>1||1,{hdr:1});lit=alvo(a>>3||1,b>>3||1,{hdr:1});vol=alvo(a>>2||1,b>>2||1,{hdr:1});b0=alvo(a>>2||1,b>>2||1,{hdr:1});b1=alvo(a>>3||1,b>>3||1,{hdr:1});b2=alvo(a>>4||1,b>>4||1,{hdr:1})}
const comum=()=>{F4('uCam',cq.cam);F2('uRes',cena.w,cena.h);F2('uWH',W,H);F3('uL',cq.L);F3('uG',cq.G);F3('uSunC',cq.S);F1('uT',tr%1000);F1('uDk',cq.dk);F1('uTk',torch?cq.tk:0);F1('uSea',cx.mar?1:0);F1('uFog',cq.fog);F2('uWind',cq.w[0],cq.w[1]);TX('uNoise',texR);TX('uEnv',amb.t);TX('uLit',lit?.t);TX('uTorch',torch)};
// abre o quadro: câmera e hora. q={z,ox,oy,w,h,min,cor:[r,g,b] 0..255,dk,tocha,anda}
L.abre=q=>{const now=performance.now();dtq=q.anda?Math.min(.05,(now-t0)/1000):0;if(!document.hidden)mede(now-t0);t0=now;tr+=dtq||.004;
 FG.n=CHN.n=AR.n=LZ.n=OCL.n=0;medidas(q.w,q.h);const k=tela.width/q.w,z=q.z*k;cq.cam=[-q.ox*k/z,-q.oy*k/z,1/z,z];
 const m=q.min,t=clamp((m-330)/780,0,1),el=q.dk>.6?.74:.42+.42*Math.sin(Math.PI*t);let lx=-.80+.42*t,ly=-.5;const f=Math.sqrt(1-el*el)/Math.hypot(lx,ly);cq.L=[lx*f,ly*f,el];cq.dk=q.dk;cq.low=1-clamp((el-.45)/.3,0,1);
 cq.G=q.cor.map(v=>Math.pow(v/255,2.2)*(1+.12*q.dk));cq.Gf=q.cor.map(v=>Math.pow((v*(1-.34*q.dk)+88*q.dk)/255,2.2));cq.S=q.dk>.6?[.96,.98,1.04]:[1.05+.05*cq.low,1,.93-.12*cq.low];cq.tk=q.tocha||0;cq.fog=(cq.low*.8+.25+q.dk*.4)*(q.nevoa??1);cq.w=calmo?[.13,.2]:[-(tr*.0095)%1+.13,-(tr*.0042)%1+.2];
 const r=Math.hypot(lx*f,ly*f)/el,s=Math.min(1.35,r)/r/el;cq.sv=[-cq.L[0]*s,-cq.L[1]*s];return cq};
function folhasDoAr(){if(!cx.folhas||!dtq||nivel<2)return;if(Math.random()<.35){const c=cx.folhas[Math.random()*cx.folhas.length|0],v=cq.cam;L.solta({x:v[0]+Math.random()*cena.w*v[2]-20,y:v[1]+Math.random()*cena.h*v[2]+20,z:R(20,50),vx:R(8,18),vy:R(1,5),vz:-R(5,10),g:0,d:R(3,6),k:'l',r:R(.6,1.1),c})}}
function aguaVista(){if(!temAgua)return false;const v=cq.cam,m=aguaM,a=clamp(v[0]/W*m.w|0,0,m.w-1),b=clamp((v[0]+cena.w*v[2])/W*m.w|0,0,m.w-1),c=clamp(v[1]/H*m.h|0,0,m.h-1),d=clamp((v[1]+cena.h*v[2])/H*m.h|0,0,m.h-1);for(let y=c;y<=d;y+=2)for(let x=a;x<=b;x+=2)if(m.m[y*m.w+x])return true;return false}
const figs=p=>{use('fig');comum();F3('uG',cq.Gf);I1('uPasse',p);F2('uSv',...cq.sv);const u=cur.u.uTs;if(u){const a=[];for(let i=0;i<4;i++)a.push(sheets[i]?.w||1,sheets[i]?.h||1);gl.uniform2fv(u,a)}for(let i=0;i<4;i++)TX('uS'+i,sheets[i]?.c);if(p==0)for(let i=0;i<4;i++)TX('uN'+i,sheets[i]?.m);else for(let i=0;i<4;i++)I1('uN'+i,0);pinta(FG)};
L.fecha=()=>{if(!land)return;folhasDoAr();roda(dtq);
 if(sujo&&t0-sujoT>700){sujoT=t0;sujo=0;gl.bindTexture(gl.TEXTURE_2D,land);gl.generateMipmap(gl.TEXTURE_2D);carimbos=1;if(refaz){refaz=0;OP();use('matc');TX('uLand',land);TX('uNoise',texR);F2('uWH',W,H);F2('uPx',1/mat.w,1/mat.h);para(mat);tri();gl.bindTexture(gl.TEXTURE_2D,mat.t);gl.generateMipmap(gl.TEXTURE_2D)}}
 for(const o of[FG,CHN,AR,LZ,OCL])sobe(o);const ag=aguaVista();
 // 1 céu
 const ch=cq.L[2]*400+cq.dk*300+cq.G[0]*90;if(Math.abs(ch-ambM)>3||(L.tq=(L.tq||0)+1)%90==0){ambM=ch;OP();use('ceu');const e=amb.t;cur.u.uEnv=null;const a=lit;F3('uL',cq.L);F3('uSunC',cq.S);F1('uDk',cq.dk);F2('uWind',...cq.w);TX('uNoise',texR);para(amb);tri();gl.bindTexture(gl.TEXTURE_2D,e);gl.generateMipmap(gl.TEXTURE_2D)}
 // 2 luzes de fogo
 para(lit,1);if(LZ.n){gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);use('luzes');F4('uCam',cq.cam);F2('uRes',cena.w,cena.h);pinta(LZ)}
 // 3 sombras suaves e oclusão de contato
 para(som,1);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);figs(2);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.colorMask(false,false,false,true);use('ocl');F4('uCam',cq.cam);F2('uRes',cena.w,cena.h);pinta(OCL);gl.colorMask(true,true,true,true);
 // 4 reflexo plano
 if(ag){para(ref,1);PM();figs(1)}
 // 5 cena
 para(cena);OP();use('chao');comum();TX('uLand',land);TX('uMat',mat.t);TX('uWat',texW);TX('uSh',som.t);TX('uRef',ref.t);TX('uTop',muro?.t);F1('uCamada',0);F1('uAlfa',1);F1('uAgua',ag?1:0);F1('uTemMuro',muro?1:0);if(muro)F4('uMuro',[muro.y,muro.h,0,0]);tri();
 PM();if(CHN.n){use('part');comum();TX('uWat',texW);pinta(CHN)}figs(0);
 if(topo){use('chao');comum();TX('uLand',land);TX('uMat',mat.t);TX('uWat',texW);TX('uSh',vazio);TX('uRef',vazio);TX('uTop',topo.t);F1('uCamada',1);F1('uAlfa',topo.a);F1('uAgua',0);F1('uTemMuro',0);tri()}
 if(AR.n){use('part');comum();TX('uWat',texW);pinta(AR)}OP();
 // 6 luz volumétrica
 para(vol,1);if(nivel>1){use('raios');comum();F1('uForca',(.03+.07*cq.low)*(1-cq.dk*.75)*(cx.raios||1));tri()}
 // 7 brilho
 use('desce');TX('uA',cena.t);F2('uPx',1/cena.w,1/cena.h);F1('uCorte',1.12);para(b0);tri();use('desce');TX('uA',b0.t);F2('uPx',1/b0.w,1/b0.h);F1('uCorte',0);para(b1);tri();use('desce');TX('uA',b1.t);F2('uPx',1/b1.w,1/b1.h);F1('uCorte',0);para(b2);tri();
 gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);use('sobe');TX('uA',b2.t);F2('uPx',1/b2.w,1/b2.h);F1('uK',.9);para(b1);tri();use('sobe');TX('uA',b1.t);F2('uPx',1/b1.w,1/b1.h);F1('uK',.8);para(b0);tri();OP();
 // 8 acabamento
 const v=cq.cam,mx=v[0]+cena.w*v[2]/2,my=v[1]+cena.h*v[2]/2;prev={x:mx,y:my,z:v[3],tam};
 use('fim');TX('uA',cena.t);TX('uB',b0.t);TX('uC',vol.t);F2('uRes',cena.w,cena.h);F1('uT',tr%100);F1('uDk',cq.dk);F1('uLow',cq.low);F1('uSang',cq.sang||0);para(null);tri();
 L.stats={fig:FG.n,part:AR.n+CHN.n,luzes:LZ.n,agua:ag,escala:esc,nivel}};
// baixa a resolução sozinho se o aparelho não acompanhar
let antes=null,teto=0;function mede(d){if(L.modo!='auto'||d>400)return;q0.push(d);if(q0.length<70)return;const m=q0.sort((a,b)=>a-b)[45];q0=[];if(antes&&m<36&&m>antes.m*.9){esc=antes.e;nivel=antes.n;teto=1}/* tela travada em 30 por economia de bateria: volta */if(teto&&m<36){antes=null;return}if(m>27){antes={m,e:esc,n:nivel};/* primeiro tira efeitos, só depois resolução: tropa borrada incomoda mais */if(nivel>1)nivel=1;else if(esc>.75)esc=Math.max(.75,esc-.125);else if(m>75)L.desliga()}else antes=null}
// escolha de gráficos na tela inicial
L.menu=(pai,antes)=>{const d=document.createElement('label');d.className='luzop';d.style.cssText='display:flex;align-items:center;justify-content:center;gap:10px;margin:12px auto;font-size:15px;opacity:.92';d.append('Gráficos');const s=document.createElement('select');s.style.cssText='font:inherit;color:#fff3d2;background:#1b2325;border:1px solid #f0c96a66;border-radius:999px;padding:9px 16px;min-height:44px';for(const[k,n]of[['auto','Automático'],['alto','Alto'],['leve','Leve'],['classico','Clássico (antigo)']]){const o=document.createElement('option');o.value=k;o.textContent=n;o.selected=k==L.modo;s.append(o)}s.onchange=()=>{try{localStorage.setItem(KEY,s.value)}catch{}location.reload()};d.append(s);pai.insertBefore(d,antes||null)};
return L})();
