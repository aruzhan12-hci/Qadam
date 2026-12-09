/* QADAM landing motion: the scroll story «Путь маленьких шагов», the hero mascot's occasional wave
   and gentle section reveals. Nothing hijacks scrolling: progress simply follows the page position.
   Everything is torn down on the next render; with reduced motion the static layout is shown. */
window.MOTION=(function(){
let off=[];
const reduced=()=>document.documentElement.classList.contains('rm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const listen=(t,ev,fn,o)=>{t.addEventListener(ev,fn,o);off.push(()=>t.removeEventListener(ev,fn,o))};
const PAW='<svg viewBox="-12 -14 24 26"><ellipse cx="0" cy="4" rx="6.2" ry="5.2"/><ellipse cx="-6.6" cy="-4" rx="2.6" ry="3.2"/><ellipse cx="-2.3" cy="-8" rx="2.6" ry="3.2"/><ellipse cx="2.3" cy="-8" rx="2.6" ry="3.2"/><ellipse cx="6.6" cy="-4" rx="2.6" ry="3.2"/></svg>';
function unmount(){off.forEach(f=>f());off=[]}
function mount(root){unmount();if(!root)return;journey(root);heroMascot(root);reveal(root)}

function journey(root){const jr=root.querySelector('#jr');if(!jr)return;
 const line=jr.querySelector('.jr-line'),base=line.querySelector('.jr-base'),draw=line.querySelector('.jr-draw'),pawBox=jr.querySelector('.jr-paws'),q=jr.querySelector('.jr-q'),steps=[...jr.querySelectorAll('.jr-step')];
 const STATES=['greeting','pointRight','encouraging','celebrating'];let len=0,marks=[],paws=[],cur=-1,raf=0;const still=reduced();
 if(still)jr.classList.add('static');
 function layout(){const r=jr.getBoundingClientRect(),W=jr.clientWidth,H=jr.clientHeight;if(!W)return;line.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const dots=steps.map(s=>{const d=s.querySelector('.jr-dot').getBoundingClientRect();return [d.left-r.left+d.width/2,d.top-r.top+d.height/2]});
  const narrow=W<720,sw=narrow?18:W*.16;let d=`M${dots[0][0]} ${Math.max(0,dots[0][1]-70)} L${dots[0][0]} ${dots[0][1]}`;
  for(let i=1;i<dots.length;i++){const [x0,y0]=dots[i-1],[x1,y1]=dots[i],k=(i%2?1:-1)*sw,m=(y1-y0)/2;d+=` C${x0+k} ${y0+m*.9} ${x1+k} ${y1-m*.9} ${x1} ${y1}`}
  base.setAttribute('d',d);draw.setAttribute('d',d);len=draw.getTotalLength();draw.style.strokeDasharray=len;
  marks=dots.map(([x,y])=>{let best=0,bd=1e9;for(let t=0;t<=len;t+=6){const p=draw.getPointAtLength(t),dd=(p.x-x)**2+(p.y-y)**2;if(dd<bd){bd=dd;best=t}}return best});
  pawBox.innerHTML='';paws=[];let side=1;for(let t=36;t<len-20;t+=54){const p=draw.getPointAtLength(t),p2=draw.getPointAtLength(Math.min(len,t+2)),a=Math.atan2(p2.y-p.y,p2.x-p.x);
   const nx=-Math.sin(a)*9*side,ny=Math.cos(a)*9*side;side*=-1;const s=document.createElement('span');s.className='paw';s.innerHTML=PAW;
   s.style.transform=`translate(${(p.x+nx-9).toFixed(1)}px,${(p.y+ny-9).toFixed(1)}px) rotate(${(a*57.3+90).toFixed(0)}deg)`;pawBox.appendChild(s);paws.push({el:s,t})}
  update()}
 function update(){raf=0;if(!len)return;const r=jr.getBoundingClientRect(),vh=innerHeight;
  const p=still?1:Math.max(0,Math.min(1,(vh*.62-r.top)/(r.height-vh*.25)));const at=p*len;
  draw.style.strokeDashoffset=(len-at).toFixed(1);paws.forEach(x=>x.el.classList.toggle('on',x.t<=at));
  let act=0;marks.forEach((m,i)=>{if(at>=m-40)act=i});steps.forEach((s,i)=>{s.classList.toggle('seen',at>=marks[i]-160||still);s.classList.toggle('active',i===act)});
  const pt=draw.getPointAtLength(still?marks[marks.length-1]:Math.max(0,at));q.style.transform=`translate(${(pt.x-44).toFixed(1)}px,${(pt.y-100).toFixed(1)}px)`;
  if(act!==cur){cur=act;q.innerHTML=window.QANAT.svg(STATES[act]||'idle',{still})}}
 const ask=()=>{if(!raf)raf=requestAnimationFrame(update)};
 layout();listen(window,'scroll',ask,{passive:true});listen(window,'resize',()=>layout());
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>jr.isConnected&&layout());
 off.push(()=>cancelAnimationFrame(raf))}

function heroMascot(root){const m=root.querySelector('.hero-mascot .hm-svg');if(!m)return;if(reduced()){m.innerHTML=window.QANAT.svg('idle',{still:true});return}
 let vis=true;const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting},{threshold:.1});io.observe(m);off.push(()=>io.disconnect());
 const t1=setTimeout(()=>{m.innerHTML=window.QANAT.svg('idle')},4200);
 const iv=setInterval(()=>{if(!vis||document.hidden)return;m.innerHTML=window.QANAT.svg('greeting');setTimeout(()=>{if(m.isConnected)m.innerHTML=window.QANAT.svg('idle')},4200)},15000);
 off.push(()=>{clearTimeout(t1);clearInterval(iv)})}

function reveal(root){const els=[...root.querySelectorAll('.sec .sec-head,.ex-sim,.ex-story,.reco-mock,.meet-stage')];if(!els.length)return;
 if(reduced()||!('IntersectionObserver' in window))return;els.forEach(e=>e.classList.add('rv'));
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e));off.push(()=>io.disconnect())}
return{mount,unmount};
})();
