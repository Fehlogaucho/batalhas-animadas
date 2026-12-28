// O mundo: uma malha que vai de esfera (C=1) a mapa quase plano (C perto de 0), sempre centrada no foco.
import * as T from './lib/three.module.min.js';
const D2R=Math.PI/180,R=180/Math.PI;
export const PATCH={eu:[-14,22,58,58],jp:[122.5,25.4,150.5,45.4],mx:[-113.1,9.4,-85.1,29.4],br:[-50,-19,-22,1],pr:[-72,-37,-44,-17],cn:[99.9,20,127.9,40]};
const bend=`uniform float C;uniform vec2 F;const float R=${R};const float D=${D2R};
vec3 sp(float lo,float la){float k=mix(1.26,1.,C),rc=R/C,a=lo*D*C,b=la*D*C;return rc*vec3(cos(b)*sin(a),sin(b)*k,cos(b)*cos(a));}
vec3 nr(float lo,float la){float a=lo*D*C,b=la*D*C;return vec3(cos(b)*sin(a),sin(b),cos(b)*cos(a));}
vec3 rx(vec3 p){float t=F.y*D*C,c=cos(t),s=sin(t);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}`;
const vs=bend+`varying vec2 L;varying vec3 N;varying vec3 V;varying float K;uniform sampler2D wx;uniform float H;
void main(){vec2 a=position.xy;vec2 s=sign(a),q=pow(abs(a),vec2(1.75));float lo=180.*s.x*q.x;float la=a.y>0.?mix(F.y,89.9,q.y):mix(F.y,-89.9,q.y);
L=vec2(F.x+lo,la);float h=texture2D(wx,vec2(fract((L.x+180.)/360.),(la+90.)/180.)).r;vec3 n=nr(lo,la);
vec3 p=rx(sp(lo,la)-sp(0.,F.y)+n*h*H);N=rx(n);vec4 m=viewMatrix*vec4(p,1.);V=-m.xyz;K=length(vec2(lo*cos(la*D),la-F.y));gl_Position=projectionMatrix*m;}`;
const fs=`precision highp float;varying vec2 L;varying vec3 N;varying vec3 V;varying float K;
uniform float C,tm,mixT,wash,fogA,fogB,sun,pOn,cl;uniform sampler2D w,wx,eu,eux,pt,ptx,tA,tB,cloud;uniform vec4 rE,rP;uniform vec2 spot;uniform float gr;uniform float eOn;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float inr(vec2 u){vec2 d=min(u,1.-u);return smoothstep(0.,.045,min(d.x,d.y));}
void main(){vec2 l=vec2(mod(L.x+180.,360.)-180.,L.y);vec2 u=vec2((l.x+180.)/360.,(l.y+90.)/180.);
vec2 gx=dFdx(L)/vec2(360.,180.),gy=dFdy(L)/vec2(360.,180.);
vec3 c=textureGrad(w,u,gx,gy).rgb;vec3 x=textureGrad(wx,u,gx,gy).rgb;
vec2 e=(l-rE.xy)/(rE.zw-rE.xy);float m=inr(e)*eOn;vec2 es=vec2(360.,180.)/(rE.zw-rE.xy);
vec3 ec=textureGrad(eu,e,gx*es,gy*es).rgb,ex=textureGrad(eux,e,gx*es,gy*es).rgb;c=mix(c,ec,m);x=mix(x,ex,m);
e=(l-rP.xy)/(rP.zw-rP.xy);m=inr(e)*pOn;es=vec2(360.,180.)/(rP.zw-rP.xy);
ec=textureGrad(pt,e,gx*es,gy*es).rgb;ex=textureGrad(ptx,e,gx*es,gy*es).rgb;c=mix(c,ec,m);x=mix(x,ex,m);
float sd=(x.g-.5)*4.,land=smoothstep(-.03,.03,sd);vec3 v=normalize(V);
float fine=smoothstep(170.,60.,length(V));
// mar
float o=1.-land;float n1=ns(l*1.7+vec2(tm*.12,tm*.05)),n2=ns(l*4.3-vec2(tm*.2,-tm*.11));
float wv=sin((sd*15.+n1*2.6)+tm*1.1);float foam=smoothstep(.72,1.,wv)*smoothstep(-.75,-.04,sd)*o;
c+=o*fine*(foam*vec3(.5,.62,.56)*.55+pow(ns(l*vec2(5.,11.)+vec2(tm*.35,n1*3.)),6.)*n1*vec3(.34,.42,.36)*.9);
c*=1.-o*.12*n2;
// noite de campanha: terra em bronze, mar escuro, luz sobre a batalha escolhida
float l0=dot(c,vec3(.3,.55,.15));vec3 night=mix(vec3(l0)*vec3(.62,.80,1.05)*vec3(.62),mix(vec3(l0),c,.38)*vec3(1.12,.88,.66),land);
vec2 sd2=vec2(mod(l.x-spot.x+540.,360.)-180.,l.y-spot.y)*vec2(cos(l.y*.01745),1.2);float hot=exp(-dot(sd2,sd2)/170.);
c=mix(c,night*(.62+hot*.95)+hot*land*vec3(.10,.045,.01),gr);
vec2 f=mix(texture2D(tA,u).rg,texture2D(tB,u).rg,mixT);vec2 q=(f-.5)*5.6;
vec2 inn=smoothstep(-.06,.06,q)*land;vec2 edge=exp(-abs(q-.1)*7.)*land;
float ht=.82+.18*step(.5,fract((l.x+l.y*1.3)*1.5));
vec3 ca=vec3(1.,.20,.10),cb=vec3(.42,.20,1.);float lu=dot(c,vec3(.35,.5,.15));
c=mix(c,ca*(.30+lu*1.25),inn.x*.62*wash*ht);c+=edge.x*wash*vec3(1.,.55,.3)*.75;
c=mix(c,cb*(.36+lu*1.35),inn.y*.60*wash*ht*(1.-inn.x));c+=edge.y*wash*vec3(.62,.5,1.)*.65;
// nuvens e sombra
vec2 cu=vec2(fract(u.x+tm*.0009),u.y);float cd=texture2D(cloud,cu).r,cs=texture2D(cloud,cu+vec2(.004,-.005)).r;
float ca2=cl*mix(smoothstep(mix(24.,15.,gr),mix(60.,42.,gr),K),1.,smoothstep(.4,.9,C));c*=1.-cs*.42*ca2;c=mix(c,mix(vec3(1.,.93,.86),vec3(.62,.55,.58),gr),smoothstep(.12,.85,cd)*mix(.9,.62,gr)*ca2);
// luz do globo
vec3 n=normalize(N);float g=smoothstep(.35,.95,C);float dl=dot(n,normalize(vec3(-.55,.62,.62)));
float day=smoothstep(-.25,.75,dl);c*=mix(1.,mix(.10,1.12,day),g*sun);c=mix(c,c*vec3(1.12,.86,.74),g*(1.-day)*.5);
float fr=pow(1.-max(dot(n,v),0.),2.6);c+=g*fr*mix(vec3(1.,.36,.16),vec3(1.,.72,.45),day)*(.35+.9*day);
// névoa do horizonte
float fg=(1.-g)*smoothstep(fogA,fogB,length(V));c=mix(c,vec3(.55,.17,.17),fg*.85);
gl_FragColor=vec4(c,1.-smoothstep(.72,1.,fg));}`;
export function makeGlobe(cv,onTex){
 const r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});r.setClearColor(0,0);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,1,1,900),ld=new T.TextureLoader(),aniso=Math.min(8,r.capabilities.getMaxAnisotropy());
 const px=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);px.needsUpdate=true;
 const tex=(f,wrap)=>new Promise(k=>ld.load('tex/'+f+'.webp',t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=aniso;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;if(wrap)t.wrapS=T.RepeatWrapping;onTex?.(f);k(t)},undefined,()=>{onTex?.(f);k(px)}));
 const U={C:{value:1},F:{value:new T.Vector2(20,22)},H:{value:3},tm:{value:0},mixT:{value:0},wash:{value:0},fogA:{value:100},fogB:{value:200},sun:{value:1},pOn:{value:0},eOn:{value:0},cl:{value:1},gr:{value:0},spot:{value:new T.Vector2(0,47)},rE:{value:new T.Vector4(...PATCH.eu)},rP:{value:new T.Vector4(0,0,1,1)}};
 for(const k of['w','wx','eu','eux','pt','ptx','tA','tB','cloud'])U[k]={value:px};
 const NX=innerWidth<700?300:420,NY=innerWidth<700?220:300,g=new T.PlaneGeometry(2,2,NX,NY);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,transparent:true}));m.frustumCulled=false;sc.add(m);
 // halo
 const hc=document.createElement('canvas');hc.width=hc.height=512;const h=hc.getContext('2d'),gr=h.createRadialGradient(256,256,150,256,256,256);gr.addColorStop(0,'rgba(255,170,100,0)');gr.addColorStop(.18,'rgba(255,178,110,.95)');gr.addColorStop(.38,'rgba(255,110,60,.38)');gr.addColorStop(1,'rgba(255,80,50,0)');h.fillStyle=gr;h.fillRect(0,0,512,512);
 const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(hc),transparent:true,depthWrite:false,depthTest:false,opacity:.8}));halo.renderOrder=-1;halo.scale.setScalar(178);sc.add(halo);
 const tc={},S={lo:20,la:22,C:1,D:240,tilt:0,sx:0,sy:0};let top=2,W=1,Hh=1,cur=null,mt=1,pk=null;
 const v=new T.Vector3(),nn=new T.Vector3();
 function sp(lo,la,C,o){const k=1.26+(1-1.26)*C,rc=R/C,a=lo*D2R*C,b=la*D2R*C;return o.set(Math.cos(b)*Math.sin(a)*rc,Math.sin(b)*k*rc,Math.cos(b)*Math.cos(a)*rc)}
 const o0=new T.Vector3();
 function rx(p){const t=S.la*D2R*S.C,c=Math.cos(t),s=Math.sin(t),y=p.y;p.y=y*c-p.z*s;p.z=y*s+p.z*c;return p}
 return{S,U,r,
  async base(){const[a,b,c]=await Promise.all([tex('w',1),tex('w_x',1),tex('cloud',1)]);U.w.value=a;U.wx.value=b;U.cloud.value=c},
  async europe(){const[a,b]=await Promise.all([tex('eu'),tex('eu_x')]);U.eu.value=a;U.eux.value=b;U.eOn.value=1;r.initTexture(a)},
  async patch(k){if(!k||k==='eu'||pk===k)return;pk=k;const[a,b]=await Promise.all([tex(k),tex(k+'_x')]);if(pk!==k){a.dispose();b.dispose();return}
   if(U.pt.value!==px){U.pt.value.dispose();U.ptx.value.dispose()}U.pt.value=a;U.ptx.value=b;U.rP.value.set(...PATCH[k]);U.pOn.value=1},
  async terr(id){cur=id;const t=tc[id]??=await tex('t_'+id,1);if(cur!==id)return;if(U.tB.value===t)return;U.tA.value=U.tB.value;U.tB.value=t;mt=0},
  size(mx){if(mx)top=mx;W=innerWidth;Hh=innerHeight;r.setPixelRatio(Math.min(devicePixelRatio,top));r.setSize(W,Hh,false);cam.aspect=W/Hh},
  project(lo,la){let d=((lo-S.lo+540)%360)-180;const a=d*D2R*S.C,b=la*D2R*S.C;sp(d,la,S.C,v).sub(sp(0,S.la,S.C,o0));rx(v);rx(nn.set(Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)));
   const cx=cam.position.x-v.x,cy=cam.position.y-v.y,cz=cam.position.z-v.z,L=Math.hypot(cx,cy,cz),f=(nn.x*cx+nn.y*cy+nn.z*cz)/L;v.project(cam);return[(v.x+1)/2*W,(1-v.y)/2*Hh,f,L]},
  draw(dt,t){U.C.value=S.C;U.F.value.set(S.lo,S.la);U.tm.value=t;mt=Math.min(1,mt+dt*1.5);U.mixT.value=mt;U.H.value=S.C>.6?2.2:Math.min(4,S.D*.045);
   U.fogA.value=S.D*1.25+16;U.fogB.value=S.D*2.3+44;const q=S.tilt;cam.position.set(0,-S.D*Math.sin(q),S.D*Math.cos(q));cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.near=Math.max(1,S.D*.2);cam.far=S.D+700;
   cam.setViewOffset(W,Hh,-S.sx*W,-S.sy*Hh,W,Hh);cam.updateMatrixWorld();halo.position.set(0,0,-R);const g=Math.max(0,(S.C-.55)/.45);halo.material.opacity=.85*g;halo.visible=g>0;r.render(sc,cam)}}
}
