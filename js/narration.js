/* QADAM narration
   Layer 1: prerecorded files  assets/audio/<ru|kk>/<group>/<key>.mp3  (listed in assets/audio/index.json)
   Layer 2: the same files, produced offline by scripts/generate-narration.mjs (neural TTS, no keys in the browser)
   Layer 3: Web Speech API fallback with careful voice choice, short phrases and pauses.
   One voice at a time: every new say() cancels the previous one. */
window.NARR=(function(){
const M=window.NARR_MANIFEST||{};
const KEY='qadam.narr.v1';
const syn=('speechSynthesis' in window)?window.speechSynthesis:null;
let P={auto:true,vol:1,voice:{ru:'',kk:''}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)P={...P,...s,voice:{...P.voice,...(s.voice||{})}}}catch(_){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(_){}};
let lang='ru',rate=.9,mute=false;
let files=null;             // Set("ru/key") of prerecorded files
let job=0,audio=null,last=null,paused=false,speaking=false;
const subs=new Set();
const emit=()=>subs.forEach(f=>{try{f({speaking,paused})}catch(_){}});

/* ---------- prerecorded files index ---------- */
const filesReady=fetch('assets/audio/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>{files=new Set();for(const l of ['ru','kk'])(j[l]||[]).forEach(k=>files.add(l+'/'+k));return files});

/* ---------- voices ---------- */
let VS=[];
const loadV=()=>{VS=syn?syn.getVoices():[]};
if(syn){loadV();try{syn.addEventListener('voiceschanged',()=>{loadV();emit()})}catch(_){syn.onvoiceschanged=()=>{loadV();emit()}}}
const voicesReady=()=>new Promise(res=>{if(!syn||VS.length)return res(VS);let n=0;const t=setInterval(()=>{loadV();if(VS.length||++n>15){clearInterval(t);res(VS)}},100)});
const tagOf=v=>String(v.lang||'').toLowerCase().replace('_','-');
const isLang=(v,l)=>{const t=tagOf(v);return t===l||t.startsWith(l+'-')};
const GOOD=/(natural|neural|premium|enhanced|online|milena|yuri|katya|svetlana|dariya|dmitry|aigul|daulet|google)/i;
const BAD=/(compact|eloquence|espeak)/i;
function score(v){let s=0;const n=v.name||'';if(GOOD.test(n))s+=40;if(/(natural|neural|premium|enhanced)/i.test(n))s+=30;if(BAD.test(n))s-=40;if(v.localService)s+=5;if(v.default)s+=2;return s}
function voicesFor(l){l=l||lang;return VS.filter(v=>isLang(v,l)).sort((a,b)=>score(b)-score(a))}
function pick(l){const list=voicesFor(l);if(!list.length)return null;const want=P.voice[l];return (want&&list.find(v=>v.name===want))||list[0]}

/* ---------- text helpers ---------- */
function resolve(it){if(it&&typeof it==='object')return it;const m=M[it];if(m)return{key:it,text:m[lang]};return{text:String(it||'')}}
function chunks(t){t=String(t).replace(/\s+/g,' ').trim();if(!t)return[];
 const out=[];t.split(/(?<=[.!?…])\s+/).forEach(s=>{if(s.length<=70)return out.push(s);s.split(/(?<=[,:;])\s+|\s+—\s+/).forEach(p=>p&&out.push(p))});return out}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- players ---------- */
function playFile(url,my){return new Promise(res=>{const a=new Audio(url);audio=a;a.volume=P.vol;a.preload='auto';
 a.onended=()=>res('ok');a.onerror=()=>res('err');const p=a.play();if(p&&p.catch)p.catch(()=>res('blocked'))}).then(r=>{if(audio&&my===job)audio=null;return r})}
function speakOne(t,v){return new Promise(res=>{const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=Math.min(1.1,Math.max(.6,rate));u.pitch=1;u.volume=P.vol;
 let done=false;const fin=()=>{if(!done){done=true;res()}};u.onend=fin;u.onerror=fin;
 setTimeout(fin,Math.max(4000,t.length*160/u.rate)); // Safari sometimes never fires onend
 syn.speak(u)})}

async function run(items,my){
 for(const it of items){if(my!==job)return;
  const r=resolve(it);if(!r.text)continue;
  if(r.key){await filesReady;if(my!==job)return;
   const m=M[r.key];if(files.has(lang+'/'+r.key)&&m){const res=await playFile(`assets/audio/${lang}/${m.g}/${r.key}.mp3`,my);if(res==='ok'){await wait(160);continue}if(my!==job)return}}
  if(!syn){status.novoice=true;continue}
  await voicesReady();if(my!==job)return;
  const v=(r.voiceName&&voicesFor(lang).find(x=>x.name===r.voiceName))||pick(lang);if(!v){status.novoice=true;emit();continue}   /* never substitute another language */
  for(const c of chunks(r.text)){if(my!==job)return;while(paused&&my===job)await wait(150);await speakOne(c,v);await wait(220)}
 }
}
const status={novoice:false};

/* ---------- public ---------- */
function stop(){job++;paused=false;if(audio){try{audio.pause()}catch(_){}audio=null}if(syn)try{syn.cancel()}catch(_){}if(speaking){speaking=false;emit()}}
function say(items,opt){opt=opt||{};items=[].concat(items).filter(Boolean);if(!items.length)return Promise.resolve();
 last=items;stop();if(mute)return Promise.resolve();if(opt.auto&&!P.auto)return Promise.resolve();
 const my=job;speaking=true;emit();
 return run(items,my).finally(()=>{if(my===job){speaking=false;emit()}})}
function pause(){paused=true;if(audio)try{audio.pause()}catch(_){}if(syn)try{syn.cancel()}catch(_){}speaking=false;emit()}
function resume(){paused=false}
function replay(){if(last)return say(last)}
function text(key,l){const m=M[key];return m?m[l||lang]:''}
function configure(o){if(o.lang)lang=o.lang==='kz'?'kk':o.lang;if(o.rate)rate=o.rate;if('mute' in o){mute=!!o.mute;if(mute)stop()}}
function set(k,v){if(k==='voice'){P.voice={...P.voice,[lang]:v}}else P[k]=v;save();if(k==='vol'&&audio)audio.volume=v;emit()}
function info(l){l=l||lang;const v=pick(l);let n=0;if(files)files.forEach(x=>{if(x.startsWith(l+'/'))n++});
 return{voice:v?v.name:null,voices:voicesFor(l).map(x=>({name:x.name,lang:x.lang,local:x.localService})),files:n,total:Object.keys(M).length,hasSpeech:!!syn}}
function preview(name){return say([{text:text('fb_voice_test'),voiceName:name}])}
function on(f){subs.add(f);return()=>subs.delete(f)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
return{say,stop,pause,resume,replay,text,configure,set,get prefs(){return P},info,voicesReady,filesReady,preview,on,get speaking(){return speaking},get lang(){return lang}};
})();
