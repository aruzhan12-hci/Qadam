/* QADAM City, alive: a bus that drives the road path, stops at the bus stop and opens its doors,
   pedestrians with swinging legs, and a camera that can focus one building.
   One requestAnimationFrame loop, paused when the city is off screen or the tab is hidden.
   With reduced motion (system or parent setting) nothing moves: the bus waits at the stop. */
window.CITYLIFE=(function(){
const C=26,S=15;
let raf=0,io=null,svg=null,last=0,visible=true,bus=null,peds=[],cam=null,onVis=null;
const reduced=()=>document.documentElement.classList.contains('rm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const iso=(x,y)=>[(x-y)*C,(x+y)*S];

function stop(){cancelAnimationFrame(raf);raf=0;if(io){io.disconnect();io=null}if(onVis){document.removeEventListener('visibilitychange',onVis);onVis=null}svg=null;bus=null;peds=[];cam=null}
function mount(el){stop();if(!el||!el.classList.contains('city-live'))return;svg=el;
 const b=svg.querySelector('.city-bus'),path=svg.querySelector('#bus-route');
 if(b&&path){const L=path.getTotalLength();bus={el:b,path,L,stopAt:L*(+b.dataset.stop||.78),d:L*(+b.dataset.stop||.78),v:0,phase:'stop',t:900,wheels:[...b.querySelectorAll('.wheel-rot')],ang:0}}
 peds=[...svg.querySelectorAll('[data-ped]')].map(e=>({el:e,inner:e.querySelector('.ped-in'),x:+e.dataset.x,y:+e.dataset.y,min:+e.dataset.min,max:+e.dataset.max,dir:+e.dataset.dir||1,pause:0,follow:!!e.dataset.follow}));
 if(reduced())return;
 peds.forEach(p=>p.el.classList.add('walking'));
 io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible&&!document.hidden)start();else{cancelAnimationFrame(raf);raf=0}},{threshold:.05});io.observe(svg);
 onVis=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(visible)start()};document.addEventListener('visibilitychange',onVis)}
function start(){if(raf||!svg)return;last=performance.now();raf=requestAnimationFrame(tick)}
function tick(now){const dt=Math.min(.25,(now-last)/1000);last=now;if(!svg||!svg.isConnected){stop();return}
 if(bus)moveBus(dt);peds.forEach((p,i)=>movePed(p,dt,i));raf=requestAnimationFrame(tick)}

/* physically plausible bus: cruise, brake smoothly to the stop, doors, pull away, leave, come back later */
function moveBus(dt){const B=bus,VMAX=46,A=26;
 if(B.phase==='stop'){B.t-=dt*1000;B.v=0;
  if(B.t<2300&&B.t>500)B.el.classList.add('open');else B.el.classList.remove('open');
  if(B.t<=0){B.phase='go'}}
 else if(B.phase==='rest'){B.t-=dt*1000;if(B.t<=0){B.phase='in';B.d=0;B.v=VMAX}}
 else{const before=B.phase==='in';const left=before?B.stopAt-B.d:B.L-B.d;
  if(before){B.v=Math.min(VMAX,Math.max(5,Math.sqrt(2*A*Math.max(0,left))))}else B.v=Math.min(VMAX,B.v+A*dt);
  const ds=B.v*dt;B.d+=ds;B.ang+=ds/6.6*57.3;
  if(before&&B.stopAt-B.d<.6){B.d=B.stopAt;B.phase='stop';B.t=3200}
  if(!before&&B.d>=B.L){B.phase='rest';B.t=2600}}
 const p=B.path.getPointAtLength(Math.min(B.d,B.L));B.el.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
 const fade=Math.min(1,B.d/40,(B.L-B.d)/40);B.el.style.opacity=B.phase==='rest'?0:Math.max(0,fade).toFixed(2);
 B.wheels.forEach(w=>w.setAttribute('transform',`rotate(${(-B.ang%360).toFixed(1)})`))}

function movePed(p,dt,i){if(p.pause>0){p.pause-=dt;if(p.pause<=0)p.el.classList.add('walking');return}
 p.x+=p.dir*.3*dt;if(p.x>p.max||p.x<p.min){p.dir*=-1;p.x=Math.max(p.min,Math.min(p.max,p.x));if(!p.follow){p.pause=1.6+i*.4;p.el.classList.remove('walking')}}
 else if(!p.follow&&Math.random()<dt*.04){p.pause=1.2;p.el.classList.remove('walking')}
 const g=iso(p.x,p.y);p.el.setAttribute('transform',`translate(${g[0].toFixed(1)} ${g[1].toFixed(1)})`);p.inner.setAttribute('transform',p.dir<0?'scale(-1 1)':'')}

/* camera: animate the viewBox to frame one building, and back */
function vbOf(el){return el.getAttribute('viewBox').split(/\s+/).map(Number)}
function animateVB(el,to,ms){const from=vbOf(el);if(reduced()||!ms){el.setAttribute('viewBox',to.join(' '));return}
 const t0=performance.now();cancelAnimationFrame(cam);const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
 const step=now=>{const k=Math.min(1,(now-t0)/ms),e=ease(k);el.setAttribute('viewBox',from.map((v,i)=>(v+(to[i]-v)*e).toFixed(1)).join(' '));if(k<1)cam=requestAnimationFrame(step)};cam=requestAnimationFrame(step)}
function focus(el,loc){const b=el&&el.querySelector(`.bld[data-loc="${loc}"]`);if(!b)return;const bb=b.getBBox(),home=el.dataset.vb.split(' ').map(Number);
 const ar=home[2]/home[3];let w=Math.max(bb.width*3.4,home[2]*.62),h=w/ar;if(h<bb.height*1.7){h=bb.height*1.7;w=h*ar}
 const narrow=el.getBoundingClientRect().width<560;const cx=bb.x+bb.width/2-(narrow?0:w*.24),cy=bb.y+bb.height*.55;el.querySelectorAll('.bld.sel').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');el.classList.add('focused');
 animateVB(el,[cx-w/2,cy-h/2,w,h],620)}
function reset(el){if(!el)return;el.querySelectorAll('.bld.sel').forEach(x=>x.classList.remove('sel'));el.classList.remove('focused');animateVB(el,el.dataset.vb.split(' ').map(Number),560)}
return{mount,stop,focus,reset};
})();
