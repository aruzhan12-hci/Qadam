/* QADAM illustrations: original SVG art drawn in code (isometric clay town + front-view scenes) */
(function(){
const A={};
/* ---------- colour helpers ---------- */
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const x=hx(a),y=hx(b);return toHex(x.map((v,i)=>v+(y[i]-v)*t))};
const lt=(c,t)=>mix(c,'#ffffff',t), dk=(c,t)=>mix(c,'#20332d',t);
A.mix=mix;A.lt=lt;A.dk=dk;
const PAL={bg:'#FAFAF7',g:'#246B57',gd:'#194D40',sage:'#DDEDE3',peach:'#FFE3CF',lav:'#E9E5FA',sky:'#DCECFB',ink:'#20332D',
  wall:'#FBF8F2',grass:'#CFE5D4',grass2:'#BBD9C4',road:'#E8E2D6',walk:'#F4EFE6',wood:'#C99A72',terra:'#E8A786',sun:'#F6C77D',glass:'#CFE3F5'};
A.PAL=PAL;

/* ---------- isometric engine ---------- */
const C=26,S=15;let B=null;
function P(x,y,z){const p=[(x-y)*C,(x+y)*S-(z||0)*1.28];if(B){B[0]=Math.min(B[0],p[0]);B[1]=Math.min(B[1],p[1]);B[2]=Math.max(B[2],p[0]);B[3]=Math.max(B[3],p[1])}return p}
const pts=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
const poly=(a,f,ex)=>`<polygon points="${pts(a)}" fill="${f}" ${ex||''}/>`;
function box(x,y,w,d,h,c,o){o=o||{};const z=o.z||0,x1=x+w,y1=y+d;
  return poly([P(x,y1,z),P(x1,y1,z),P(x1,y1,z+h),P(x,y1,z+h)],o.l||c)+
   poly([P(x1,y,z),P(x1,y1,z),P(x1,y1,z+h),P(x1,y,z+h)],o.r||dk(c,.12))+
   poly([P(x,y,z+h),P(x1,y,z+h),P(x1,y1,z+h),P(x,y1,z+h)],o.t||lt(c,.35))}
function shadow(x,y,w,d,o){const s=o||.7;return poly([P(x+.15,y+d,0),P(x+w+s*1.3,y+d+s*.4,0),P(x+w+s*1.3,y+s*.4,0),P(x+w,y,0)],'#20332d','opacity=".07" filter="url(#qs)"')}
function faceL(x0,x1,y,z0,z1,f,ex){return poly([P(x0,y,z0),P(x1,y,z0),P(x1,y,z1),P(x0,y,z1)],f,ex)}
function faceR(x,y0,y1,z0,z1,f,ex){return poly([P(x,y0,z0),P(x,y1,z0),P(x,y1,z1),P(x,y0,z1)],f,ex)}
function winL(x0,x1,y,z0,z1,fr){return faceL(x0-.06,x1+.06,y,z0-3,z1+3,fr||'#ffffff')+faceL(x0,x1,y,z0,z1,PAL.glass)+faceL(x0+(x1-x0)*.15,x0+(x1-x0)*.35,y,z0+2,z1-2,'#ffffff','opacity=".55"')}
function winR(x,y0,y1,z0,z1,fr){return faceR(x,y0-.06,y1+.06,z0-3,z1+3,fr||'#ffffff')+faceR(x,y0,y1,z0,z1,dk(PAL.glass,.08))+faceR(x,y0+(y1-y0)*.15,y0+(y1-y0)*.32,z0+2,z1-2,'#ffffff','opacity=".4"')}
function gable(x,y,w,d,h,rh,c){const x1=x+w,y1=y+d,ym=y+d/2;
  return poly([P(x-.15,y-.1,h),P(x1+.15,y-.1,h),P(x1+.15,ym,h+rh),P(x-.15,ym,h+rh)],dk(c,.05))+
   poly([P(x-.15,ym,h+rh),P(x1+.15,ym,h+rh),P(x1+.15,y1+.12,h-2),P(x-.15,y1+.12,h-2)],c)+
   poly([P(x1,y,h),P(x1,y1,h),P(x1,ym,h+rh)],lt(c,.0))+poly([P(x1+.15,y-.1,h),P(x1+.15,y1+.12,h-2),P(x1+.15,y1+.12,h),P(x1+.15,y-.1,h+2)],dk(c,.2))+
   poly([P(x-.15,ym,h+rh),P(x1+.15,ym,h+rh),P(x1+.15,ym+.12,h+rh-2),P(x-.15,ym+.12,h+rh-2)],lt(c,.3))}
function sphere(cx,cy,r,c){return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${dk(c,.1)}"/><circle cx="${cx-r*.12}" cy="${cy-r*.16}" r="${r*.84}" fill="${c}"/><ellipse cx="${cx-r*.35}" cy="${cy-r*.42}" rx="${r*.28}" ry="${r*.18}" fill="#fff" opacity=".35"/>`}
function tree(x,y,s,c){s=s||1;c=c||'#7FB894';const g=P(x,y,0);return `<ellipse cx="${g[0]+4}" cy="${g[1]+1}" rx="${13*s}" ry="${6*s}" fill="#20332d" opacity=".09"/><rect x="${g[0]-2.5*s}" y="${g[1]-18*s}" width="${5*s}" height="${18*s}" rx="2" fill="${PAL.wood}"/><g class="sway" style="transform-origin:${g[0].toFixed(1)}px ${(g[1]-16*s).toFixed(1)}px">`+sphere(g[0]-5*s,g[1]-24*s,11*s,dk(c,.05))+sphere(g[0]+6*s,g[1]-26*s,10*s,c)+sphere(g[0],g[1]-36*s,12*s,lt(c,.08))+'</g>'}
function pine(x,y,s){s=s||1;const g=P(x,y,0);return `<ellipse cx="${g[0]+3}" cy="${g[1]+1}" rx="${10*s}" ry="${5*s}" fill="#20332d" opacity=".09"/><rect x="${g[0]-2*s}" y="${g[1]-10*s}" width="${4*s}" height="${10*s}" fill="${PAL.wood}"/><g class="sway slow" style="transform-origin:${g[0].toFixed(1)}px ${(g[1]-8*s).toFixed(1)}px"><path d="M${g[0]} ${g[1]-46*s} L${g[0]+13*s} ${g[1]-8*s} Q${g[0]} ${g[1]-3*s} ${g[0]-13*s} ${g[1]-8*s}Z" fill="#5E9C78"/><path d="M${g[0]} ${g[1]-46*s} L${g[0]-13*s} ${g[1]-8*s} Q${g[0]-6*s} ${g[1]-5*s} ${g[0]} ${g[1]-6*s}Z" fill="#78B390"/></g>`}
function bush(x,y,s){const g=P(x,y,0);s=s||1;return `<ellipse cx="${g[0]+2}" cy="${g[1]+1}" rx="${11*s}" ry="${4*s}" fill="#20332d" opacity=".08"/>`+sphere(g[0]-4*s,g[1]-5*s,7*s,'#8CC3A0')+sphere(g[0]+5*s,g[1]-6*s,6*s,'#9DCDAE')}
function person(x,y,o){o=o||{};const g=P(x,y,0),s=o.s||1,sk=o.skin||'#E9B994',top=o.top||'#246B57',bot=o.bot||'#52645D',hair=o.hair||'#4A3428';
  const X=g[0],Y=g[1];return `<g${o.cls?` class="${o.cls}"`:''}><ellipse cx="${X+2}" cy="${Y}" rx="${7*s}" ry="${3*s}" fill="#20332d" opacity=".14"/><rect x="${X-4*s}" y="${Y-11*s}" width="${3.4*s}" height="${11*s}" rx="${1.6*s}" fill="${bot}"/><rect x="${X+.6*s}" y="${Y-11*s}" width="${3.4*s}" height="${11*s}" rx="${1.6*s}" fill="${dk(bot,.12)}"/><rect x="${X-5.5*s}" y="${Y-24*s}" width="${11*s}" height="${15*s}" rx="${5*s}" fill="${top}"/><rect x="${X+1*s}" y="${Y-23*s}" width="${4.5*s}" height="${13*s}" rx="${2.2*s}" fill="${dk(top,.12)}"/>${o.vest?`<rect x="${X-5.5*s}" y="${Y-22*s}" width="${11*s}" height="${9*s}" rx="${3*s}" fill="${o.vest}"/>`:''}<circle cx="${X}" cy="${Y-29*s}" r="${5.4*s}" fill="${sk}"/><path d="M${X-5.6*s} ${Y-29*s} Q${X-5*s} ${Y-36.5*s} ${X+1*s} ${Y-35.6*s} Q${X+6*s} ${Y-34*s} ${X+5.6*s} ${Y-29.5*s} Q${X+2*s} ${Y-32.5*s} ${X-5.6*s} ${Y-29*s}Z" fill="${hair}"/></g>`}
function bench(x,y){const a=P(x,y,6),b=P(x+.9,y,6);return `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]} l0 4 L${a[0]} ${a[1]+4}Z" fill="${PAL.wood}"/><path d="M${a[0]} ${a[1]-7} L${b[0]} ${b[1]-7} l0 3 L${a[0]} ${a[1]-4}Z" fill="${dk(PAL.wood,.1)}"/>`}
function lamp(x,y){const g=P(x,y,0);return `<ellipse cx="${g[0]+2}" cy="${g[1]}" rx="4" ry="2" fill="#20332d" opacity=".12"/><rect x="${g[0]-1.2}" y="${g[1]-44}" width="2.4" height="44" rx="1" fill="#52645D"/><circle cx="${g[0]}" cy="${g[1]-46}" r="4.5" fill="#FFF1C9"/>`}

/* ---------- buildings (iso) ---------- */
const BLD={
 school(x,y){const w=3.4,d=2.4,h=58;let s=shadow(x,y,w,d,1)+box(x,y,w,d,h,PAL.peach,{l:'#FFE3CF',r:'#F3CDB2',t:'#FFF1E6'});
   for(const r of [0,1])for(let i=0;i<4;i++){const x0=x+.3+i*.78;if(r===0&&i===1)continue;s+=winL(x0,x0+.5,y+d,10+r*24,24+r*24)}
   s+=faceL(x+1.02,x+1.62,y+d,0,26,'#ffffff')+faceL(x+1.1,x+1.54,y+d,0,22,PAL.g)+faceL(x+1.3,x+1.34,y+d,0,22,PAL.gd);
   for(let i=0;i<2;i++)s+=winR(x+w,y+.4+i*1.05,y+1.05+i*1.05,30,46);
   s+=gable(x,y,w,d,h,22,PAL.terra);const c=P(x+w,y+d/2,h+9);s+=`<circle cx="${c[0]}" cy="${c[1]}" r="7" fill="#fff"/><path d="M${c[0]} ${c[1]-4}V${c[1]}l3 2" stroke="${PAL.ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
   const f=P(x+.2,y+.3,h+18);s+=`<rect x="${f[0]}" y="${f[1]-30}" width="1.6" height="30" fill="#52645D"/><path class="flag" style="transform-origin:${(f[0]+1.6).toFixed(1)}px ${(f[1]-27).toFixed(1)}px" d="M${f[0]+1.6} ${f[1]-30} q7 -2 14 4 q-7 2 -14 5z" fill="${PAL.g}"/>`;return s},
 clinic(x,y){const w=2.8,d=2.4,h=64;let s=shadow(x,y,w,d,1)+box(x,y,w,d,h,'#FFFFFF',{l:'#FBFBF8',r:'#ECEEE8',t:'#FFFFFF'});
   for(const r of [0,1,2])for(let i=0;i<3;i++){if(r===0&&i===1)continue;const x0=x+.32+i*.82;s+=winL(x0,x0+.5,y+d,8+r*18,20+r*18,'#E6F0EA')}
   s+=faceL(x+1.08,x+1.72,y+d,0,24,PAL.sage)+faceL(x+1.15,x+1.65,y+d,0,20,'#BFDCCB');
   for(let i=0;i<2;i++)s+=winR(x+w,y+.4+i*1.05,y+1.0+i*1.05,26,40,'#E6F0EA');
   s+=box(x-.05,y-.05,w+.1,d+.1,5,PAL.sage,{z:h,t:'#CFE5D8'})+box(x+.9,y+.8,1,.8,10,'#ffffff',{z:h+5});
   const c=P(x+w,y+d/2+.05,h-10);s+=`<g transform="translate(${c[0]} ${c[1]-2}) skewY(-30)"><rect x="-9" y="-9" width="18" height="18" rx="5" fill="${PAL.g}"/><path d="M0 -5v10M-5 0h10" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></g>`;return s},
 dentist(x,y){const w=2.1,d=2,h=46;let s=shadow(x,y,w,d,.8)+box(x,y,w,d,h,PAL.sky,{l:'#DCECFB',r:'#C7DDF2',t:'#EEF5FD'});
   s+=winL(x+.25,x+.95,y+d,8,24)+faceL(x+1.25,x+1.8,y+d,0,24,'#fff')+faceL(x+1.3,x+1.75,y+d,0,21,'#8FB7DE');
   s+=winL(x+.25,x+.95,y+d,30,40)+winL(x+1.25,x+1.8,y+d,30,40)+winR(x+w,y+.35,y+1.65,14,30);
   s+=gable(x,y,w,d,h,16,'#9EC5EA');const c=P(x+.95,y+d,h-2);s+=`<g transform="translate(${c[0]} ${c[1]+12}) skewY(30)"><rect x="-12" y="-11" width="24" height="18" rx="6" fill="#fff"/><path d="M-5 -6c-3 0-4 3-3 6l1.5 5c.4 1 1.6 1 1.9 0l1-3c.2-.6 1-.6 1.2 0l1 3c.3 1 1.5 1 1.9 0l1.5-5c1-3 0-6-3-6c-1.3 0-1.8.7-2.6.7S-3.7-6-5-6Z" fill="#8FB7DE"/></g>`;return s},
 haircut(x,y){const w=2,d=1.9,h=42;let s=shadow(x,y,w,d,.8)+box(x,y,w,d,h,PAL.lav,{l:'#E9E5FA',r:'#D7D1F3',t:'#F4F2FD'});
   s+=winL(x+.2,x+1.05,y+d,6,26)+faceL(x+1.3,x+1.8,y+d,0,26,'#fff')+faceL(x+1.35,x+1.75,y+d,0,23,'#B5AAE8')+winR(x+w,y+.4,y+1.5,12,30);
   s+=box(x-.12,y-.1,w+.24,d+.2,6,'#B5AAE8',{z:h});
   const p=P(x+1.15,y+d+.12,0);s+=`<rect x="${p[0]-3.5}" y="${p[1]-44}" width="7" height="24" rx="3.5" fill="#fff" stroke="#D7D1F3"/><path d="M${p[0]-3.5} ${p[1]-40}l7 -4M${p[0]-3.5} ${p[1]-32}l7 -4M${p[0]-3.5} ${p[1]-24}l7 -4" stroke="#E8A786" stroke-width="2.4"/><circle cx="${p[0]}" cy="${p[1]-46}" r="3.5" fill="#B5AAE8"/>`;
   return s},
 shop(x,y){const w=3,d=2.2,h=40;let s=shadow(x,y,w,d,.9)+box(x,y,w,d,h,'#FFFFFF',{l:'#FFFDF8',r:'#EFEBE2',t:'#FFFFFF'});
   s+=winL(x+.2,x+1.2,y+d,6,26)+winL(x+2,x+2.8,y+d,6,26);s+=faceL(x+1.35,x+1.85,y+d,0,26,'#fff')+faceL(x+1.4,x+1.8,y+d,0,23,'#2E4E46')+`<g class="sdoor-l">${faceL(x+1.4,x+1.6,y+d,0,23,PAL.glass)}${faceL(x+1.4,x+1.6,y+d,0,23,'none','stroke="#8FB9A8" stroke-width="1"')}</g><g class="sdoor-r">${faceL(x+1.6,x+1.8,y+d,0,23,PAL.glass)}${faceL(x+1.6,x+1.8,y+d,0,23,'none','stroke="#8FB9A8" stroke-width="1"')}</g>`;
   for(let i=0;i<6;i++){const a=x+i*.5,b=a+.5;s+=poly([P(a,y+d,29),P(b,y+d,29),P(b,y+d+.45,22),P(a,y+d+.45,22)],i%2?'#fff':PAL.g)}
   s+=winR(x+w,y+.35,y+1.85,8,24)+box(x-.05,y-.05,w+.1,d+.1,5,PAL.sage,{z:h});
   const f=P(x+.5,y+d,14);s+=`<circle cx="${f[0]+6}" cy="${f[1]+2}" r="3.2" fill="#E8A786"/><circle cx="${f[0]+12}" cy="${f[1]+5}" r="3.2" fill="#F6C77D"/><circle cx="${f[0]+18}" cy="${f[1]+8}" r="3.2" fill="#8CC3A0"/>`;
   return s},
 cafe(x,y){const w=2.4,d=2,h=36;let s=shadow(x,y,w,d,.8)+box(x,y,w,d,h,PAL.peach,{l:'#FFE3CF',r:'#F3CDB2',t:'#FFF1E6'});
   s+=winL(x+.2,x+1.3,y+d,6,24)+faceL(x+1.55,x+2.1,y+d,0,24,'#fff')+faceL(x+1.6,x+2.05,y+d,0,21,PAL.terra)+winR(x+w,y+.35,y+1.65,8,24);
   for(let i=0;i<5;i++){const a=x+i*.48,b=a+.48;s+=poly([P(a,y+d,28),P(b,y+d,28),P(b,y+d+.5,21),P(a,y+d+.5,21)],i%2?'#fff':'#B5AAE8')}
   s+=gable(x,y,w,d,h,12,'#E8A786');
   const t=P(x+.7,y+d+.9,0);s+=`<ellipse cx="${t[0]+3}" cy="${t[1]}" rx="12" ry="4" fill="#20332d" opacity=".08"/><rect x="${t[0]-.8}" y="${t[1]-26}" width="1.6" height="26" fill="#52645D"/><path d="M${t[0]-16} ${t[1]-24} Q${t[0]} ${t[1]-38} ${t[0]+16} ${t[1]-24}Z" fill="#fff"/><path d="M${t[0]-16} ${t[1]-24} Q${t[0]-8} ${t[1]-34} ${t[0]} ${t[1]-36} L${t[0]} ${t[1]-24}Z" fill="#B5AAE8"/><ellipse cx="${t[0]}" cy="${t[1]-9}" rx="9" ry="4" fill="#fff" stroke="#E4E8E1"/><rect x="${t[0]-1}" y="${t[1]-9}" width="2" height="9" fill="#52645D"/>`;
   const cup=P(x+2.4,y+1,h+8);s+=`<g transform="translate(${cup[0]} ${cup[1]})"><rect x="-8" y="-8" width="14" height="13" rx="4" fill="#fff"/><path d="M6 -4a3.5 3.5 0 0 1 0 7" stroke="#fff" stroke-width="2.4" fill="none"/><g class="steam"><path d="M-4 -12q2 -3 0 -6q-2 -3 0 -6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M1 -12q2 -3 0 -6q-2 -3 0 -6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></g>`;return s},
 bus(x,y){let s=shadow(x,y,1.5,.9,.5);s+=box(x,y,1.5,.12,30,'#52645D',{t:'#6c7d76'})+box(x,y+.12,1.5,.75,4,'#9AA59F',{z:26,t:PAL.g,l:PAL.g,r:PAL.gd})+box(x,y+.12,1.5,.75,26,'#ffffff',{l:'#FFFFFF',r:'#EEF1EC'});
   s+=winL(x+.1,x+1.4,y+.87,12,22);const sg=P(x+1.6,y+.4,0);s+=`<rect x="${sg[0]-1}" y="${sg[1]-46}" width="2" height="46" fill="#52645D"/><rect x="${sg[0]-9}" y="${sg[1]-60}" width="18" height="18" rx="6" fill="${PAL.g}"/><path d="M${sg[0]-4} ${sg[1]-55}h8v6h-8z M${sg[0]-3} ${sg[1]-47}v1.5M${sg[0]+3} ${sg[1]-47}v1.5" stroke="#fff" stroke-width="1.6" fill="none"/>`+bench(x+.3,y+.45);return s},
 park(x,y){const w=3.6,d=3.2;let s=poly([P(x,y,0),P(x+w,y,0),P(x+w,y+d,0),P(x,y+d,0)],'#C2DFCB')+poly([P(x,y+d,0),P(x+w,y+d,0),P(x+w,y+d,-3),P(x,y+d,-3)],'#A9CFB5')+poly([P(x+w,y,0),P(x+w,y+d,0),P(x+w,y+d,-3),P(x+w,y,-3)],'#9AC4A7');
   s+=poly([P(x+1.5,y,0),P(x+2.1,y,0),P(x+2.1,y+d,0),P(x+1.5,y+d,0)],PAL.walk)+poly([P(x,y+1.4,0),P(x+w,y+1.4,0),P(x+w,y+1.9,0),P(x,y+1.9,0)],PAL.walk);
   const c=P(x+1.8,y+1.65,0);s+=`<ellipse cx="${c[0]}" cy="${c[1]}" rx="20" ry="11" fill="${PAL.sky}" stroke="#fff" stroke-width="3"/><ellipse cx="${c[0]-5}" cy="${c[1]-2}" rx="7" ry="3" fill="#fff" opacity=".7"/><g class="fountain"><rect x="${c[0]-2}" y="${c[1]-8}" width="4" height="8" rx="2" fill="#fff"/><path class="jet" d="M${c[0]} ${c[1]-8} q-7 -14 -12 2M${c[0]} ${c[1]-8} q7 -14 12 2M${c[0]} ${c[1]-8} v-14" stroke="#9FD0EC" stroke-width="2" fill="none" stroke-linecap="round"/><circle class="drop" cx="${c[0]-11}" cy="${c[1]-4}" r="1.4" fill="#9FD0EC"/><circle class="drop d2" cx="${c[0]+11}" cy="${c[1]-4}" r="1.4" fill="#9FD0EC"/></g>`;
   const sl=P(x+.4,y+2.3,0);s+=`<path d="M${sl[0]} ${sl[1]-30} l24 22" stroke="${PAL.terra}" stroke-width="7" stroke-linecap="round"/><rect x="${sl[0]-4}" y="${sl[1]-32}" width="3" height="32" fill="#52645D"/><rect x="${sl[0]-10}" y="${sl[1]-34}" width="14" height="4" rx="2" fill="${PAL.g}"/>`;
   s+=tree(x+.4,y+.4,.9)+pine(x+3.1,y+.4,.9)+tree(x+3.2,y+2.6,1,'#8CC3A0')+bush(x+2.6,y+2.9,.9)+bench(x+2.3,y+.6);return s}
};
const LOCPOS={school:[.6,1.2],clinic:[4.5,1.2],dentist:[7.8,1.4],haircut:[10.4,1.5],bus:[1.2,6.6],shop:[3.4,7],cafe:[7.2,7.1],park:[10,6.9]};
const TOPS={school:86,clinic:84,dentist:68,haircut:56,bus:66,shop:52,cafe:56,park:46};
const CENT={school:[2.3,2.4],clinic:[5.9,2.4],dentist:[8.85,2.4],haircut:[11.4,2.45],bus:[2,7],shop:[4.9,8.1],cafe:[8.4,8.1],park:[11.8,8.5]};

function ground(){let s=poly([P(-.3,-.3,0),P(14.6,-.3,0),P(14.6,11.4,0),P(-.3,11.4,0)],'#EEF3EC')+
  poly([P(-.3,11.4,0),P(14.6,11.4,0),P(14.6,11.4,-16),P(-.3,11.4,-16)],'#D5E6DA')+poly([P(14.6,-.3,0),P(14.6,11.4,0),P(14.6,11.4,-16),P(14.6,-.3,-16)],'#C4DACB');
  s+=poly([P(-.3,4.55,0),P(14.6,4.55,0),P(14.6,4.95,0),P(-.3,4.95,0)],PAL.walk)+poly([P(-.3,4.95,0),P(14.6,4.95,0),P(14.6,6.25,0),P(-.3,6.25,0)],PAL.road)+poly([P(-.3,6.25,0),P(14.6,6.25,0),P(14.6,6.65,0),P(-.3,6.65,0)],PAL.walk);
  for(let i=0;i<14;i++)s+=poly([P(i+.1,5.56,0),P(i+.6,5.56,0),P(i+.6,5.64,0),P(i+.1,5.64,0)],'#fff');
  for(let i=0;i<5;i++)s+=poly([P(6.2+i*.2,4.98,0),P(6.32+i*.2,4.98,0),P(6.32+i*.2,6.22,0),P(6.2+i*.2,6.22,0)],'#fff','opacity=".9"');
  s+=poly([P(-.3,4.95,0),P(14.6,4.95,0),P(14.6,4.95,-2),P(-.3,4.95,-2)],'#fff','opacity=".0"');return s}
function defs(){return `<defs><filter id="qs" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs>`}
function pill(loc,name,o){const c=CENT[loc],p=P(c[0],c[1],TOPS[loc]+(o.tall||22));const w=Math.max(70,name.length*8.2+(o.status?28:22));
  const st=o.status==='done'?`<circle cx="${p[0]-w/2+14}" cy="${p[1]}" r="7" fill="${PAL.g}"/><path d="M${p[0]-w/2+10.5} ${p[1]} l2.4 2.4 4.4-4.6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`:o.status==='reco'?`<circle cx="${p[0]-w/2+14}" cy="${p[1]}" r="6" fill="#E8A786"/>`:'';
  return `<g class="pill"><rect x="${p[0]-w/2}" y="${p[1]-14}" width="${w}" height="28" rx="14" fill="#fff" stroke="#E4E8E1"/>${st}<text x="${p[0]+(o.status?8:0)}" y="${p[1]+5}" text-anchor="middle" font-size="13" font-weight="800" fill="${PAL.ink}" font-family="Nunito Sans,system-ui,sans-serif">${name}</text><path d="M${p[0]-5} ${p[1]+14} l5 6 5-6" fill="#fff"/></g>`}


/* articulated pedestrian for the living city: legs and arms swing from hip and shoulder */
function ped(x,y,o,live){const g=P(x,y,0),s=o.s||1,sk=o.skin||'#E9B994',top=o.top||'#246B57',bot=o.bot||'#52645D',hair=o.hair||'#4A3428';
 const leg=(dx,c,cl)=>`<rect class="leg ${cl}" x="${(dx*s).toFixed(1)}" y="${(-11*s).toFixed(1)}" width="${(3.4*s).toFixed(1)}" height="${(11*s).toFixed(1)}" rx="${1.6*s}" fill="${c}"/>`;
 const arm=(dx,c,cl)=>`<rect class="parm ${cl}" x="${(dx*s).toFixed(1)}" y="${(-23*s).toFixed(1)}" width="${(3.2*s).toFixed(1)}" height="${(11*s).toFixed(1)}" rx="${1.6*s}" fill="${c}"/>`;
 const fig=`<ellipse cx="2" cy="0" rx="${7*s}" ry="${3*s}" fill="#20332d" opacity=".14"/>${arm(-6.6,dk(top,.18),'pa')}${leg(-4,dk(bot,.12),'la')}${leg(.6,bot,'lb')}<rect x="${-5.5*s}" y="${-24*s}" width="${11*s}" height="${15*s}" rx="${5*s}" fill="${top}"/><circle cx="0" cy="${-29*s}" r="${5.4*s}" fill="${sk}"/><path d="M${-5.6*s} ${-29*s} Q${-5*s} ${-36.5*s} ${1*s} ${-35.6*s} Q${6*s} ${-34*s} ${5.6*s} ${-29.5*s} Q${2*s} ${-32.5*s} ${-5.6*s} ${-29*s}Z" fill="${hair}"/>${arm(3.6,dk(top,.08),'pb')}`;
 return `<g class="ped" ${live?`data-ped data-x="${x}" data-y="${y}" data-min="${o.min}" data-max="${o.max}" data-dir="${o.dir||1}"${o.follow?' data-follow="1"':''}`:''} transform="translate(${g[0].toFixed(1)} ${g[1].toFixed(1)})"><g class="ped-in">${fig}</g></g>`}
/* city bus at the origin of the iso grid; the front (with the door) faces the direction of travel (-x) */
function busArt(){const y=5.28,d=.84,L=2.6,f=y+d;let b=box(0,y,L,d,30,'#FFFFFF',{l:'#FFFFFF',r:'#EDEFEA',t:'#F2F4F0'})+box(0,y,L,d,9,PAL.g,{l:PAL.g,r:PAL.gd,t:PAL.g});
 b+=faceL(.82,2.45,f,13,25,PAL.glass)+faceL(.82,2.45,f,13,14.5,'#ffffff','opacity=".5"');
 for(const x of [1.36,1.9])b+=faceL(x,x+.04,f,13,25,'#ffffff');
 b+=faceL(.16,.62,f,1.5,26,'#2E4E46')+`<g class="bdoor-a">${faceL(.16,.39,f,1.5,26,PAL.glass,'stroke="#ffffff" stroke-width=".8"')}</g><g class="bdoor-b">${faceL(.39,.62,f,1.5,26,PAL.glass,'stroke="#ffffff" stroke-width=".8"')}</g>`;
 b+=winR(L,y+.14,y+.7,14,25)+faceR(L,y+.2,y+.64,5,7,'#F2B8A0');
 const n=P(.9,f,27.5);b+=`<g transform="translate(${n[0].toFixed(1)} ${n[1].toFixed(1)}) matrix(.866 .5 0 1 0 0)"><rect x="-1" y="-1" width="15" height="8" rx="2" fill="#203B31"/><text x="6.5" y="5.4" font-size="6.4" font-weight="900" text-anchor="middle" fill="#F8D886" font-family="Nunito Sans,system-ui,sans-serif">12</text></g>`;
 for(const x of [.5,2.05]){const w=P(x,f+.01,4);b+=`<g transform="translate(${w[0].toFixed(1)} ${w[1].toFixed(1)}) matrix(.866 .5 0 1 0 0)"><circle r="6.6" fill="#2F3A36"/><g class="wheel-rot"><circle r="3.2" fill="#C9CFCB"/><path d="M-3.2 0h6.4M0 -3.2v6.4" stroke="#2F3A36" stroke-width="1.1"/></g></g>`}
 return b}

/* full city. o: {names:{loc:label}, status:{loc:'done'|'reco'}, hero:bool, sel} */
A.city=function(o){o=o||{};B=[1e9,1e9,-1e9,-1e9];const names=o.names||{},status=o.status||{};
  const order=['school','clinic','dentist','haircut','bus','shop','cafe','park'];
  let s=ground();s+=tree(.2,.3,.8)+pine(13.6,.6,1)+tree(13.8,3.2,.9)+bush(3.9,3.9)+bush(9.9,3.9,.8)+lamp(6.8,4.8)+lamp(12.5,4.8)+lamp(6,6.5);
  const draw=l=>{const [x,y]=LOCPOS[l];return `<g class="bld${o.sel===l?' sel':''}" data-loc="${l}" tabindex="0" role="button" aria-label="${names[l]||l}"><g class="lift">${BLD[l](x,y)}</g>${names[l]?pill(l,names[l],{status:status[l]}):''}</g>`};
  for(const l of order.slice(0,4))s+=draw(l);
  const live=!!o.live;
  /* upper sidewalk: pedestrians (they walk when the city is alive, otherwise they stand) */
  s+=ped(3.5,4.75,{top:'#E8A786',hair:'#3B2A22',min:.6,max:6.2,dir:1},live)+ped(3.85,4.8,{s:.72,top:PAL.g,bot:'#9EC5EA',hair:'#5A3B28',skin:'#E0A882',min:.9,max:6.5,dir:1,follow:1},live);
  s+=ped(8.4,4.8,{s:.95,top:'#B5AAE8',hair:'#1F1B1A',skin:'#C98E6A',min:7.2,max:13.4,dir:-1},live);
  /* the city bus: drawn once at x=0 and moved along a real road path (#bus-route) by js/city-animation.js */
  const keep=B;B=null;const r0=P(13.4,0),r1=P(-1.8,0),stopAt=P(1.45,0);B=keep;
  s+=`<path id="bus-route" d="M${r0[0].toFixed(1)} ${r0[1].toFixed(1)} L${r1[0].toFixed(1)} ${r1[1].toFixed(1)}" fill="none" stroke="none"/>`;
  s+=`<g class="city-bus" transform="translate(${stopAt[0].toFixed(1)} ${stopAt[1].toFixed(1)})" data-stop="${(13.4-1.45)/(13.4+1.8)}">${busArt()}</g>`;
  s+=ped(5.2,6.45,{s:.9,top:'#F6C77D',bot:'#52645D',hair:'#4A3428',min:4.2,max:12.8,dir:1},live);
  for(const l of order.slice(4))s+=draw(l);
  s+=person(9.4,10.4,{s:.95,top:'#246B57',vest:'#F6C77D',bot:'#52645D',hair:'#4A3428'})+person(9.75,10.5,{s:.7,top:'#E8A786',bot:'#9EC5EA',hair:'#1F1B1A',skin:'#C98E6A'})+person(5.4,10.2,{s:.95,top:'#9EC5EA',bot:'#52645D',hair:'#8A5A3A'});
  s+=tree(.6,10.4,.9)+bush(6.6,10.6)+tree(2.6,10.6,.8,'#8CC3A0');
  const b=B,pad=24;B=null;const vb=[b[0]-pad,b[1]-pad-10,b[2]-b[0]+pad*2,b[3]-b[1]+pad*2+10];
  const cl=(x,y,k,c)=>`<g class="cloud ${c}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k})"><ellipse cx="0" cy="0" rx="26" ry="11" fill="#fff"/><ellipse cx="-12" cy="-6" rx="14" ry="11" fill="#fff"/><ellipse cx="10" cy="-9" rx="16" ry="13" fill="#fff"/></g>`;
  const sky=o.hero?`<g class="clouds" opacity=".9">${cl(vb[0]+vb[2]*.14,vb[1]+40,1,'c1')}${cl(vb[0]+vb[2]*.8,vb[1]+70,.8,'c2')}${cl(vb[0]+vb[2]*.62,vb[1]+18,.6,'c3')}</g>`:'';
  return `<svg viewBox="${vb.map(v=>v.toFixed(0)).join(' ')}" data-vb="${vb.map(v=>v.toFixed(0)).join(' ')}" role="group" aria-label="${o.label||'Qadam City'}" class="${o.hero?'city-hero':''}${live?' city-live':''}">${defs()}${sky}${s}</svg>`};

/* single building on a little tile */
A.building=function(l,o){o=o||{};B=[1e9,1e9,-1e9,-1e9];const [x,y]=LOCPOS[l],c=CENT[l];
  const pad=l==='park'?.2:.55;let s=poly([P(x-pad,y-pad,0),P(x+(c[0]-x)*2+pad,y-pad,0),P(x+(c[0]-x)*2+pad,y+(c[1]-y)*2+pad,0),P(x-pad,y+(c[1]-y)*2+pad,0)],o.tile||'#ffffff','opacity=".85"');
  s+=BLD[l](x,y);if(l==='shop')s+=person(x+1.1,y+2.8,{s:.9,top:'#E8A786',hair:'#3B2A22'})+person(x+1.45,y+2.85,{s:.66,top:PAL.g,bot:'#9EC5EA',skin:'#E0A882'});
  if(l==='bus')s+=person(x+.9,y+1.2,{s:.9,top:'#B5AAE8',hair:'#1F1B1A',skin:'#C98E6A'});
  const b=B;B=null;const top={school:46,clinic:14,dentist:8,haircut:24,shop:30,cafe:26,bus:56,park:40}[l]||30,p=12;return `<svg viewBox="${(b[0]-p).toFixed(0)} ${(b[1]-p-top).toFixed(0)} ${(b[2]-b[0]+p*2).toFixed(0)} ${(b[3]-b[1]+p*2+top).toFixed(0)}" aria-hidden="true">${defs()}${s}</svg>`};

/* ---------- front-view characters ---------- */
function kid(cx,by,o){o=o||{};const s=o.s||1,sk=o.skin||'#E9B994',hair=o.hair||'#4A3428',top=o.top||PAL.g,bot=o.bot||'#52645D';
  const X=cx,Y=by;return `<g><ellipse cx="${X}" cy="${Y}" rx="${26*s}" ry="${6*s}" fill="#20332d" opacity=".1"/>
  <rect x="${X-13*s}" y="${Y-40*s}" width="${11*s}" height="${40*s}" rx="${5*s}" fill="${bot}"/><rect x="${X+2*s}" y="${Y-40*s}" width="${11*s}" height="${40*s}" rx="${5*s}" fill="${dk(bot,.1)}"/>
  <rect x="${X-20*s}" y="${Y-88*s}" width="${40*s}" height="${54*s}" rx="${18*s}" fill="${top}"/><rect x="${X+4*s}" y="${Y-84*s}" width="${14*s}" height="${46*s}" rx="${7*s}" fill="${dk(top,.1)}"/>
  ${o.vest?`<path d="M${X-20*s} ${Y-70*s} h${40*s} v${22*s} q0 ${8*s} -${8*s} ${8*s} h-${24*s} q-${8*s} 0 -${8*s} -${8*s}Z" fill="${o.vest}"/><rect x="${X-12*s}" y="${Y-66*s}" width="${10*s}" height="${7*s}" rx="${2*s}" fill="#fff"/>`:''}
  <rect x="${X-28*s}" y="${Y-82*s}" width="${10*s}" height="${36*s}" rx="${5*s}" fill="${dk(top,.06)}" transform="rotate(${o.wave?-150:8} ${X-23*s} ${Y-80*s})"/><rect x="${X+18*s}" y="${Y-82*s}" width="${10*s}" height="${36*s}" rx="${5*s}" fill="${dk(top,.14)}" transform="rotate(-8 ${X+23*s} ${Y-80*s})"/>
  <rect x="${X-6*s}" y="${Y-96*s}" width="${12*s}" height="${12*s}" fill="${dk(sk,.08)}"/>
  <circle cx="${X}" cy="${Y-114*s}" r="${24*s}" fill="${sk}"/><ellipse cx="${X-9*s}" cy="${Y-124*s}" rx="${8*s}" ry="${5*s}" fill="#fff" opacity=".22"/>
  ${o.style==='bun'?`<circle cx="${X}" cy="${Y-142*s}" r="${10*s}" fill="${hair}"/>`:''}
  <path d="M${X-25*s} ${Y-112*s} Q${X-26*s} ${Y-144*s} ${X} ${Y-140*s} Q${X+26*s} ${Y-140*s} ${X+25*s} ${Y-112*s} Q${X+14*s} ${Y-128*s} ${X-4*s} ${Y-126*s} Q${X-18*s} ${Y-124*s} ${X-25*s} ${Y-112*s}Z" fill="${hair}"/>
  ${o.style==='long'?`<path d="M${X-25*s} ${Y-114*s} q-4 ${30*s} ${4*s} ${34*s} l4 -${30*s}Z M${X+25*s} ${Y-114*s} q4 ${30*s} -${4*s} ${34*s} l-4 -${30*s}Z" fill="${hair}"/>`:''}
  <circle cx="${X-8*s}" cy="${Y-112*s}" r="${2.6*s}" fill="${PAL.ink}"/><circle cx="${X+8*s}" cy="${Y-112*s}" r="${2.6*s}" fill="${PAL.ink}"/>
  <path d="M${X-6*s} ${Y-103*s} q${6*s} ${6*s} ${12*s} 0" stroke="${PAL.ink}" stroke-width="${2.4*s}" fill="none" stroke-linecap="round"/>
  <circle cx="${X-15*s}" cy="${Y-104*s}" r="${4*s}" fill="#F29C86" opacity=".35"/><circle cx="${X+15*s}" cy="${Y-104*s}" r="${4*s}" fill="#F29C86" opacity=".35"/></g>`}
A.kid=kid;
const AV=[{bg:PAL.sage,top:PAL.g,hair:'#3B2A22',skin:'#E9B994'},{bg:PAL.peach,top:'#E8A786',hair:'#1F1B1A',skin:'#C98E6A',style:'long'},{bg:PAL.lav,top:'#8F82D9',hair:'#5A3B28',skin:'#F2C9A8',style:'bun'},{bg:PAL.sky,top:'#5D93C9',hair:'#8A5A3A',skin:'#E0A882'}];
A.avatar=i=>{i=i%AV.length;const a=AV[i];return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="avc${i}"><rect width="100" height="100" rx="30"/></clipPath></defs><rect width="100" height="100" rx="30" fill="${a.bg}"/><g clip-path="url(#avc${i})">${kid(50,124,{s:.64,top:a.top,hair:a.hair,skin:a.skin,style:a.style})}</g></svg>`};
A.AVN=AV.length;

/* ---------- products ---------- */
const PR={
 milk:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-22 -70 l6 -14 h32 l6 14 z" fill="#EAF3FC"/><rect x="-22" y="-70" width="44" height="70" rx="5" fill="#fff"/><rect x="0" y="-70" width="22" height="70" rx="4" fill="#EEF2F5"/><rect x="-22" y="-40" width="44" height="22" fill="#6FA6DC"/><path d="M-8 -54 q8 -12 16 0 a8 8 0 0 1 -16 0z" fill="#6FA6DC"/><rect x="-4" y="-90" width="8" height="8" rx="2" fill="#6FA6DC"/></g>`,
 kefir:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-22 -70 l6 -14 h32 l6 14 z" fill="#F1EEFB"/><rect x="-22" y="-70" width="44" height="70" rx="5" fill="#fff"/><rect x="0" y="-70" width="22" height="70" rx="4" fill="#F0EEF6"/><rect x="-22" y="-40" width="44" height="22" fill="#A99BE3"/><circle cx="0" cy="-53" r="6" fill="#A99BE3"/><rect x="-4" y="-90" width="8" height="8" rx="2" fill="#A99BE3"/></g>`,
 juice:(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-20" y="-78" width="40" height="78" rx="6" fill="#FFD8BD"/><rect x="2" y="-78" width="18" height="78" rx="5" fill="#F7C6A4"/><circle cx="0" cy="-40" r="13" fill="#F2994A"/><circle cx="-4" cy="-44" r="4" fill="#fff" opacity=".5"/><path d="M0 -53 q4 -8 10 -6" stroke="#5E9C78" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="8" y="-90" width="6" height="14" rx="2" fill="#E8A786"/></g>`,
 water:(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-8" y="-92" width="16" height="10" rx="3" fill="#6FA6DC"/><path d="M-16 -80 q0 -4 6 -6 h20 q6 2 6 6 v76 q0 4 -4 4 h-24 q-4 0 -4 -4z" fill="#D6E8F8"/><rect x="-16" y="-52" width="32" height="20" fill="#9EC5EA"/><rect x="-11" y="-76" width="5" height="64" rx="2.5" fill="#fff" opacity=".6"/></g>`,
 yogurt:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-20 -42 h40 l-5 42 h-30z" fill="#fff"/><path d="M0 -42 h20 l-5 42 h-15z" fill="#F0EEF6"/><rect x="-22" y="-48" width="44" height="8" rx="3" fill="#E8A786"/><circle cx="0" cy="-20" r="8" fill="#F29C86"/></g>`,
 cheese:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-26 0 v-26 l44 -16 l8 14 v28z" fill="#F6C77D"/><path d="M-26 -26 l44 -16 l8 14 l-52 2z" fill="#FBDFA6"/><circle cx="-10" cy="-12" r="4" fill="#E6AF5E"/><circle cx="8" cy="-8" r="3" fill="#E6AF5E"/><circle cx="16" cy="-18" r="2.5" fill="#E6AF5E"/></g>`,
 bread:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-30 0 v-26 q0 -20 30 -20 q30 0 30 20 v26z" fill="#D49A62"/><path d="M-30 -26 q0 -20 30 -20 q30 0 30 20 q-30 8 -60 0z" fill="#E6B47E"/><path d="M-14 -38 l-6 8 M0 -40 l-6 8 M14 -38 l-6 8" stroke="#C98550" stroke-width="3" stroke-linecap="round"/></g>`,
 baguette:(x,y)=>`<g transform="translate(${x} ${y}) rotate(-24)"><rect x="-10" y="-88" width="20" height="92" rx="10" fill="#E0A76C"/><rect x="-10" y="-88" width="10" height="92" rx="5" fill="#EBBC85"/><path d="M-6 -70 l10 -6 M-6 -50 l10 -6 M-6 -30 l10 -6" stroke="#C98550" stroke-width="3" stroke-linecap="round"/></g>`,
 bun:(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="-16" rx="26" ry="18" fill="#E0A76C"/><ellipse cx="-4" cy="-22" rx="18" ry="10" fill="#EBBC85"/><circle cx="-6" cy="-26" r="2" fill="#fff"/><circle cx="4" cy="-28" r="2" fill="#fff"/><circle cx="10" cy="-22" r="2" fill="#fff"/></g>`,
 cookies:(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-26" y="-40" width="52" height="40" rx="8" fill="#B5AAE8"/><rect x="0" y="-40" width="26" height="40" rx="7" fill="#A497DE"/><circle cx="-8" cy="-20" r="11" fill="#D49A62"/><circle cx="-11" cy="-23" r="2" fill="#8A5A3A"/><circle cx="-4" cy="-17" r="2" fill="#8A5A3A"/></g>`,
 apples:(x,y)=>`<g transform="translate(${x} ${y})">${sphere(-12,-14,13,'#8CC3A0')}${sphere(12,-14,13,'#E8786A')}${sphere(0,-30,13,'#E8786A')}</g>`
};
A.product=(id,x,y)=>PR[id](x,y);
A.productIcon=id=>`<svg viewBox="-40 -100 80 110" aria-hidden="true">${PR[id](0,0)}</svg>`;

/* ---------- scenes (front view, 800x560) ---------- */
const W=800,H=560;
const fr=(inner,label)=>{const m=inner.match(/fill="(#[0-9A-Fa-f]{6})"/),bg=m?m[1]:'#F5F1EA';let lo=bg,ly=-1;for(const r of inner.matchAll(/<rect (?:x="-?\d+" )?y="(\d+)" width="(\d+)" height="\d+" fill="(#[0-9A-Fa-f]{6})"/g)){if(+r[2]>=W&&+r[1]>=ly){ly=+r[1];lo=r[3]}}return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${label||''}" style="overflow:visible"><rect x="-2000" y="-2000" width="4800" height="2280" fill="${bg}"/><rect x="-2000" y="280" width="4800" height="2280" fill="${lo}"/><rect x="-2000" y="0" width="4800" height="${H}" fill="${bg}" opacity="0"/>${inner}</svg>`};
const tap=(id,inner,label,ring)=>`<g class="tap" data-tap="${id}" tabindex="0" role="button" aria-label="${label}">${ring||''}${inner}</g>`;
A.tap=tap;
function sky(c){return `<rect width="${W}" height="${H}" fill="${c||'#EAF3EC'}"/>`}
function floor(y,c){return `<rect x="-2000" y="${y}" width="4800" height="${H-y+2000}" fill="${c||'#EFE8DC'}"/>`}

A.storefront=function(o){const t=o.sign||'';return fr(sky('#EAF3F8')+`<circle cx="690" cy="90" r="38" fill="#FFF1C9"/>`+floor(470,'#E6DED0')+`<rect y="462" width="${W}" height="12" fill="#D9D0C0"/>
 <rect x="110" y="120" width="580" height="350" rx="14" fill="#fff"/><rect x="420" y="120" width="270" height="350" rx="12" fill="#F7F4EE"/>
 <rect x="150" y="62" width="500" height="64" rx="32" fill="${PAL.g}"/><text x="400" y="104" text-anchor="middle" font-size="30" font-weight="900" fill="#fff" font-family="Nunito Sans,sans-serif" letter-spacing="1">${t}</text>
 ${Array.from({length:10},(_,i)=>`<path d="M${110+i*58} 140 h58 v40 q-29 22 -58 0z" fill="${i%2?'#fff':PAL.g}"/>`).join('')}
 <rect x="140" y="210" width="190" height="160" rx="12" fill="${PAL.glass}"/><rect x="150" y="222" width="30" height="136" rx="8" fill="#fff" opacity=".5"/>
 ${PR.apples(190,360)}${PR.bread(270,360)}
 <rect x="560" y="210" width="110" height="160" rx="12" fill="${PAL.glass}"/>${PR.milk(615,360)}`+
 tap('door',`<rect x="350" y="200" width="180" height="270" rx="14" fill="${o.open?'#2E3F39':'#CFE3F5'}"/>${o.open?'<rect x="350" y="200" width="40" height="270" rx="10" fill="#CFE3F5"/>':`<rect x="438" y="214" width="4" height="244" fill="#fff"/><rect x="408" y="320" width="10" height="34" rx="5" fill="${PAL.g}"/><rect x="462" y="320" width="10" height="34" rx="5" fill="${PAL.g}"/>`}<rect x="350" y="200" width="180" height="270" rx="14" fill="none" class="glow" stroke="${o.hint?'#F2994A':'none'}" stroke-width="6"/>`,o.doorLabel||'Door',`<rect class="focusring" x="342" y="192" width="196" height="286" rx="20"/>`)+
 kid(250,520,{s:.95,top:'#E8A786',hair:'#3B2A22'})+kid(620,520,{s:1.1,top:'#9EC5EA',hair:'#1F1B1A',skin:'#C98E6A',style:'long'}),o.label)};

A.shelf=function(items,o){const n=items.length,cols=n<=3?3:n<=5?5:4,rows=Math.ceil(n/cols),cw=620/cols,top=rows===1?190:110;
 let s=sky('#F5F1EA')+floor(500,'#E9E1D3')+`<rect x="70" y="${top-50}" width="660" height="${rows*170+60}" rx="20" fill="#E9DCC9"/><rect x="84" y="${top-36}" width="632" height="${rows*170+32}" rx="14" fill="#F7EFE2"/>`;
 for(let r=0;r<rows;r++)s+=`<rect x="84" y="${top+r*170+110}" width="632" height="16" rx="6" fill="#D6C2A6"/>`;
 items.forEach((it,i)=>{const r=Math.floor(i/cols),c=i%cols,cx=90+cw*c+cw/2,by=top+r*170+110;
  const st=o.state&&o.state[it.id]||'';
  s+=tap(it.id,`<g class="bob">${st==='hint'?`<ellipse cx="${cx}" cy="${by-44}" rx="56" ry="62" fill="#FFE3CF" class="glow"/>`:''}${st==='sel'?`<ellipse cx="${cx}" cy="${by-44}" rx="56" ry="62" fill="${PAL.sage}"/>`:''}${PR[it.id](cx,by)}</g><rect x="${cx-54}" y="${by+20}" width="108" height="30" rx="15" fill="${st==='sel'?PAL.g:'#fff'}"/><text x="${cx}" y="${by+41}" text-anchor="middle" font-size="16" font-weight="800" fill="${st==='sel'?'#fff':PAL.ink}" font-family="Nunito Sans,sans-serif">${it.name}${it.price&&o.prices?' · '+it.price+' ₸':''}</text>`,it.name+(it.price&&o.prices?', '+it.price+' тенге':''),`<rect class="focusring" x="${cx-cw/2+8}" y="${by-120}" width="${cw-16}" height="176" rx="18"/>`)});
 return fr(s,o.label)};

A.basket=function(prod,o){let s=sky('#F5F1EA')+floor(440,'#E9E1D3');
 s+=`<g opacity="${o.done?0:1}" transform="translate(230 340) scale(2) translate(-230 -340)">${PR[prod](230,330)}</g><text x="230" y="410" text-anchor="middle" font-size="20" font-weight="800" fill="${PAL.ink}" font-family="Nunito Sans,sans-serif">${o.name}</text>`;
 if(!o.done)s+=`<path d="M300 260 Q400 180 500 260" stroke="#E8A786" stroke-width="5" stroke-dasharray="4 12" fill="none" stroke-linecap="round"/><path d="M488 244 l16 18 -22 6" stroke="#E8A786" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 const items=(o.cart||[]).map((id,i)=>PR[id](540+i*52,402)).join('');
 s+=tap('basket',`<g class="bob"><path d="M470 320 h200 l-18 120 q-2 12 -14 12 h-136 q-12 0 -14 -12z" fill="${PAL.g}"/><path d="M470 320 h200 l-4 26 h-192z" fill="${PAL.gd}"/><path d="M500 320 q70 -90 140 0" stroke="${PAL.gd}" stroke-width="12" fill="none" stroke-linecap="round"/><g clip-path="url(#bk)">${items}</g>${Array.from({length:5},(_,i)=>`<rect x="${502+i*30}" y="360" width="10" height="70" rx="5" fill="#fff" opacity=".22"/>`).join('')}</g>${o.hint?`<path d="M460 312 h220 l-20 150 h-180z" fill="none" stroke="#F2994A" stroke-width="6" class="glow" stroke-linejoin="round"/>`:''}`,o.basketLabel||'Basket',`<rect class="focusring" x="450" y="210" width="240" height="260" rx="20"/>`);
 return fr(`<defs><clipPath id="bk"><rect x="470" y="250" width="200" height="140"/></clipPath></defs>`+s,o.label)};

A.storeMap=function(o){let s=`<rect width="${W}" height="${H}" fill="#F5F1EA"/><rect x="60" y="40" width="680" height="480" rx="28" fill="#fff" stroke="#E4E8E1" stroke-width="2"/>`;
 const aisles=[[120,90],[270,90],[420,90]];aisles.forEach(([x,y],i)=>{s+=`<rect x="${x}" y="${y}" width="110" height="250" rx="16" fill="${[PAL.sky,PAL.peach,PAL.lav][i]}"/><text x="${x+55}" y="${y+130}" text-anchor="middle" font-size="18" font-weight="800" fill="${PAL.ink}" font-family="Nunito Sans,sans-serif">${o.aisles[i]}</text>`});
 s+=`<rect x="580" y="90" width="110" height="80" rx="16" fill="#EFE8DC"/><text x="635" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="${PAL.ink2||'#52645D'}" font-family="Nunito Sans,sans-serif">${o.exit}</text>`;
 s+=`<path d="M200 440 H520 Q600 440 600 400" stroke="${o.hint?'#F2994A':'#CFE3D6'}" stroke-width="10" stroke-dasharray="2 18" stroke-linecap="round" fill="none"/>`;
 s+=`<g transform="translate(170 440)"><circle r="28" fill="${PAL.g}"/><circle r="12" fill="#fff"/></g><text x="170" y="500" text-anchor="middle" font-size="16" font-weight="800" fill="${PAL.ink}" font-family="Nunito Sans,sans-serif">${o.you}</text>`;
 s+=tap('cash',`<g class="bob"><rect x="520" y="300" width="190" height="130" rx="20" fill="${PAL.sage}" stroke="${o.hint?'#F2994A':PAL.g}" stroke-width="${o.hint?6:3}"/><rect x="550" y="330" width="60" height="44" rx="8" fill="${PAL.g}"/><rect x="560" y="338" width="40" height="16" rx="4" fill="#CFE3F5"/><text x="615" y="410" text-anchor="middle" font-size="20" font-weight="900" fill="${PAL.gd}" font-family="Nunito Sans,sans-serif">${o.cash}</text></g>`,o.cash,`<rect class="focusring" x="510" y="290" width="210" height="150" rx="26"/>`);
 s+=tap('aisle',`<rect x="420" y="90" width="110" height="250" rx="16" fill="transparent"/>`,o.aisles[2]);
 return fr(s,o.label)};

A.cashier=function(o){let s=sky('#F3EEE5')+`<rect x="0" y="0" width="${W}" height="300" fill="#EAF3EC"/><rect x="60" y="60" width="300" height="200" rx="14" fill="#F7EFE2"/>`+[0,1].map(r=>`<rect x="72" y="${150+r*90}" width="276" height="10" rx="5" fill="#D6C2A6"/>`).join('')+PR.juice(120,150)+PR.cookies(200,150)+PR.water(280,150)+PR.yogurt(130,240)+PR.cheese(220,240);
 s+=kid(560,400,{s:1.05,top:PAL.g,vest:'#fff',hair:'#1F1B1A',skin:'#C98E6A',style:'bun',wave:o.wave});
 s+=`<rect x="300" y="330" width="500" height="230" rx="20" fill="#D9C7AE"/><rect x="300" y="330" width="500" height="26" rx="12" fill="#E8DAC6"/><rect x="380" y="290" width="70" height="50" rx="10" fill="${PAL.ink}"/><rect x="388" y="298" width="54" height="22" rx="4" fill="#9ED8B8"/>`;
 (o.cart||[]).forEach((id,i)=>s+=`<g transform="translate(${500+i*70} 340) scale(.75)">${PR[id](0,0)}</g>`);
 if(o.bubble)s+=`<g><rect x="420" y="70" width="320" height="86" rx="28" fill="#fff" stroke="#E4E8E1" stroke-width="2"/><path d="M560 156 l20 26 6 -26z" fill="#fff"/><text x="580" y="124" text-anchor="middle" font-size="28" font-weight="800" fill="${PAL.ink}" font-family="Nunito Sans,sans-serif">${o.bubble}</text></g>`;
 return fr(s,o.label)};

A.terminal=function(o){let s=sky('#F3EEE5')+`<rect y="380" width="${W}" height="180" fill="#D9C7AE"/>`;
 s+=`<g transform="translate(300 90)"><rect width="200" height="330" rx="30" fill="${PAL.ink}"/><rect x="18" y="24" width="164" height="96" rx="12" fill="#CFEBD9"/><text x="100" y="66" text-anchor="middle" font-size="18" font-weight="800" fill="${PAL.gd}" font-family="Nunito Sans,sans-serif">${o.top}</text><text x="100" y="102" text-anchor="middle" font-size="30" font-weight="900" fill="${PAL.gd}" font-family="Nunito Sans,sans-serif">${o.total} ₸</text>${Array.from({length:9},(_,i)=>`<rect x="${30+(i%3)*50}" y="${142+Math.floor(i/3)*50}" width="40" height="40" rx="12" fill="#3A4D46"/>`).join('')}<path d="M70 300 q30 -24 60 0 M80 312 q20 -14 40 0" stroke="#9ED8B8" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
 if(o.card)s+=tap('card',`<g class="bob" transform="${o.paid?'translate(330 250) rotate(-8)':'translate(560 300) rotate(-12)'}"><rect width="190" height="120" rx="16" fill="${PAL.g}"/><rect y="26" width="190" height="22" fill="${PAL.gd}"/><rect x="18" y="70" width="40" height="30" rx="6" fill="#F6C77D"/><text x="172" y="100" text-anchor="end" font-size="18" font-weight="900" fill="#fff" font-family="Nunito Sans,sans-serif">QADAM</text></g>${o.hint?`<rect x="300" y="90" width="200" height="330" rx="30" fill="none" stroke="#F2994A" stroke-width="6" class="glow"/>`:''}`,o.cardLabel,`<rect class="focusring" x="540" y="250" width="240" height="190" rx="24"/>`);
 if(o.paid)s+=`<circle cx="400" cy="70" r="34" fill="${PAL.g}"/><path d="M384 70 l11 11 21 -22" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 return fr(s,o.label)};

A.note=(v,sel)=>{const c={1000:['#9EC5EA','#5D93C9'],500:['#F3B996','#C2683A'],200:['#B5AAE8','#6F60C8'],100:['#A8D3B6','#246B57'],50:['#F6C77D','#B07A1E'],20:['#E4E8E1','#8A968F']}[v]||['#ddd','#999'];
  const coin=v<100;return coin?`<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" fill="${c[0]}" stroke="${c[1]}" stroke-width="4"/><circle cx="40" cy="40" r="26" fill="none" stroke="${c[1]}" stroke-width="2" opacity=".5"/><text x="40" y="48" text-anchor="middle" font-size="22" font-weight="900" fill="${c[1]}" font-family="Nunito Sans,sans-serif">${v}</text></svg>`
  :`<svg viewBox="0 0 150 80" aria-hidden="true"><rect x="2" y="2" width="146" height="76" rx="12" fill="${c[0]}" stroke="${c[1]}" stroke-width="3"/><circle cx="40" cy="40" r="20" fill="#fff" opacity=".45"/><text x="128" y="50" text-anchor="end" font-size="28" font-weight="900" fill="${c[1]}" font-family="Nunito Sans,sans-serif">${v}</text><text x="40" y="47" text-anchor="middle" font-size="20" font-weight="900" fill="${c[1]}" font-family="Nunito Sans,sans-serif">₸</text></svg>`};

A.done=function(o){let s=sky('#EAF3EC')+floor(440,'#DDEDE3');
 for(let i=0;i<14;i++){const x=60+i*52,y=60+(i*37)%140;s+=`<rect x="${x}" y="${y}" width="12" height="20" rx="4" fill="${['#E8A786','#B5AAE8','#9EC5EA','#8CC3A0','#F6C77D'][i%5]}" transform="rotate(${(i*47)%90-45} ${x} ${y})"/>`}
 s+=`<path d="M300 280 h200 l-14 200 h-172z" fill="#F7EFE2"/><path d="M340 280 q60 -70 120 0" stroke="#D6C2A6" stroke-width="12" fill="none"/>`;(o.items||[]).forEach((id,i)=>s+=`<g transform="translate(${350+i*60} 300) scale(.8)">${PR[id](0,0)}</g>`);
 s+=kid(620,470,{s:1,top:'#E8A786',hair:'#3B2A22',wave:true});return fr(s,o.label)};

/* bus scenes */
A.street=function(o){let s=sky('#E4F0F9')+`<circle cx="120" cy="90" r="40" fill="#FFF1C9"/><rect y="420" width="${W}" height="140" fill="#D9D3C7"/><rect y="400" width="${W}" height="24" fill="#EEE7DA"/><rect y="470" width="${W}" height="8" fill="#fff" opacity=".7"/>`;
 s+=`<rect x="40" y="170" width="200" height="230" rx="12" fill="#FFE3CF"/>${[0,1].map(i=>`<rect x="${70+i*80}" y="210" width="50" height="60" rx="8" fill="${PAL.glass}"/>`).join('')}`;
 const it=[['tree',`<rect x="300" y="300" width="14" height="100" rx="6" fill="${PAL.wood}"/>${sphere(307,270,50,'#8CC3A0')}`,o.n.tree],
  ['bin',`<rect x="420" y="340" width="50" height="62" rx="10" fill="#9AA59F"/><rect x="414" y="332" width="62" height="12" rx="6" fill="#7D8A84"/>`,o.n.bin],
  ['stop',`<rect x="566" y="170" width="10" height="232" rx="5" fill="#52645D"/><rect x="530" y="120" width="82" height="82" rx="22" fill="${PAL.g}"/><path d="M552 140 h38 v28 h-38z M556 178 v8 M586 178 v8" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/><rect x="620" y="300" width="130" height="16" rx="8" fill="${PAL.wood}"/><rect x="630" y="316" width="8" height="84" fill="#7D8A84"/><rect x="732" y="316" width="8" height="84" fill="#7D8A84"/>`,o.n.stop],
  ['lamp',`<rect x="476" y="150" width="8" height="252" fill="#7D8A84"/><circle cx="480" cy="146" r="14" fill="#FFF1C9"/>`,o.n.lamp]];
 it.forEach(([id,g,nm])=>{s+=tap(id,`<g class="bob">${g}</g>${o.state[id]==='hint'?`<circle cx="${id==='stop'?571:id==='tree'?307:id==='bin'?445:480}" cy="${id==='stop'?160:id==='tree'?280:id==='bin'?370:200}" r="${id==='tree'?70:56}" fill="none" stroke="#F2994A" stroke-width="6" class="glow"/>`:''}`,nm)});
 s+=kid(200,520,{s:.95,top:'#E8A786',hair:'#3B2A22'});return fr(s,o.label)};

A.busFront=function(o){let s=sky('#E4F0F9')+`<rect y="430" width="${W}" height="130" fill="#D9D3C7"/><rect y="410" width="${W}" height="24" fill="#EEE7DA"/>`;
 s+=`<g transform="translate(${o.x||0} 0)"><rect x="250" y="90" width="300" height="350" rx="40" fill="#fff"/><rect x="250" y="340" width="300" height="100" rx="30" fill="${PAL.g}"/><rect x="270" y="150" width="260" height="150" rx="20" fill="${PAL.glass}"/><rect x="290" y="165" width="50" height="120" rx="12" fill="#fff" opacity=".45"/>
 <rect x="320" y="104" width="160" height="40" rx="12" fill="${PAL.ink}"/><text x="400" y="134" text-anchor="middle" font-size="28" font-weight="900" fill="#FFD27A" font-family="Nunito Sans,sans-serif">${o.num}</text>
 <circle cx="300" cy="380" r="18" fill="#FFF1C9"/><circle cx="500" cy="380" r="18" fill="#FFF1C9"/><rect x="270" y="440" width="54" height="30" rx="10" fill="#33433D"/><rect x="476" y="440" width="54" height="30" rx="10" fill="#33433D"/></g>`;
 s+=kid(130,520,{s:.9,top:'#E8A786',hair:'#3B2A22'})+kid(690,520,{s:1.05,top:'#9EC5EA',hair:'#1F1B1A',skin:'#C98E6A',style:'long'});return fr(s,o.label)};

A.busSide=function(o){let s=sky('#E4F0F9')+`<rect y="440" width="${W}" height="120" fill="#D9D3C7"/><rect y="420" width="${W}" height="24" fill="#EEE7DA"/>`;
 s+=`<rect x="40" y="120" width="720" height="290" rx="36" fill="#fff"/><rect x="40" y="340" width="720" height="70" rx="30" fill="${PAL.g}"/>${[0,1,2].map(i=>`<rect x="${70+i*130}" y="160" width="110" height="110" rx="16" fill="${PAL.glass}"/>`).join('')}<rect x="640" y="160" width="100" height="110" rx="16" fill="${PAL.glass}"/>
 <circle cx="170" cy="420" r="40" fill="#33433D"/><circle cx="170" cy="420" r="16" fill="#9AA59F"/><circle cx="640" cy="420" r="40" fill="#33433D"/><circle cx="640" cy="420" r="16" fill="#9AA59F"/>`;
 s+=tap('door',`<rect x="470" y="150" width="140" height="250" rx="16" fill="${o.open?'#33433D':PAL.glass}"/>${o.open?'':`<rect x="538" y="150" width="4" height="250" fill="#fff"/>`}<rect x="470" y="150" width="140" height="250" rx="16" fill="none" stroke="${o.hint?'#F2994A':PAL.g}" stroke-width="${o.hint?6:4}" class="${o.hint?'glow':''}"/>`,o.doorLabel,`<rect class="focusring" x="460" y="140" width="160" height="270" rx="22"/>`);
 s+=kid(330,540,{s:.9,top:'#E8A786',hair:'#3B2A22'});return fr(s,o.label)};

A.validator=function(o){let s=`<rect width="${W}" height="${H}" fill="#EFF3F1"/><rect y="440" width="${W}" height="120" fill="#C9D3CE"/>${[0,1,2].map(i=>`<rect x="${40+i*260}" y="40" width="200" height="140" rx="18" fill="${PAL.glass}"/>`).join('')}<rect x="0" y="200" width="${W}" height="10" fill="#B9C5BF"/>`;
 s+=`<rect x="372" y="210" width="16" height="240" fill="#9AA59F"/><g transform="translate(300 220)"><rect width="160" height="200" rx="26" fill="${PAL.g}"/><rect x="18" y="20" width="124" height="60" rx="10" fill="${o.paid?'#9ED8B8':'#CFEBD9'}"/><text x="80" y="58" text-anchor="middle" font-size="20" font-weight="900" fill="${PAL.gd}" font-family="Nunito Sans,sans-serif">${o.paid?'✓ '+o.fare:o.fare}</text><circle cx="80" cy="140" r="34" fill="${PAL.gd}"/><path d="M62 140 q18 -16 36 0 M68 150 q12 -9 24 0" stroke="#9ED8B8" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
 const items=o.methods.map((m,i)=>tap(m.id,`<g class="bob" transform="translate(${o.paid===m.id?330:(o.methods.length>1?530:560)} ${o.paid===m.id?330:250+i*150}) rotate(${o.paid===m.id?0:-8})">${m.id==='card'?`<rect width="170" height="108" rx="16" fill="${PAL.terra}"/><rect y="24" width="170" height="20" fill="#C9805F"/><rect x="16" y="64" width="34" height="26" rx="6" fill="#F6C77D"/>`:`<rect width="110" height="130" rx="18" fill="${PAL.ink}"/><rect x="10" y="12" width="90" height="106" rx="10" fill="#fff"/><path d="M24 26h26v26h-26zM60 26h26v26h-26zM24 66h26v26h-26zM64 70h8v8h-8zM78 84h8v8h-8z" fill="${PAL.ink}"/>`}</g>`,m.name,`<rect class="focusring" x="${o.methods.length>1?520:550}" y="${236+i*150}" width="${m.id==='card'?190:130}" height="${m.id==='card'?136:156}" rx="20"/>`)).join('');
 s+=items+(o.hint?`<rect x="300" y="220" width="160" height="200" rx="26" fill="none" stroke="#F2994A" stroke-width="6" class="glow"/>`:'');return fr(s,o.label)};

A.seats=function(o){let s=`<rect width="${W}" height="${H}" fill="#EFF3F1"/><rect x="0" y="470" width="${W}" height="90" fill="#C9D3CE"/>${[0,1,2,3].map(i=>`<rect x="${20+i*200}" y="30" width="160" height="110" rx="16" fill="${PAL.glass}"/>`).join('')}`;
 o.seats.forEach((st,i)=>{const r=Math.floor(i/4),c=i%4,x=110+c*160,y=210+r*140;
  const g=`<rect x="${x-50}" y="${y}" width="100" height="90" rx="20" fill="${st==='taken'?'#B9C5BF':PAL.g}"/><rect x="${x-50}" y="${y+60}" width="100" height="40" rx="14" fill="${st==='taken'?'#A6B3AD':PAL.gd}"/>`;
  if(st==='taken')s+=`<g>${g}${kid(x,y+110,{s:.5,top:['#B5AAE8','#9EC5EA','#E8A786'][i%3],hair:['#1F1B1A','#8A5A3A','#4A3428'][i%3],skin:['#C98E6A','#F2C9A8','#E0A882'][i%3]})}</g>`;
  else s+=tap('seat'+i,`<g class="bob">${g}${st==='me'?kid(x,y+110,{s:.5,top:'#E8A786',hair:'#3B2A22'}):''}</g>${o.hint&&st==='free'?`<rect x="${x-58}" y="${y-8}" width="116" height="116" rx="24" fill="none" stroke="#F2994A" stroke-width="6" class="glow"/>`:''}`,o.free,`<rect class="focusring" x="${x-60}" y="${y-10}" width="120" height="120" rx="24"/>`)});
 return fr(s,o.label)};

A.ride=function(o){let s=`<rect width="${W}" height="${H}" fill="#EFF3F1"/><rect x="40" y="40" width="440" height="180" rx="20" fill="${PAL.glass}"/><rect x="60" y="150" width="400" height="50" rx="10" fill="#B9DCC6"/>${sphere(140,140,30,'#8CC3A0')}${sphere(380,130,36,'#9DCDAE')}`;
 s+=`<rect x="520" y="40" width="240" height="180" rx="20" fill="${PAL.ink}"/><text x="640" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#9ED8B8" font-family="Nunito Sans,sans-serif">${o.nextLbl}</text><text x="640" y="130" text-anchor="middle" font-size="30" font-weight="900" fill="#FFD27A" font-family="Nunito Sans,sans-serif">${o.next}</text>`;
 const n=o.stops.length;o.stops.forEach((st,i)=>{const x=80+i*(640/(n-1||1));s+=`${i<n-1?`<rect x="${x}" y="296" width="${640/(n-1||1)}" height="8" fill="${i<o.at?PAL.g:'#C9D3CE'}"/>`:''}<circle cx="${x}" cy="300" r="${i===o.at?18:12}" fill="${i<=o.at?PAL.g:'#fff'}" stroke="${PAL.g}" stroke-width="4"/>${st.goal?`<path d="M${x-10} 256 v-24 l20 8 -20 8" fill="#E8A786" stroke="#C2683A" stroke-width="2"/>`:''}<text x="${x}" y="350" text-anchor="middle" font-size="18" font-weight="${st.goal?900:700}" fill="${PAL.ink}" font-family="Nunito Sans,sans-serif">${st.name}</text>`});
 s+=tap('bell',`<g class="bob"><circle cx="400" cy="460" r="62" fill="${o.pressed?'#C2683A':'#E8786A'}"/><circle cx="400" cy="452" r="50" fill="${o.pressed?'#D96F5E':'#F29C86'}"/><text x="400" y="464" text-anchor="middle" font-size="26" font-weight="900" fill="#fff" font-family="Nunito Sans,sans-serif">STOP</text></g>${o.hint?`<circle cx="400" cy="460" r="74" fill="none" stroke="#F2994A" stroke-width="6" class="glow"/>`:''}`,o.bellLabel,`<circle class="focusring" cx="400" cy="460" r="76"/>`);
 return fr(s,o.label)};

/* story-step scene: building + big icon medallion */
A.storyScene=function(loc,icon,o){const b=A.building(loc).replace('<svg ','<svg x="40" y="70" width="430" height="420" ');
 return fr(`<rect width="${W}" height="${H}" fill="${o.bg||'#F1F6EF'}"/><circle cx="640" cy="230" r="150" fill="#fff"/><circle cx="640" cy="230" r="120" fill="${o.tint||PAL.sage}"/><g transform="translate(580 170) scale(5)" stroke="${PAL.gd}" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icon}</g>${b}`,o.label)};

/* moods */
A.face=k=>{const c=['#DCECFB','#E9E5FA','#DDEDE3'][k],m=['M-14 14 q14 -10 28 0','M-14 10 h28','M-16 6 q16 16 32 0'][k];
 return `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="${c}"/><circle r="38" fill="#fff" opacity=".55"/><circle cx="-14" cy="-8" r="5" fill="${PAL.ink}"/><circle cx="14" cy="-8" r="5" fill="${PAL.ink}"/><path d="${m}" stroke="${PAL.ink}" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`};

/* logo */
A.logo=()=>`<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="24" width="12" height="12" rx="4" fill="#DDEDE3"/><rect x="14" y="16" width="12" height="20" rx="4" fill="#FFE3CF"/><rect x="26" y="6" width="12" height="30" rx="4" fill="#246B57"/><circle cx="32" cy="13" r="2.4" fill="#fff"/></svg>`;

/* vignettes for landing & roles */
A.vignette=function(k){
 if(k==='profile')return `<svg viewBox="0 0 320 180" aria-hidden="true"><rect x="70" y="18" width="180" height="150" rx="22" fill="#fff"/><g transform="translate(88 34) scale(.5)">${A.avatar(0).replace(/<\/?svg[^>]*>/g,'')}</g><rect x="148" y="42" width="84" height="12" rx="6" fill="#DDEDE3"/><rect x="148" y="62" width="60" height="10" rx="5" fill="#E4E8E1"/>${[0,1,2].map(i=>`<rect x="${88+i*50}" y="104" width="42" height="42" rx="12" fill="${['#DCECFB','#FFE3CF','#E9E5FA'][i]}"/>`).join('')}<circle cx="242" cy="120" r="16" fill="#246B57"/><path d="M235 120 l5 5 9-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
 if(k==='route')return `<svg viewBox="0 0 320 180" aria-hidden="true"><rect x="50" y="16" width="220" height="150" rx="22" fill="#fff"/><path d="M84 132 C120 132 116 84 160 84 C204 84 200 44 238 44" stroke="${PAL.g}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" fill="none"/><circle cx="84" cy="132" r="15" fill="${PAL.sage}"/><path d="M78 132l4 4 8-8" stroke="${PAL.g}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="160" cy="84" r="17" fill="#F8D886"/><path d="M153 84h14M160 77v14" stroke="#7A5A10" stroke-width="3.2" stroke-linecap="round"/><circle cx="238" cy="44" r="15" fill="${PAL.lav}"/><path d="M232 46l6-8 6 8" stroke="#6F60C8" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="186" y="118" width="64" height="30" rx="10" fill="${PAL.sky}"/><path d="M196 133h22M196 140h14" stroke="#3E7CC0" stroke-width="3" stroke-linecap="round"/></svg>`;
 if(k==='practice')return `<svg viewBox="0 0 320 180" aria-hidden="true"><rect x="60" y="14" width="200" height="156" rx="24" fill="${PAL.ink}"/><rect x="70" y="24" width="180" height="136" rx="16" fill="#F7EFE2"/><rect x="84" y="104" width="152" height="8" rx="4" fill="#D6C2A6"/><g transform="translate(0 2) scale(.55)">${PR.milk(210,180)}${PR.juice(290,180)}${PR.water(370,180)}</g><circle cx="116" cy="70" r="28" fill="none" stroke="#F2994A" stroke-width="4"/><rect x="92" y="126" width="74" height="22" rx="11" fill="#246B57"/><rect x="172" y="126" width="56" height="22" rx="11" fill="#E9E5FA"/></svg>`;
 if(k==='group')return `<svg viewBox="0 0 320 180" aria-hidden="true"><rect x="20" y="120" width="280" height="40" rx="20" fill="#fff" opacity=".7"/><g transform="translate(0 -4)">${kid(80,170,{s:.62,top:'#E8A786',hair:'#3B2A22'})}${kid(130,170,{s:.42,top:PAL.g,bot:'#9EC5EA',skin:'#E0A882'})}${kid(200,170,{s:.62,top:PAL.g,vest:'#F6C77D',hair:'#1F1B1A',skin:'#C98E6A',style:'bun'})}${kid(256,170,{s:.62,top:'#9EC5EA',hair:'#8A5A3A',style:'long'})}</g></svg>`;
 if(k==='parent')return `<svg viewBox="0 0 240 150" aria-hidden="true">${kid(96,148,{s:.66,top:'#E8A786',hair:'#3B2A22',style:'long'})}${kid(150,148,{s:.44,top:PAL.g,bot:'#9EC5EA',skin:'#E0A882'})}</svg>`;
 if(k==='volunteer')return `<svg viewBox="0 0 240 150" aria-hidden="true">${kid(120,148,{s:.66,top:PAL.g,vest:'#F6C77D',hair:'#1F1B1A',skin:'#C98E6A',style:'bun',wave:true})}</svg>`;
 if(k==='coord')return `<svg viewBox="0 0 240 150" aria-hidden="true">${kid(110,148,{s:.66,top:'#8F82D9',hair:'#5A3B28',skin:'#F2C9A8'})}<g transform="translate(140 60) rotate(8)"><rect width="46" height="60" rx="8" fill="#fff" stroke="#E4E8E1" stroke-width="2"/><rect x="14" y="-6" width="18" height="10" rx="4" fill="#246B57"/><path d="M10 20h26M10 32h26M10 44h16" stroke="#C4D2CA" stroke-width="4" stroke-linecap="round"/></g></svg>`;
 return ''};
window.ART=A;
})();
