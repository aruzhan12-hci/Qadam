/* Qanat — QADAM's original mascot: a baby snow leopard with a green scarf.
   One SVG rig with separately articulated groups: tail, body, head (ears, eyes, lids, mouth), left and right arm.
   States: idle, greeting, speaking, pointLeft, pointRight, thinking, encouraging, celebrating, resting, listening (+ happy).
   Older names still work: welcome, think, encourage, calm, celebrate, rest, hint.
   Motion lives in css/motion.css and switches off with calm mode, the parent setting and prefers-reduced-motion. */
window.QANAT=(function(){
const FUR='#F6F5F1',FUR2='#E7E5DE',LINE='#CBCAC2',SPOT='#69726E',SPOT2='#98A09C',INK='#33413C',PINK='#E0AFA6',EYE='#2C4A41',IRIS='#4F7C6E';
const ALIAS={welcome:'greeting',think:'thinking',encourage:'encouraging',calm:'idle',celebrate:'celebrating',rest:'resting',hint:'pointRight'};
const ros=(x,y,r)=>`<path d="M${x-r} ${y} a${r} ${r} 0 1 1 ${r*1.6} ${r*.9}" fill="none" stroke="${SPOT}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x+r*.1}" cy="${y+r*.05}" r="${r*.3}" fill="${SPOT2}"/>`;
const dot=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${SPOT}"/>`;
/* arm: shoulder -> paw through a control point */
const ARM={
 R:{down:[162,178,154,200],wave:[172,138,182,96],point:[182,146,206,122],chin:[154,176,124,136],up:[170,128,180,90],fist:[170,140,176,104],rest:[150,192,128,196]},
 L:{down:[58,178,66,200],point:[38,146,14,122],up:[50,128,40,90],ear:[44,130,46,86],rest:[70,192,92,196]}};
function arm(side,pose){const [sx,sy]=side==='R'?[146,152]:[74,152];const [cx,cy,px,py]=ARM[side][pose];
 const d=`M${sx} ${sy} Q${cx} ${cy} ${px} ${py}`,up=py<150;
 const toes=up?`<path d="M${px-5} ${py-5}v-3M${px} ${py-7}v-3M${px+5} ${py-5}v-3" stroke="${SPOT2}" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="${px}" cy="${py+1}" rx="4.5" ry="3.4" fill="${PINK}" opacity=".75"/>`:`<path d="M${px-5} ${py+3}v3M${px} ${py+4}v3M${px+5} ${py+3}v3" stroke="${LINE}" stroke-width="1.6" stroke-linecap="round"/>`;
 return `<g class="q-arm${side}"><path d="${d}" stroke="${LINE}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${FUR}" stroke-width="19" stroke-linecap="round" fill="none"/><circle cx="${px}" cy="${py}" r="11.5" fill="${FUR}" stroke="${LINE}" stroke-width="1.5"/>${toes}</g>`}
function eyes(st,look){
 if(st==='celebrating'||st==='happy')return `<path d="M78 93 q10 -12 20 0M122 93 q10 -12 20 0" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" fill="none"/>`;
 if(st==='resting')return `<path d="M78 91 q10 8 20 0M122 91 q10 8 20 0" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" fill="none"/>`;
 const [dx,dy]=look;const e=cx=>`<ellipse cx="${cx}" cy="90" rx="11.5" ry="13" fill="#fff" stroke="${LINE}" stroke-width="1"/>`;
 const p=cx=>`<ellipse cx="${cx}" cy="91" rx="8.6" ry="10" fill="${EYE}"/><ellipse cx="${cx}" cy="92" rx="6" ry="7.4" fill="${IRIS}"/><ellipse cx="${cx}" cy="92" rx="3.8" ry="5" fill="#15201C"/><circle cx="${cx+3}" cy="86" r="3.2" fill="#fff"/><circle cx="${cx-3}" cy="96" r="1.4" fill="#fff" opacity=".85"/>`;
 return `${e(88)}${e(132)}<g class="q-pupils" transform="translate(${dx} ${dy})">${p(88)}${p(132)}</g>
 <g class="q-lids"><ellipse cx="88" cy="90" rx="12.5" ry="14" fill="${FUR}"/><ellipse cx="132" cy="90" rx="12.5" ry="14" fill="${FUR}"/><path d="M77 97 q11 5 22 0M121 97 q11 5 22 0" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>`}
function brows(st){
 if(st==='thinking')return `<path d="M78 72 q9 -6 18 -2M123 70 q9 -3 17 3" stroke="${SPOT}" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;
 if(st==='encouraging'||st==='greeting'||st==='listening')return `<path d="M79 73 q9 -5 17 -2M124 71 q9 -3 17 2" stroke="${SPOT}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
 return ''}
function mouth(st){
 const open=`<g class="q-mouth-open"><path d="M100 115 Q110 132 120 115 Z" fill="#87484A"/><path d="M104 122 Q110 128 116 122" fill="#E39A93"/></g>`;
 if(st==='greeting'||st==='celebrating'||st==='happy'||st==='encouraging')return `<g class="q-mouth-idle"><path d="M99 114 Q110 131 121 114 Z" fill="#87484A"/><path d="M104 121 Q110 127 116 121" fill="#E39A93"/></g>${open}`;
 if(st==='thinking')return `<path class="q-mouth-idle" d="M104 118 q6 -2.5 12 1" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/>${open}`;
 if(st==='resting')return `<ellipse class="q-mouth-idle" cx="110" cy="118" rx="3" ry="2.4" fill="#87484A"/>`;
 return `<path class="q-mouth-idle" d="M100 114 Q105 121 110 115 Q115 121 120 114" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/>${open}`}
function svg(state,o){o=o||{};const orig=state||'idle';const st=ALIAS[orig]||orig;
 const armR={greeting:'wave',pointRight:'point',thinking:'chin',encouraging:'fist',celebrating:'up',resting:'rest'}[st]||'down';
 const armL={pointLeft:'point',celebrating:'up',listening:'ear',resting:'rest'}[st]||'down';
 const look={pointRight:[4,-1],pointLeft:[-4,-1],thinking:[3,-4],listening:[-3,-1],speaking:[0,1]}[st]||[0,0];
 const tilt={thinking:-6,resting:8,listening:-9,pointRight:4,pointLeft:-4,happy:3,greeting:-3}[st]||0;
 const extra=
  st==='thinking'?`<g class="q-float"><circle cx="174" cy="46" r="5" fill="#DCECF8"/><circle cx="188" cy="30" r="7" fill="#DCECF8"/><circle cx="204" cy="12" r="9" fill="#DCECF8"/></g>`:
  st==='resting'?`<g class="q-float" fill="#7FA9C8" font-family="Nunito Sans,sans-serif" font-weight="900"><text x="168" y="46" font-size="20">z</text><text x="186" y="28" font-size="15">z</text></g>`:
  st==='celebrating'?`<g class="q-spark"><path d="M26 44 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#F8D886"/><path d="M196 34 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#F8D886"/><circle cx="204" cy="76" r="5" fill="#F6C5A6"/><circle cx="16" cy="96" r="4" fill="#DDF1E8"/><circle cx="168" cy="16" r="4" fill="#DCECF8"/></g>`:
  st==='listening'?`<g class="q-float" opacity=".8"><path d="M24 64 q-8 10 0 20M14 58 q-12 16 0 32" stroke="#9CCBB7" stroke-width="3" fill="none" stroke-linecap="round"/></g>`:'';
 const bulb=orig==='hint'?`<g class="q-float"><circle cx="196" cy="62" r="20" fill="#F8D886" opacity=".35"/><path d="M196 46 a13 13 0 0 1 7.5 23.5 v5.5 h-15 v-5.5 a13 13 0 0 1 7.5 -23.5z" fill="#F8D886" stroke="#D9A93C" stroke-width="2"/><rect x="189.5" y="76" width="13" height="5.5" rx="2" fill="#C9C3B5"/></g>`:'';
 const lab=o.label?`role="img" aria-label="${o.label}"`:'aria-hidden="true"';
 const tail='M150 212 C194 222 216 188 206 152 C201 134 186 128 177 140';
 return `<svg class="qanat q-${st}${o.still?' still':''}" viewBox="0 0 220 240" ${lab} focusable="false">
<ellipse cx="112" cy="231" rx="76" ry="8" fill="#203B31" opacity=".08"/>
<g class="q-tail"><path d="${tail}" stroke="${LINE}" stroke-width="25" stroke-linecap="round" fill="none"/><path d="${tail}" stroke="${FUR}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="${tail}" stroke="${SPOT}" stroke-width="22" stroke-dasharray="5 18" stroke-dashoffset="-14" fill="none" opacity=".72"/><circle cx="177" cy="140" r="10.5" fill="${SPOT}" opacity=".9"/></g>
<g class="q-body"><path d="M60 226 C50 178 68 134 110 132 C152 134 170 178 160 226 Z" fill="${FUR}" stroke="${LINE}" stroke-width="1.5"/>
<ellipse cx="110" cy="192" rx="31" ry="35" fill="#fff" opacity=".9"/>
${ros(75,178,7)}${ros(142,172,7)}${ros(69,204,6)}${ros(152,200,6)}${dot(86,156,2.4)}${dot(136,154,2.4)}
<ellipse cx="73" cy="216" rx="22" ry="15" fill="${FUR2}"/><ellipse cx="147" cy="216" rx="22" ry="15" fill="${FUR2}"/>
<ellipse cx="94" cy="224" rx="15" ry="9.5" fill="#FBFBF9" stroke="${LINE}" stroke-width="1.4"/><ellipse cx="126" cy="224" rx="15" ry="9.5" fill="#FBFBF9" stroke="${LINE}" stroke-width="1.4"/>
<path d="M90 220v6M96 220v6M122 220v6M128 220v6" stroke="${LINE}" stroke-width="1.4" stroke-linecap="round"/></g>
${arm('L',armL)}
<g class="q-scarf"><path d="M68 132 Q110 152 152 132 L154 146 Q110 169 66 146 Z" fill="#236B58"/><path d="M69 139 Q110 159 153 139" stroke="#3E9A80" stroke-width="3" fill="none"/>
<path d="M124 148 L137 186 L121 189 L113 152 Z" fill="#2B8069"/><path d="M122 188 v6M127 187 v6M132 186 v6" stroke="#236B58" stroke-width="2.6" stroke-linecap="round"/></g>
<g class="q-headwrap"><g class="q-head" style="--tilt:${tilt}deg">
<g class="q-earL"><path d="M50 76 C40 50 54 36 70 40 C82 44 84 58 78 68 Z" fill="${FUR}" stroke="${LINE}" stroke-width="1.5"/><path d="M56 68 C51 54 58 47 66 49 C73 51 74 58 72 64 Z" fill="${PINK}" opacity=".6"/><path d="M48 62 C47 49 56 40 67 40" stroke="${SPOT}" stroke-width="4" stroke-linecap="round" fill="none"/></g>
<g class="q-earR"><path d="M170 76 C180 50 166 36 150 40 C138 44 136 58 142 68 Z" fill="${FUR}" stroke="${LINE}" stroke-width="1.5"/><path d="M164 68 C169 54 162 47 154 49 C147 51 146 58 148 64 Z" fill="${PINK}" opacity=".6"/><path d="M172 62 C173 49 164 40 153 40" stroke="${SPOT}" stroke-width="4" stroke-linecap="round" fill="none"/></g>
<path d="M54 100 C50 64 76 48 110 48 C144 48 170 64 166 100 C170 108 162 118 156 120 C146 136 128 142 110 142 C92 142 74 136 64 120 C58 118 50 108 54 100 Z" fill="#F9F8F4" stroke="${LINE}" stroke-width="1.5"/>
${dot(102,60,3)}${dot(112,56,2.6)}${dot(121,61,3)}${dot(97,68,2.2)}${dot(125,69,2.2)}${dot(110,65,2)}${ros(67,88,5)}${ros(153,88,5)}${dot(61,106,2.4)}${dot(159,106,2.4)}
<ellipse cx="110" cy="115" rx="24" ry="16.5" fill="#fff"/>
${eyes(st,look)}${brows(st)}
<ellipse cx="73" cy="111" rx="8.5" ry="5.2" fill="#F6C5A6" opacity=".6"/><ellipse cx="147" cy="111" rx="8.5" ry="5.2" fill="#F6C5A6" opacity=".6"/>
<path d="M103 105 Q110 101 117 105 Q113 112 110 112 Q107 112 103 105 Z" fill="#B57775"/>
${mouth(st)}
<g fill="${SPOT2}"><circle cx="96" cy="114" r="1.2"/><circle cx="92" cy="118" r="1.2"/><circle cx="124" cy="114" r="1.2"/><circle cx="128" cy="118" r="1.2"/></g>
<path d="M88 116 l-20 -3M88 120 l-19 2M132 116 l20 -3M132 120 l19 2" stroke="${LINE}" stroke-width="1.2" stroke-linecap="round"/>
</g></g>
${arm('R',armR)}
${bulb}${extra}
</svg>`}
const STATES=['idle','greeting','speaking','pointLeft','pointRight','thinking','encouraging','celebrating','resting','listening','happy'];
return{svg,STATES};
})();
