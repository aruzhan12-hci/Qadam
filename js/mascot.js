/* Qanat — QADAM's original mascot: a baby snow leopard with a green scarf.
   States: welcome, happy, think, encourage, calm, celebrate, rest, hint.
   Separate groups (tail, body, head, eyes, mouth, arms) are animated in CSS (.qanat rules in app.css). */
window.QANAT=(function(){
const FUR='#F5F4F0',FUR2='#E6E5DF',LINE='#CFCFC8',SPOT='#6F7773',SPOT2='#9AA19D',INK='#3B4743',PINK='#D9A9A0';
const ros=(x,y,r)=>`<path d="M${x-r} ${y} a${r} ${r} 0 1 1 ${r*1.6} ${r*.9}" fill="none" stroke="${SPOT}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${x+r*.1}" cy="${y+r*.05}" r="${r*.32}" fill="${SPOT2}"/>`;
const dot=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${SPOT}"/>`;
const arm=(x1,y1,x2,y2,cls)=>`<g class="${cls||''}"><path d="M${x1} ${y1} Q${(x1+x2)/2+(x2>x1?6:-6)} ${(y1+y2)/2+8} ${x2} ${y2}" stroke="${LINE}" stroke-width="21" stroke-linecap="round" fill="none"/><path d="M${x1} ${y1} Q${(x1+x2)/2+(x2>x1?6:-6)} ${(y1+y2)/2+8} ${x2} ${y2}" stroke="${FUR}" stroke-width="18" stroke-linecap="round" fill="none"/><circle cx="${x2}" cy="${y2}" r="11" fill="${FUR}" stroke="${LINE}" stroke-width="1.5"/><path d="M${x2-4} ${y2-6}v4M${x2+1} ${y2-7}v4M${x2+6} ${y2-5}v3" stroke="${SPOT2}" stroke-width="1.6" stroke-linecap="round"/></g>`;
function eyes(st){
 if(st==='happy'||st==='celebrate')return `<path d="M79 92 q9 -11 18 0M123 92 q9 -11 18 0" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
 if(st==='calm'||st==='rest')return `<path d="M79 90 q9 8 18 0M123 90 q9 8 18 0" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
 const dx=st==='think'?3:0,dy=st==='think'?-3:0;
 return `<g class="q-eyes"><ellipse cx="88" cy="90" rx="10" ry="12" fill="#2E4A42"/><ellipse cx="132" cy="90" rx="10" ry="12" fill="#2E4A42"/><ellipse cx="${88+dx}" cy="${91+dy}" rx="6.5" ry="8" fill="#476F63"/><ellipse cx="${132+dx}" cy="${91+dy}" rx="6.5" ry="8" fill="#476F63"/><ellipse cx="${88+dx}" cy="${91+dy}" rx="4" ry="5.2" fill="#18221F"/><ellipse cx="${132+dx}" cy="${91+dy}" rx="4" ry="5.2" fill="#18221F"/><circle cx="${91+dx}" cy="${85+dy}" r="3.4" fill="#fff"/><circle cx="${135+dx}" cy="${85+dy}" r="3.4" fill="#fff"/><circle cx="${85+dx}" cy="${95+dy}" r="1.5" fill="#fff" opacity=".8"/><circle cx="${129+dx}" cy="${95+dy}" r="1.5" fill="#fff" opacity=".8"/></g>`}
function mouth(st){
 if(st==='happy'||st==='celebrate'||st==='welcome')return `<g class="q-mouth"><path d="M99 115 Q110 131 121 115 Z" fill="#8E4F4C"/><path d="M104 121 Q110 127 116 121" fill="#E79A92"/></g>`;
 if(st==='think')return `<path class="q-mouth" d="M104 118 q6 -2 12 1" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
 if(st==='rest')return `<ellipse class="q-mouth" cx="110" cy="118" rx="3" ry="2.4" fill="#8E4F4C"/>`;
 return `<path class="q-mouth" d="M100 114 Q105 121 110 115 Q115 121 120 114" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`}
function svg(st,o){st=st||'welcome';o=o||{};
 const armsUp=st==='celebrate',wave=st==='welcome',chin=st==='think',mid=st==='encourage'||st==='hint';
 const tilt={think:-6,rest:7,calm:0,hint:-3}[st]||0;
 const extra=
  st==='think'?`<g class="q-float"><circle cx="176" cy="44" r="5" fill="#DDEEFF"/><circle cx="190" cy="28" r="7" fill="#DDEEFF"/><circle cx="205" cy="10" r="9" fill="#DDEEFF"/></g>`:
  st==='rest'?`<g class="q-float" fill="#7FA9C8" font-family="Nunito Sans,sans-serif" font-weight="900"><text x="168" y="46" font-size="20">z</text><text x="186" y="28" font-size="15">z</text></g>`:
  st==='celebrate'?`<g class="q-spark"><path d="M30 40 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#F9D98A"/><path d="M190 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#F9D98A"/><circle cx="200" cy="80" r="5" fill="#FADAC8"/><circle cx="20" cy="90" r="4" fill="#DDF2E8"/><circle cx="170" cy="14" r="4" fill="#DDEEFF"/></g>`:
  st==='calm'?`<g class="q-float" opacity=".7"><path d="M24 120 q10 -8 20 0 t20 0" stroke="#9CCBB7" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M160 64 q10 -8 20 0 t20 0" stroke="#9CCBB7" stroke-width="3" fill="none" stroke-linecap="round"/></g>`:'';
 const bulb=st==='hint'?`<g class="q-bulb"><circle cx="176" cy="84" r="22" fill="#F9D98A" opacity=".35"/><path d="M176 66 a14 14 0 0 1 8 25 v6 h-16 v-6 a14 14 0 0 1 8 -25z" fill="#F9D98A" stroke="#D9A93C" stroke-width="2"/><rect x="169" y="98" width="14" height="6" rx="2" fill="#C9C3B5"/><path d="M172 84 q4 4 8 0" stroke="#D9A93C" stroke-width="2" fill="none"/></g>`:'';
 const lab=o.label?`role="img" aria-label="${o.label}"`:'aria-hidden="true"';
 return `<svg class="qanat q-${st}${o.still?' still':''}" viewBox="0 0 220 240" ${lab} focusable="false">
<ellipse cx="112" cy="230" rx="74" ry="8" fill="#243A32" opacity=".08"/>
<g class="q-tail"><path d="M146 210 C190 218 212 186 204 152 C200 136 186 130 178 140" stroke="${LINE}" stroke-width="25" stroke-linecap="round" fill="none"/><path d="M146 210 C190 218 212 186 204 152 C200 136 186 130 178 140" stroke="${FUR}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M146 210 C190 218 212 186 204 152 C200 136 186 130 178 140" stroke="${SPOT}" stroke-width="22" stroke-dasharray="5 19" stroke-dashoffset="-14" fill="none" opacity=".75"/><circle cx="178" cy="140" r="10.5" fill="${SPOT}" opacity=".85"/></g>
<g class="q-body"><path d="M62 224 C52 176 70 132 110 130 C150 132 168 176 158 224 Z" fill="${FUR}" stroke="${LINE}" stroke-width="1.5"/>
<ellipse cx="110" cy="190" rx="30" ry="34" fill="#fff" opacity=".85"/>
${ros(76,176,7)}${ros(140,170,7)}${ros(70,202,6)}${ros(150,198,6)}${dot(86,154,2.4)}${dot(136,152,2.4)}
<ellipse cx="74" cy="214" rx="22" ry="15" fill="${FUR2}"/><ellipse cx="146" cy="214" rx="22" ry="15" fill="${FUR2}"/>
<ellipse cx="94" cy="222" rx="15" ry="9.5" fill="#FBFBF9" stroke="${LINE}" stroke-width="1.4"/><ellipse cx="126" cy="222" rx="15" ry="9.5" fill="#FBFBF9" stroke="${LINE}" stroke-width="1.4"/>
<path d="M90 218v6M96 218v6M122 218v6M128 218v6" stroke="${LINE}" stroke-width="1.4" stroke-linecap="round"/></g>
${armsUp?arm(76,150,44,100,'q-armL'):''}
<g class="q-head" style="--tilt:${tilt}deg">
<circle cx="66" cy="60" r="19" fill="${FUR}" stroke="${LINE}" stroke-width="1.5"/><circle cx="66" cy="62" r="10" fill="${PINK}" opacity=".55"/><path d="M50 52 a19 19 0 0 1 14 -11" stroke="${SPOT}" stroke-width="4" stroke-linecap="round" fill="none"/>
<circle cx="154" cy="60" r="19" fill="${FUR}" stroke="${LINE}" stroke-width="1.5"/><circle cx="154" cy="62" r="10" fill="${PINK}" opacity=".55"/><path d="M170 52 a19 19 0 0 0 -14 -11" stroke="${SPOT}" stroke-width="4" stroke-linecap="round" fill="none"/>
<path d="M54 98 C50 64 76 46 110 46 C144 46 170 64 166 98 C170 106 162 116 156 118 C146 134 128 140 110 140 C92 140 74 134 64 118 C58 116 50 106 54 98 Z" fill="#F8F7F3" stroke="${LINE}" stroke-width="1.5"/>
${dot(102,58,3)}${dot(112,54,2.6)}${dot(121,59,3)}${dot(97,66,2.2)}${dot(125,67,2.2)}${dot(110,63,2)}${ros(68,86,5)}${ros(152,86,5)}${dot(62,104,2.4)}${dot(158,104,2.4)}
<ellipse cx="110" cy="114" rx="23" ry="16" fill="#fff"/>
${eyes(st)}
<ellipse cx="77" cy="108" rx="8" ry="5" fill="#F6C9B8" opacity=".6"/><ellipse cx="143" cy="108" rx="8" ry="5" fill="#F6C9B8" opacity=".6"/>
<path d="M103 104 Q110 100 117 104 Q113 111 110 111 Q107 111 103 104 Z" fill="#B97C79"/>
${mouth(st)}
<g fill="${SPOT2}"><circle cx="96" cy="113" r="1.2"/><circle cx="92" cy="117" r="1.2"/><circle cx="124" cy="113" r="1.2"/><circle cx="128" cy="117" r="1.2"/></g>
${st==='think'?`<path d="M80 74 q8 -5 16 -1M124 73 q8 -4 16 1" stroke="${SPOT}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`:''}
</g>
<g class="q-scarf"><path d="M70 130 Q110 150 150 130 L152 143 Q110 166 68 143 Z" fill="#287A65"/><path d="M71 137 Q110 156 151 137" stroke="#3E9A80" stroke-width="3" fill="none"/>
<path d="M124 146 L136 182 L121 185 L113 150 Z" fill="#2F8A70"/><path d="M122 184 v6M127 183 v6M132 182 v6" stroke="#287A65" stroke-width="2.6" stroke-linecap="round"/></g>
${wave?arm(146,154,178,104,'q-wave'):''}${armsUp?arm(144,150,176,100,'q-armR'):''}${chin?arm(146,156,124,134,'q-chin'):''}${mid?arm(146,156,170,106,'q-mid'):''}
${bulb}${extra}
</svg>`}
return{svg};
})();
