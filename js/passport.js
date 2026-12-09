/* QADAM Passport: one sticker per place. A sticker is earned by a finished
   session where at least one step was done (not all skipped). Derived from the
   saved sessions, so it persists with the profile in localStorage. No scores, no ranking. */
(function(){
function earned(sessions){const out={};(sessions||[]).forEach(s=>{
  if(!s.completed||!(s.stages||[]).some(x=>x.done&&!x.skipped))return;
  if(!out[s.loc]||s.at<out[s.loc])out[s.loc]=s.at});return out}
function scallop(r,n){let d='';for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+.5)/n*Math.PI*2;const p=(rr,t)=>`${(rr*Math.cos(t)).toFixed(1)} ${(rr*Math.sin(t)).toFixed(1)}`;d+=(i?'L':'M')+p(r,a)+'Q'+p(r*1.09,b)+' '+p(r,(i+1)/n*Math.PI*2)}return d+'Z'}
function sticker(loc,o){o=o||{};const L=window.DATA.LOCS[loc];const tint=L?L.tint:'#DDF1E8';
  return `<span class="pp-stk${o.cls?' '+o.cls:''}" style="--tint:${tint}"><svg class="pp-edge" viewBox="-60 -60 120 120" aria-hidden="true"><path d="${scallop(54,18)}" fill="#fff"/><circle r="47" fill="${tint}"/><circle r="47" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 5" opacity=".9"/></svg><span class="pp-art">${window.ART.building(loc)}</span></span>`}
function page(map,o){o=o||{};const T=o.T||((a)=>a),tr=o.tr||(x=>x[0]);const locs=Object.keys(window.DATA.LOCS);
  return `<div class="pp-page" role="list">${locs.map(l=>{const has=!!map[l]||o.fresh===l;const nm=tr(window.DATA.LOCS[l].name);
   return `<div class="pp-slot${has?' has':''}" role="listitem" aria-label="${nm}: ${has?T('наклейка есть','жапсырма бар'):T('пока пусто','әзірге бос')}">${has?sticker(l,{cls:o.fresh===l?'fresh':''}):`<span class="pp-empty" aria-hidden="true"></span>`}<span class="pp-name">${nm}</span></div>`}).join('')}</div>`}
window.PASSPORT={earned,sticker,page};
})();
