// Música do menu (som/menu.mp3) e toques de tambor gerados na hora.
export function makeSound(){let c,m,fx,on=false,tm,o={},va=.7,vf=.7;const pref=()=>{try{return localStorage.getItem('som')!=='0'}catch{return true}};
 function init(){if(c)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();m=c.createGain();m.gain.value=0;m.connect(c.destination);fx=c.createGain();fx.gain.value=vf/.7*.6;fx.connect(c.destination);
  const a=o.a=new Audio('som/menu.mp3');a.loop=true;a.preload='auto';c.createMediaElementSource(a).connect(m);
  const n=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;o.n=n}
 function drum(t,v=1,h=92,m_=m){const s=c.createOscillator(),g=c.createGain();s.frequency.setValueAtTime(h,t);s.frequency.exponentialRampToValueAtTime(38,t+.22);g.gain.setValueAtTime(.55*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.6);s.connect(g).connect(m_);s.start(t);s.stop(t+.65);const k=c.createBufferSource(),kg=c.createGain(),f=c.createBiquadFilter();k.buffer=o.n;f.type='lowpass';f.frequency.value=900;kg.gain.setValueAtTime(.16*v,t);kg.gain.exponentialRampToValueAtTime(.001,t+.09);k.connect(f).connect(kg).connect(m_);k.start(t,Math.random());k.stop(t+.1)}
 // a música para de verdade quando fica muda, e volta de onde estava
 const toca=v=>{clearTimeout(tm);if(v){if(!document.hidden)o.a.play().catch(()=>{on=false})}else tm=setTimeout(()=>o.a.pause(),1300)};
 document.addEventListener('visibilitychange',()=>{if(c&&on&&!o.d)document.hidden?o.a.pause():o.a.play().catch(()=>{})});
 const amb=()=>va/.7*.6;
 function set(v){on=v;if(!c)return;c.resume?.();m.gain.cancelScheduledValues(c.currentTime);m.gain.setTargetAtTime(v&&!o.d?amb():0,c.currentTime,.4);toca(v&&!o.d);o.api.onchange?.(v)}
 return o.api={start(){if(on||!pref())return;try{init();set(true)}catch{}},liga(v){try{init();set(v);localStorage.setItem('som',v?'1':'0')}catch{}},toggle(){try{init();set(!on);localStorage.setItem('som',on?'1':'0')}catch{}return on},
  get on(){return on},get pref(){return pref()},hit(){if(on)drum(c.currentTime,1,120,fx)},
  volume(a,f){va=a;vf=f;if(!c)return;fx.gain.setTargetAtTime(f/.7*.6,c.currentTime,.1);if(on&&!o.d)m.gain.setTargetAtTime(amb(),c.currentTime,.1)},tick(big){if(!on)return;const s=c.createOscillator(),g=c.createGain(),t=c.currentTime;s.type='triangle';s.frequency.value=big?1300:2100;g.gain.setValueAtTime(big?.09:.03,t);g.gain.exponentialRampToValueAtTime(.0005,t+.05);s.connect(g).connect(fx);s.start(t);s.stop(t+.06)},
  duck(v){o.d=v;if(!c||!on)return;m.gain.setTargetAtTime(v?0:amb(),c.currentTime,.3);toca(!v)}}}
