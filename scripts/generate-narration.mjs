#!/usr/bin/env node
/* QADAM — offline narration generator (Azure AI Speech, Neural TTS).
   Runs on a developer machine only. The key never reaches the browser:
   the script writes MP3 files into assets/audio/<ru|kk>/<group>/<key>.mp3 and assets/audio/index.json.

   Usage:
     node scripts/generate-narration.mjs --dry-run           # count characters, no network, no cost
     AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=westeurope node scripts/generate-narration.mjs
     node scripts/generate-narration.mjs --lang kk --only shop_ --force
     node scripts/generate-narration.mjs --index-only        # rebuild index.json from files on disk
                                                              # (also for your own human recordings)
   Env (or .env file in the project root, never committed):
     AZURE_SPEECH_KEY, AZURE_SPEECH_REGION
     QADAM_VOICE_RU  (default ru-RU-SvetlanaNeural)   QADAM_VOICE_KK (default kk-KZ-AigulNeural)
     QADAM_RATE      (default -8%)                    QADAM_PAUSE_MS (default 250)
*/
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const AUDIO=path.join(ROOT,'assets','audio');
const args=process.argv.slice(2);
const flag=n=>args.includes('--'+n);
const opt=(n,d)=>{const i=args.indexOf('--'+n);return i>=0&&args[i+1]?args[i+1]:d};

/* minimal .env loader (no dependency) */
const envFile=path.join(ROOT,'.env');
if(fs.existsSync(envFile))for(const line of fs.readFileSync(envFile,'utf8').split(/\r?\n/)){const m=line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);if(m&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^['"]|['"]$/g,'')}

/* load the manifest exactly as the browser does */
const ctx={window:{}};ctx.globalThis=ctx.window;vm.createContext(ctx);
for(const f of ['js/data.js','js/narration-manifest.js'])vm.runInContext(fs.readFileSync(path.join(ROOT,f),'utf8'),ctx,{filename:f});
const M=ctx.window.NARR_MANIFEST;
if(!M){console.error('Manifest not found');process.exit(1)}

const LANGS=opt('lang','all')==='all'?['ru','kk']:[opt('lang')];
const ONLY=opt('only','');
const VOICE={ru:process.env.QADAM_VOICE_RU||'ru-RU-SvetlanaNeural',kk:process.env.QADAM_VOICE_KK||'kk-KZ-AigulNeural'};
const RATE=process.env.QADAM_RATE||'-8%';
const PAUSE=+(process.env.QADAM_PAUSE_MS||250);
const fileOf=(l,k)=>path.join(AUDIO,l,M[k].g,k+'.mp3');

function writeIndex(){const idx={};for(const l of ['ru','kk'])idx[l]=Object.keys(M).filter(k=>fs.existsSync(fileOf(l,k))).sort();
 fs.mkdirSync(AUDIO,{recursive:true});fs.writeFileSync(path.join(AUDIO,'index.json'),JSON.stringify(idx)+'\n');
 console.log(`index.json: ru ${idx.ru.length}, kk ${idx.kk.length} of ${Object.keys(M).length} phrases`)}

if(flag('index-only')){writeIndex();process.exit(0)}

const jobs=[];for(const l of LANGS)for(const k of Object.keys(M)){if(ONLY&&!k.startsWith(ONLY))continue;if(!flag('force')&&fs.existsSync(fileOf(l,k)))continue;jobs.push({l,k,text:M[k][l]})}
const chars=jobs.reduce((a,j)=>a+j.text.length,0);
console.log(`${jobs.length} phrases to generate, ${chars} characters (${LANGS.join(', ')}). Voices: ${LANGS.map(l=>VOICE[l]).join(', ')}`);
if(flag('dry-run')){console.log('Dry run: nothing sent. Check the free monthly allowance of your Azure plan before a real run.');process.exit(0)}

const KEY=process.env.AZURE_SPEECH_KEY,REGION=process.env.AZURE_SPEECH_REGION;
if(!KEY||!REGION){console.error('Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION (environment or .env). Nothing was generated.');process.exit(1)}
if(!jobs.length){writeIndex();process.exit(0)}

const xml=s=>s.replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]));
function ssml(l,text){const lang=l==='kk'?'kk-KZ':'ru-RU';
 const body=text.split(/(?<=[.!?…])\s+/).map(xml).join(`<break time="${PAUSE}ms"/>`);
 return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${lang}"><voice name="${VOICE[l]}"><prosody rate="${RATE}">${body}</prosody></voice></speak>`}
async function token(){const r=await fetch(`https://${REGION}.api.cognitive.microsoft.com/sts/v1.0/issueToken`,{method:'POST',headers:{'Ocp-Apim-Subscription-Key':KEY,'Content-Length':'0'}});
 if(!r.ok)throw new Error(`Token request failed: ${r.status} ${await r.text()}`);return r.text()}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

let tok=await token(),tokAt=Date.now(),done=0;
for(const j of jobs){
 if(Date.now()-tokAt>8*60*1000){tok=await token();tokAt=Date.now()}
 for(let attempt=1;;attempt++){
  const r=await fetch(`https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`,{method:'POST',headers:{'Authorization':'Bearer '+tok,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3','User-Agent':'qadam-narration'},body:ssml(j.l,j.text)});
  if(r.ok){const buf=Buffer.from(await r.arrayBuffer());if(buf.length<500)throw new Error(`Suspiciously small audio for ${j.k}`);const f=fileOf(j.l,j.k);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,buf);done++;process.stdout.write(`\r${done}/${jobs.length} ${j.l}/${j.k}            `);break}
  if((r.status===429||r.status>=500)&&attempt<5){await sleep(1000*attempt*attempt);continue}
  throw new Error(`Synthesis failed for ${j.l}/${j.k}: ${r.status} ${await r.text()}`)}
 await sleep(120)}
console.log('');writeIndex();
