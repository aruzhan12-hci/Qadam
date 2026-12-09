/* QADAM child lesson mode: immersive full-screen lessons (shop, bus, social stories).
   Scenes: js/scenes.js + js/stories.js · Voice: js/narration.js · Guide: js/mascot.js (Qanat).
   Session records keep the v2 shape {stages:[{id,done,helps,retries,breaks,skipped}],mood,...}. */
window.SIM=(function(){
const D=window.DATA,SC=window.SCN,N=window.NARR,Q=window.QANAT,SA=window.STORYART;
const PRICES={milk:450,kefir:520,juice:600,water:150,yogurt:300,cheese:900,bread:180,baguette:250,bun:120,cookies:400,apples:380};
const PN={milk:['Молоко','Сүт'],kefir:['Кефир','Айран'],juice:['Сок','Шырын'],water:['Вода','Су'],yogurt:['Йогурт','Йогурт'],cheese:['Сыр','Ірімшік'],bread:['Хлеб','Нан'],baguette:['Багет','Багет'],bun:['Булочка','Тоқаш'],cookies:['Печенье','Печенье'],apples:['Яблоки','Алма']};
let R=null,root=null,ctx=null,breathT=null,unsub=null,dragS=null;
const T=(ru,kz)=>ctx.lang==='kz'?kz:ru;
const tr=p=>p[ctx.lang==='kz'?1:0];
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${window.ICONS[n]||''}</svg>`;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pn=id=>tr(PN[id]);
const money=v=>v.toLocaleString('ru-RU').replace(/\s/g,' ')+' ₸';
const names=ids=>Object.fromEntries(ids.map(i=>[i,pn(i)]));
/* a "line" is a manifest key, {text}, or an array of them */
const txt=x=>Array.isArray(x)?x.map(txt).join(' '):x&&typeof x==='object'?x.text:(N.text(x)||String(x||''));
const say=(x,auto)=>{if(!R||!R.voice)return;N.say([].concat(x).map(k=>typeof k==='string'&&!N.text(k)?{text:k}:k),{auto})};
const detail=()=>ctx.a11y.calm?0:(ctx.a11y.detail??1);
const dctx=extra=>({d:detail(),...extra});

/* ---------- shop ---------- */
function shopStages(lv,opt){
 const list=lv===3?['milk','bread','water']:['milk','bread'];
 const cap=a=>(opt.simple||ctx.a11y.calm)?a.slice(0,3):a;
 const shelves={
  milk:cap(lv===1?['juice','milk','water']:lv===2?['kefir','milk','juice','yogurt','water']:['kefir','juice','milk','yogurt','water','cheese','cookies','apples']),
  bread:cap(lv===1?['cookies','bread','apples']:lv===2?['bun','bread','cookies','apples','cheese']:['bun','baguette','cookies','bread','apples','juice','cheese','yogurt']),
  water:cap(['juice','water','kefir','milk','yogurt'])};
 const ok={milk:['milk'],bread:lv===3?['bread','baguette']:['bread'],water:['water']};
 if(!shelves.milk.includes('milk'))shelves.milk[0]='milk';if(!shelves.bread.includes('bread'))shelves.bread[0]='bread';
 const S=[];
 S.push({id:'enter',tr:{type:'zoom',origin:'50% 58%'},name:['Вход в магазин','Дүкенге кіру'],cue:'door-open',h:()=>'shop_enter_01',sub:()=>lv>1?'shop_enter_sub':null,
  scene:r=>SC.shopExterior(dctx({open:r.ok,hint:r.hint,kid:true,label:T('Магазин снаружи','Дүкеннің сырты')})),
  tap:(r,id)=>id==='door'?{ok:'shop_enter_ok',anim:{sel:'.doors',cls:'open',ms:650}}:id==='cart'?{retry:'shop_enter_cart'}:null,
  help:r=>{r.hint=true;return 'shop_enter_hint'}});
 S.push({id:'list',tr:{type:'slide'},name:['Список покупок','Сатып алу тізімі'],cue:'clipboard-list',h:()=>'shop_list_01',sub:()=>null,
  scene:r=>SC.shoppingList(list,dctx({seen:r.seen||[],last:r.last,names:names(list),hint:r.hint,label:T('Список покупок','Сатып алу тізімі')})),
  tap:(r,id)=>{if(!list.includes(id))return null;r.seen=r.seen||[];if(!r.seen.includes(id)){r.seen.push(id);r.last=id}return r.seen.length===list.length?{ok:'shop_list_ok'}:{info:true,say:'name_'+id}},
  help:r=>{r.hint=true;return 'shop_list_hint'},keepOpen:true});
 const find=(id)=>({id,tr:{type:'pan'},name:{milk:['Найти молоко','Сүтті табу'],bread:['Найти хлеб','Нанды табу'],water:['Найти воду','Суды табу']}[id],cueProd:id,
  h:()=>'shop_find_'+id+'_01',sub:()=>lv>1||id!=='bread'?'shop_find_'+id+'_sub':null,
  scene:r=>{const st={};shelves[id].forEach(p=>{if(r.hint&&ok[id].includes(p))st[p]='hint'});
   return SC.shelf(shelves[id].map(p=>({id:p,name:pn(p),price:PRICES[p]})),dctx({state:st,prices:lv===3,cart:R.cart,taken:r.ok?R.cart:[],sign:id==='bread'?T('Хлеб и выпечка','Нан және тоқаш'):T('Молоко и напитки','Сүт және сусындар'),label:T('Полка с товарами. Нажми на товар или перетащи его в корзину.','Тауар сөресі. Тауарды бас немесе себетке сүйре.')}))},
  tap:(r,t)=>{if(t==='basket')return r.ok?null:{info:true,say:'shop_drag_tip'};if(!shelves[id].includes(t))return null;
   if(ok[id].includes(t)){R.cart.push(t);return{ok:'shop_find_'+id+'_ok',anim:{fly:t,ms:620}}}
   r.wrong=(r.wrong||0)+1;if(r.wrong>=2)r.hint=true;return{retry:['is_'+t,'shop_lookfor_'+id],nudge:t}},
  help:r=>{r.hint=true;return 'shop_find_'+id+'_hint'}});
 S.push(find('milk'));S.push(find('bread'));if(lv===3)S.push(find('water'));S.list=list;
 S.push({id:'basket',tr:{type:'slide'},name:['Проверить корзину','Себетті тексеру'],cue:'shopping-basket',h:()=>'shop_basket_01',sub:()=>null,
  pre:()=>{list.forEach(p=>{const alt=p==='bread'?['bread','baguette']:[p];if(!R.cart.some(x=>alt.includes(x)))R.cart.push(p)})},
  scene:r=>SC.basketCheck(R.cart,dctx({checked:r.chk||[],names:names(R.cart),hint:r.hint,label:T('Корзина с покупками','Сатып алынғандар салынған себет')})),
  tap:(r,id)=>{if(!R.cart.includes(id))return null;r.chk=r.chk||[];if(!r.chk.includes(id))r.chk.push(id);return r.chk.length===R.cart.length?{ok:'shop_basket_ok'}:{info:true,say:'is_'+id}},
  help:r=>{r.hint=true;return 'shop_basket_hint'},keepOpen:true});
 S.push({id:'checkout',tr:{type:'zoom',origin:'56% 42%'},name:['Найти кассу','Кассаны табу'],cue:'shopping-cart',h:()=>'shop_checkout_01',sub:()=>lv>1?'shop_checkout_sub':null,
  scene:r=>SC.storeInterior(dctx({hint:r.hint||(lv===1&&r.wrong),kid:true,label:T('Зал магазина','Дүкен залы')})),
  tap:(r,id)=>id==='cash'?{ok:'shop_checkout_ok'}:id==='aisle'?(r.wrong=1,{retry:'shop_checkout_aisle'}):id==='exit'?(r.wrong=1,{retry:'shop_checkout_exit'}):null,
  help:r=>{r.hint=true;return 'shop_checkout_hint'}});
 const ph=[{id:'hello',good:true,icon:'message-circle',t:['Сказать «Здравствуйте!»','«Сәлеметсіз бе!» деу']},{id:'wave',good:true,icon:'hand',t:['Помахать рукой','Қол бұлғау']},{id:'card',good:true,icon:'id-card',t:['Показать карточку','Карточка көрсету']},{id:'give',good:false,icon:'circle-x',t:['Сказать «Дай!»','«Бер!» деу'],why:'shop_hello_give'},{id:'away',good:false,icon:'arrow-left',t:['Отвернуться','Теріс қарау'],why:'shop_hello_away'}];
 const opts=lv===1?['hello','wave','card']:lv===2?['hello','give','wave','card']:['hello','give','wave','away','card'];
 S.push({id:'phrase',tr:{type:'pan'},name:['Поздороваться','Амандасу'],cue:'message-circle',h:()=>'shop_hello_01',sub:()=>'shop_hello_sub',
  scene:r=>{const f=!r._seen;r._seen=1;return SC.cashierScene(dctx({first:f,cart:R.cart,choice:r.ok?r.choice:null,ok:r.ok,label:T('Касса и кассир','Касса және кассир')}))},
  extra:r=>`<div class="opts" role="group" aria-label="${T('Как поздороваться','Қалай амандасу')}">${opts.map(o=>{const p=ph.find(x=>x.id===o);return `<button class="opt ${r.choice===o?(p.good?'good':'soft'):''}" data-act="ph" data-v="${o}"><span class="opt-ic">${ic(p.icon)}</span><span>${tr(p.t)}</span></button>`}).join('')}</div>`,
  act:(r,a,v)=>{if(a!=='ph')return null;const p=ph.find(x=>x.id===v);if(!p)return null;r.choice=v;if(p.good)return{ok:'shop_hello_ok',pre:v==='hello'?['shop_hello_say']:null,milestone:'phrase'};return{retry:p.why}},
  help:()=>'shop_hello_hint'});
 S.push({id:'pay',name:['Оплатить покупку','Төлеу'],cue:'credit-card',
  h:r=>lv===3&&!r.method?'shop_pay_choose':(lv===1||r.method==='card')?'shop_pay_card_01':'shop_pay_cash_01',
  sub:()=>({text:T('К оплате: ','Төлеуге: ')+money(R.total())}),
  pre:r=>{if(lv===1)r.method='card';if(lv===2)r.method='cash'},
  scene:r=>SC.payment(dctx({total:R.total(),card:r.method==='card'||!r.method,cash:r.method==='cash',paid:r.ok,given:r.given||[],hint:r.hint,change:r.change,cart:R.cart,names:names(R.cart),prices:PRICES,label:T('Учебная оплата на кассе','Кассадағы оқу төлемі')})),
  extra:r=>{if(r.ok)return r.change?`<div class="calc"><span>${T('Сдача','Қайтарым')}</span><b>${money(r.change)}</b></div>`:'';
   if(lv===3&&!r.method)return `<div class="opts two"><button class="opt" data-act="method" data-v="card"><span class="opt-ic">${ic('credit-card')}</span><span>${T('Картой','Картамен')}</span></button><button class="opt" data-act="method" data-v="cash"><span class="opt-ic">${ic('banknote')}</span><span>${T('Наличными','Қолма-қол')}</span></button></div>`;
   if(r.method!=='cash')return '';
   const notes=lv===2?[100,200,500,1000]:[20,50,100,200,500,1000];const g=r.given||[],sum=g.reduce((a,b)=>a+b,0),tot=R.total(),pct=Math.min(100,Math.round(sum/tot*100));
   return `<div class="money" role="group" aria-label="${T('Купюры','Купюралар')}">${notes.map(v=>`<button data-act="note" data-v="${v}" aria-label="${v} ₸">${SC.note(v)}</button>`).join('')}</div>
   <div class="calc" aria-live="polite"><div class="calc-row"><span>${T('Нужно','Керек')}</span><b>${money(tot)}</b></div><div class="calc-bar"><i style="width:${pct}%"></i></div><div class="calc-row"><span>${T('Ты даёшь','Сен бересің')}</span><b>${money(sum)}</b></div>${sum>tot?`<div class="calc-row soft"><span>${T('Сдача будет','Қайтарым болады')}</span><b>${money(sum-tot)}</b></div>`:''}</div>
   <div class="row"><button class="lbtn primary" data-act="paycash" ${sum<tot?'aria-disabled="true"':''}>${ic('banknote')}${T('Отдать кассиру','Кассирге беру')}</button><button class="lbtn" data-act="reset">${ic('rotate-ccw')}${T('Забрать','Қайтып алу')}</button></div>`},
  tap:(r,id)=>{if(id==='card'&&r.method!=='cash'){r.method='card';return{ok:'shop_pay_ok',anim:{sel:'.pay-card',cls:'go',ms:520},milestone:'pay'}}return null},
  act:(r,a,v)=>{if(a==='method'){r.method=v;return{info:true,say:v==='card'?'shop_pay_card_01':'shop_pay_cash_01'}}
   if(a==='note'){r.given=(r.given||[]).concat(+v);return{info:true,quiet:true}}if(a==='reset'){r.given=[];return{info:true,quiet:true}}
   if(a==='paycash'){const sum=(r.given||[]).reduce((x,y)=>x+y,0);if(sum<R.total())return{retry:'shop_pay_more'};r.change=sum-R.total();
    return{ok:'shop_pay_ok',extraSay:r.change?{text:T('Сдача — ','Қайтарым — ')+money(r.change)+'.'}:null,milestone:'pay'}}return null},
  help:r=>{r.hint=true;return r.method==='cash'?'shop_pay_hint_cash':'shop_pay_hint_card'}});
 return S;
}

/* ---------- bus ---------- */
function busStages(lv){
 const buses=lv===1?[12]:lv===2?[7,12]:[21,3,12];
 const stopIds=lv===1?['school','park']:lv===2?['market','school','park']:['market','school','clinic','park'];
 const SN={market:['Рынок','Базар'],school:['Школа','Мектеп'],clinic:['Поликлиника','Емхана'],park:['Парк','Саябақ']};
 const S=[];
 S.push({id:'stop',name:['Найти остановку','Аялдаманы табу'],cue:'bus',h:()=>'bus_stop_01',sub:()=>lv>1?'bus_stop_sub':null,
  scene:r=>SC.busStreet(dctx({state:{stop:r.hint?'hint':''},kid:true,label:T('Улица города','Қала көшесі')})),
  tap:(r,id)=>id==='stop'?{ok:'bus_stop_ok'}:['tree','bin','lamp'].includes(id)?(r.wrong=(r.wrong||0)+1,r.wrong>=2&&(r.hint=true),{retry:'bus_stop_'+id}):null,
  help:r=>{r.hint=true;return 'bus_stop_hint'}});
 S.push({id:'wait',tr:{type:'pan'},name:['Узнать свой автобус','Өз автобусыңды тану'],cue:'bus',h:()=>'bus_route_01',sub:()=>'bus_route_sub',
  pre:r=>{r.k=r.k||0;r.fresh=true},
  scene:r=>SC.busFront(dctx({num:buses[Math.min(r.k,buses.length-1)],dest:buses[Math.min(r.k,buses.length-1)]===12?tr(SN.park):T('Рынок','Базар'),kid:true,label:T('Автобус подъехал к остановке','Автобус аялдамаға келді')})),
  extra:r=>r.ok?'':`<div class="opts${lv>1?' two':''}"><button class="opt" data-act="bus" data-v="yes"><span class="opt-ic">${ic('check')}</span><span>${T('Это мой автобус','Бұл менің автобусым')}</span></button>${lv>1?`<button class="opt" data-act="bus" data-v="no"><span class="opt-ic">${ic('hourglass')}</span><span>${T('Не мой, ждём','Менікі емес, күтеміз')}</span></button>`:''}</div>`,
  act:(r,_,a)=>{const n=buses[r.k];if(a==='yes')return n===12?{ok:'bus_route_ok'}:{retry:'bus_not_'+n};
   if(a==='no'){if(n===12)return{retry:'bus_route_look'};r.k++;r.fresh=true;return{info:true,say:'bus_route_wait'}}return null},
  help:()=>'bus_route_hint'});
 S.push({id:'board',tr:{type:'zoom',origin:'80% 60%'},name:['Зайти в автобус','Автобусқа міну'],cue:'door-open',h:()=>'bus_board_01',sub:()=>null,
  scene:r=>SC.busSide(dctx({hint:r.hint,kid:true,label:T('Автобус с открытой дверью','Есігі ашық автобус')})),
  tap:(r,id)=>id==='door'?{ok:'bus_board_ok'}:null,help:r=>{r.hint=true;return 'bus_board_hint'}});
 const methods=lv===3?['card','qr']:['card'];
 S.push({id:'fare',tr:{type:'zoom',origin:'50% 55%'},name:['Оплатить проезд','Жолақы төлеу'],cue:'nfc',h:()=>'bus_fare_01',sub:()=>lv===3?'bus_fare_qr':({text:T('Учебный проезд: 100 ₸','Оқу жолақысы: 100 ₸')}),
  scene:r=>SC.validator(dctx({methods,paid:r.paid,hint:r.hint,label:T('Валидатор в автобусе','Автобустағы валидатор')})),
  tap:(r,id)=>methods.includes(id)&&!r.paid?(r.paid=id,{ok:'bus_fare_ok',milestone:'fare'}):null,help:r=>{r.hint=true;return 'bus_fare_hint'}});
 const seats=lv===1?['taken','free','taken','free']:['taken','free','taken','taken','free','taken','taken','free'];
 S.push({id:'seat',tr:{type:'pan'},name:['Найти место','Орын табу'],cue:'armchair',h:()=>'bus_seat_01',sub:()=>lv>1?'bus_seat_sub':null,
  scene:r=>SC.seats(dctx({seats:seats.map((s,i)=>r.sat===i?'me':s),hint:r.hint,label:T('Салон автобуса','Автобус салоны')})),
  tap:(r,id)=>/^seat\d+$/.test(id)&&r.sat==null?(r.sat=+id.slice(4),{ok:'bus_seat_ok'}):null,help:r=>{r.hint=true;return 'bus_seat_hint'}});
 S.push({id:'ride',tr:{type:'slide'},name:['Нажать STOP','STOP басу'],cue:'circle-stop',h:()=>'bus_ride_01',sub:()=>'bus_ride_sub',
  pre:r=>{r.at=r.at||0},
  scene:r=>SC.ride(dctx({stops:stopIds.map((s,i)=>({name:tr(SN[s]),goal:i===stopIds.length-1})),at:r.at,next:tr(SN[stopIds[Math.min(r.at+1,stopIds.length-1)]]),pressed:r.ok,hint:r.hint,moving:detail()>0,label:T('Внутри автобуса, табло и кнопка STOP','Автобус ішінде, табло және STOP түймесі')})),
  extra:r=>r.ok||r.at+1>=stopIds.length-1?'':`<button class="lbtn wide" data-act="go">${ic('arrow-right')}${T('Едем дальше','Әрі қарай')}</button>`,
  tap:(r,id)=>{if(id!=='bell'||r.ok)return null;if(r.at+1===stopIds.length-1)return{ok:'bus_ride_ok',milestone:'bell'};return{retry:'bus_ride_hint_go'}},
  act:(r,a)=>{if(a==='go'){r.at++;return{info:true,say:'bus_next_'+stopIds[r.at+1]}}return null},
  help:r=>{if(r.at+1===stopIds.length-1){r.hint=true;return 'bus_ride_hint_now'}return 'bus_ride_hint_go'}});
 S.push({id:'exit',tr:{type:'zoom',origin:'20% 60%'},name:['Выйти','Түсу'],cue:'door-open',h:()=>'bus_exit_01',sub:()=>null,
  scene:r=>SC.busSide(dctx({park:true,hint:r.hint,kid:true,label:T('Остановка «Парк»','«Саябақ» аялдамасы')})),
  tap:(r,id)=>id==='door'?{ok:'bus_exit_ok'}:null,help:r=>{r.hint=true;return 'bus_exit_hint'}});
 return S;
}

/* ---------- social stories ---------- */
function storyStages(loc,lv,child){
 const steps=D.STORY[loc],art=SA[loc]||[];
 const prep=s=>{const hit=s.tags.find(t=>(child.hard||[]).includes(t));if(!hit)return null;const h=D.TAGHELP[hit].find(x=>(child.helps||[]).includes(x))||D.TAGHELP[hit][0];return{t:hit,h}};
 const S=steps.map((s,i)=>({id:'s'+i,name:s.w,cue:s.icon,storyIdx:i,
  h:()=>'story_'+loc+'_'+i,sub:()=>'story_'+loc+'_'+i+'_do',
  scene:r=>art[i]?art[i].art(dctx({ok:r.ok,hint:r.hint,label:tr(s.w)})):'',
  extra:r=>{const p=prep(s);return p?`<div class="feel">${ic(D.HARD[p.t].icon)}<span><b>${tr(D.HARD[p.t].c)}</b> — ${T('я могу ','мен ')}${tr(D.HELPS[p.h].a)}.</span><span class="feel-ic">${ic(D.HELPS[p.h].icon)}</span></div>`:''},
  tap:(r,id)=>id==='go'&&!r.ok?{ok:i===steps.length-1?'story_end':'story_ok'}:null,
  help:r=>{r.hint=true;return 'story_'+loc+'_'+i+'_do'}}));
 const tags=[...new Set(steps.flatMap(s=>s.tags))].filter(t=>(child.hard||[]).includes(t));
 if(tags.length){const t=tags[0];const opts=[...new Set([...(child.helps||[]),...D.TAGHELP[t]])].filter(h=>D.HELPS[h]).slice(0,lv===1?2:3);
  S.push({id:'plan',name:['Мой план','Менің жоспарым'],cue:D.HARD[t].icon,h:()=>'plan_q_'+t,sub:()=>'story_plan_sub',
   scene:r=>planArt(t,r.choice),
   extra:r=>`<div class="opts">${opts.map(o=>`<button class="opt ${r.choice===o?'good':''}" data-act="plan" data-v="${o}"><span class="opt-ic">${ic(D.HELPS[o].icon)}</span><span>${tr(D.HELPS[o].n)}</span></button>`).join('')}</div>`,
   act:(r,a,v)=>{if(a!=='plan'||!D.HELPS[v])return null;r.choice=v;return{ok:'story_plan_ok',pre:['plan_a_'+v],plan:v}}})}
 return S;
}
function planArt(t,choice){const H=D.HARD[t];
 return SC.frame(`<rect width="800" height="560" fill="#FAF8F2"/><circle cx="400" cy="250" r="220" fill="#DDF2E8" opacity=".6"/>
  <g transform="translate(250 230)"><circle r="96" fill="#fff" stroke="#FADAC8" stroke-width="10"/>${SC.icon(H.icon,0,0,90,'#C2683A',2)}</g>
  ${SC.icon('arrow-right',400,230,48,'#9AA19D',2.4)}
  <g transform="translate(550 230)"><circle r="96" fill="#fff" stroke="${choice?'#287A65':'#E5E1D6'}" stroke-width="10" ${choice?'':'stroke-dasharray="14 12"'}/>${choice?SC.icon(D.HELPS[choice].icon,0,0,90,'#1F604F',2):SC.txt(0,18,'?',64,{c:'#9AA19D'})}</g>
  ${SC.hero(400,540,{face:choice?'smile':'calm'})}`,tr(H.n),'#FAF8F2','#FAF8F2')}

/* ---------- engine ---------- */
function start(o){if(R){if(!R.saved&&R.rec.some(r=>r.done||r.skipped||r.breaks))ctx.onSave(record(null,false));teardown();R=null}
 ctx={...o,a11y:{...o.a11y}};SC.setLang(ctx.lang);N.configure({lang:ctx.lang,rate:ctx.a11y.rate||.9,mute:!!ctx.a11y.mute});
 const lv=o.level,loc=o.loc;
 const stages=loc==='shop'?shopStages(lv,o.opt||{}):loc==='bus'?busStages(lv):storyStages(loc,lv,o.child);
 R={loc,lv,stages,i:0,cart:[],st:{},rec:stages.map(s=>({id:s.id,name:s.name,done:false,helps:0,retries:0,breaks:0,skipped:false})),started:Date.now(),milestones:[],plan:null,voice:!ctx.a11y.mute,mood:'welcome',msg:null,list:stages.list||null,trans:null,
  total(){return this.cart.reduce((a,p)=>a+(PRICES[p]||0),0)}};
 root=document.createElement('div');root.className='lesson';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',T('Занятие','Сабақ'));
 applyMode();document.body.appendChild(root);document.body.style.overflow='hidden';
 root.addEventListener('click',onClick);root.addEventListener('keydown',onKey);root.addEventListener('pointerdown',onDown);
 window.addEventListener('pagehide',onHide);
 unsub=N.on(s=>{const m=root&&root.querySelector('.l-mascot');if(m)m.classList.toggle('talk',!!s.speaking)});
 if(o.pre&&o.pre.length)prestart();else stage(true);
}
function applyMode(){root.classList.toggle('calm-mode',!!ctx.a11y.calm);root.classList.toggle('no-mascot',ctx.a11y.mascot===false);root.dataset.detail=detail()}
function cur(){return R.stages[R.i]}
function st(){const s=cur();return R.st[s.id]||(R.st[s.id]={})}
function mascot(state,cls){if(ctx.a11y.mascot===false)return '';return `<div class="l-mascot ${cls||''}" aria-hidden="true">${Q.svg(state,{still:!motionOK()})}</div>`}
function motionOK(){return !ctx.a11y.rm&&!ctx.a11y.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
function prestart(){R.mood='welcome';shell();
 const html=SC.frame(`<rect width="800" height="560" fill="#FAF8F2"/><circle cx="400" cy="260" r="220" fill="#DDF2E8" opacity=".6"/>${ctx.pre.map((h,i)=>`<g transform="translate(${400+(i-(ctx.pre.length-1)/2)*220} 250)"><circle r="90" fill="#fff" stroke="#F9D98A" stroke-width="8"/>${SC.icon(D.HELPS[h].icon,0,0,84,'#1F604F',2)}</g>`).join('')}${SC.hero(400,540,{pose:'hold'})}`,T('Что взять с собой','Өзіңмен не алу керек'),'#FAF8F2','#FAF8F2');
 paint(true,html,'pre',`<div class="l-bubble"><p class="l-say" id="instr" tabindex="-1">${esc(txt('fb_pre'))}</p><div class="l-chips">${ctx.pre.map(h=>`<span class="chip-help">${ic(D.HELPS[h].icon)}${tr(D.HELPS[h].n)}</span>`).join('')}</div></div>`,
 `<div class="l-ctrl solo"><button class="lbtn primary big" data-a="begin">${ic('play')}<span>${T('Начать','Бастау')}</span></button></div>`);
 say(['fb_hello','fb_pre'],true);root.querySelector('[data-a=begin]').focus()}
function stage(speak){const s=cur(),r=st();if(s.pre&&!r._pre){s.pre(r);r._pre=1}R.msg=null;R.mood=R.i===0?'welcome':'encourage';render();
 if(speak){const sub=s.sub&&s.sub(r);say([s.h(r)].concat(sub&&!ctx.a11y.calm?[sub]:[]),true)}}
function top(pre){const n=R.stages.length,c=cur();
 const step=pre?T('Подготовка','Дайындық'):R.done?T('Готово!','Дайын!'):`${T('Шаг','Қадам')} ${R.i+1} ${T('из','/')} ${n} · ${esc(tr(c.name))}`;
 return `<header class="l-top"><button class="l-ic" data-a="exit" aria-label="${T('Выйти из занятия','Сабақтан шығу')}">${ic('x')}</button>
 <div class="l-title"><b>${esc(tr(D.LOCS[R.loc].name))}</b><span>${step}</span></div>
 <ol class="l-path" aria-label="${T('Шаги занятия','Сабақ қадамдары')}">${R.stages.map((x,i)=>{const r=R.st[x.id]||{},done=R.done||i<R.i||(i===R.i&&r.ok),c=pre||R.done?(done?'done':''):i===R.i?'cur':done?'done':'';return `<li class="${c}" ${i===R.i&&!pre&&!R.done?'aria-current="step"':''}><span class="sr">${T('Шаг','Қадам')} ${i+1}: ${esc(tr(x.name))}${done?' — '+T('готово','дайын'):''}</span><b aria-hidden="true">${done?ic('check'):i+1}</b></li>`}).join('')}</ol>
 <div class="l-tools"><button class="l-ic" data-a="sound" aria-pressed="${R.voice}" aria-label="${R.voice?T('Выключить озвучку','Дауысты өшіру'):T('Включить озвучку','Дауысты қосу')}">${ic(R.voice?'volume-2':'volume-x')}</button><button class="l-ic" data-a="prefs" aria-label="${T('Настройки занятия и доступности','Сабақ және қолжетімділік баптаулары')}">${ic('sliders-horizontal')}</button></div></header>`}
/* the lesson shell is built once; scene, top bar and dialogue are updated in place so scenes can flow into each other */
function shell(){if(root.querySelector('.l-stage'))return;
 root.innerHTML=`<header class="l-top"></header><main class="l-stage"><div class="l-scene" id="scene"></div><div class="l-check" hidden></div><div class="l-tray" hidden></div></main><section class="l-dialog" aria-label="${T('Подсказка Каната','Қанаттың кеңесі')}"></section>`}
function setScene(html,key){const sc=root.querySelector('#scene');sc.querySelectorAll('.l-cam.out').forEach(x=>x.remove());const old=sc.querySelector('.l-cam');
 if(old&&old.dataset.key===String(key)){old.innerHTML=html;return}
 const cam=document.createElement('div');cam.className='l-cam';cam.dataset.key=key;cam.innerHTML=html;const t=R.trans;R.trans=null;
 if(old&&t&&motionOK()){old.classList.add('out','out-'+t.type);if(t.origin){old.style.transformOrigin=t.origin;cam.style.transformOrigin=t.origin}cam.classList.add('in','in-'+t.type);sc.appendChild(cam);
  setTimeout(()=>{old.remove();cam.classList.remove('in','in-'+t.type)},680)}
 else{sc.innerHTML='';sc.appendChild(cam)}}
function paint(pre,sceneHtml,key,talk,ctrl,moodCls,tray){shell();root.querySelector('.l-top').outerHTML=top(pre);setScene(sceneHtml,key);checklist();
 const tr=root.querySelector('.l-tray');tr.hidden=!tray;tr.innerHTML=tray||'';
 const d=root.querySelector('.l-dialog');d.className='l-dialog '+(moodCls||'');d.innerHTML=`${mascot(R.mood)}<div class="l-talk">${talk}</div>${ctrl}`}
function checklist(){const el=root.querySelector('.l-check');if(!el)return;const li=R.list,iL=R.stages.findIndex(x=>x.id==='list');
 if(!li||R.loc!=='shop'||R.i<=iL&&!R.done||R.done){el.hidden=true;return}
 const has=p=>R.cart.some(x=>(p==='bread'?['bread','baguette']:[p]).includes(x));R.ck=R.ck||[];
 el.hidden=false;el.innerHTML=`<b>${ic('clipboard-list')}<span>${T('Мой список','Менің тізімім')}</span></b><ul>${li.map(p=>{const on=has(p),fresh=on&&!R.ck.includes(p);if(fresh)R.ck.push(p);return `<li class="${on?'on':''}${fresh?' fresh':''}"><i aria-hidden="true">${on?ic('check'):''}</i><span>${esc(pn(p))}</span><span class="sr">${on?T('в корзине','себетте'):T('ещё не взяли','әлі алынбады')}</span></li>`}).join('')}</ul>`}
function cueHtml(s){if(s.cueProd)return `<span class="l-cue"><svg viewBox="-60 -140 120 150" aria-hidden="true">${SC.product(s.cueProd,0,0,1)}</svg></span>`;return s.cue?`<span class="l-cue ic-cue">${ic(s.cue)}</span>`:''}
function render(){const s=cur(),r=st(),n=R.stages.length,last=R.i===n-1;const fb=R.msg;
 const main=fb?txt(fb.t):txt(s.h(r));const sub=s.sub&&s.sub(r);const showSub=!ctx.a11y.calm&&sub&&!fb;
 const nextPrev=s.storyIdx!=null&&R.stages[R.i+1]?nextPreview(R.stages[R.i+1]):'';
 const talk=`<div class="l-bubble ${fb?fb.k:''}"><div class="l-say-row">${cueHtml(s)}<div class="l-say-col"><p class="l-say" id="instr" tabindex="-1">${esc(main)}</p>${showSub?`<p class="l-sub">${esc(txt(sub))}</p>`:''}${fb&&!r.ok?`<p class="l-task">${ic('target')}${esc(txt(s.h(r)))}</p>`:''}</div></div>
  <div class="l-acts"><button class="l-replay" data-a="replay" aria-keyshortcuts="R">${ic('volume-2')}<span>${T('Прослушать','Тыңдау')}</span></button>${nextPrev}</div></div>`;
 const ex=s.extra?s.extra(r):'';
 const ctrl=`<div class="l-ctrl"><div class="l-ctrl-sec"><button class="lbtn sm" data-a="help" aria-keyshortcuts="H">${ic('lightbulb')}<span>${T('Подсказка','Көмек')}</span></button><button class="lbtn sm" data-a="break" aria-keyshortcuts="P">${ic('circle-pause')}<span>${T('Сделать перерыв','Үзіліс жасау')}</span></button><button class="lbtn sm" data-a="again">${ic('rotate-ccw')}<span>${T('Повторить задание','Тапсырманы қайталау')}</span></button></div>
  <div class="l-ctrl-main"><button class="lbtn ghost" data-a="skip" ${r.ok?'disabled':''}>${T('Пока пропустить','Әзірге өткізу')}</button><button class="lbtn primary big" data-a="next" ${r.ok?'':'aria-disabled="true"'}><span>${last?T('Готово','Дайын'):T('Дальше','Әрі қарай')}</span>${ic('arrow-right')}</button></div></div>`;
 paint(false,s.scene(r),'s'+R.i,talk,ctrl,fb?fb.k:'',ex?`<div class="l-extra">${ex}</div>`:'');
 if(fb&&fb.k==='warm'&&motionOK()){const sc=root.querySelector('#scene');sc.classList.remove('soft-shake');void sc.offsetWidth;sc.classList.add('soft-shake')}
 if(r.fresh){r.fresh=false;root.querySelector('.bus-arrive')?.classList.add('now')}
 const live=document.getElementById('live');if(live&&fb)live.textContent=main;
}
function nextPreview(nx){const a=SA[R.loc]&&SA[R.loc][nx.storyIdx];if(!a&&nx.id!=='plan')return '';
 const thumb=a?a.art({d:0,label:''}):'';return `<div class="l-next"><span class="l-next-pic" aria-hidden="true">${thumb||ic('route')}</span><span><small>${T('Потом','Кейін')}</small><b>${esc(tr(nx.name))}</b></span></div>`}
function result(res){if(!res||!R)return;const s=cur(),r=st(),rec=R.rec[R.i];
 if(res.ok){const fin=()=>{if(!R)return;r.ok=true;r.hint=false;rec.done=true;R.msg={k:'ok',t:res.ok};R.mood='happy';if(res.milestone&&!rec.helps)R.milestones.push(res.milestone);if(res.plan)R.plan=res.plan;render();
   say([].concat(res.pre||[],[res.ok],res.extraSay?[res.extraSay]:[]));root.querySelector('[data-a=next]')?.focus()};
  if(res.anim&&!ctx.a11y.rm&&!ctx.a11y.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches){if(res.anim.fly)fly(res.anim.fly);else root.querySelector(res.anim.sel)?.classList.add(res.anim.cls);setTimeout(fin,res.anim.ms)}else fin();return}
 if(res.retry){rec.retries++;R.msg={k:'warm',t:res.retry};R.mood='think';render();say([].concat(res.retry,rec.retries>=3?['fb_nohurry']:[]));
  if(res.nudge){const el=root.querySelector(`[data-tap="${res.nudge}"]`);el&&el.classList.add('nudge')}return}
 if(res.info){if(res.say){R.msg={k:'',t:res.say};say(res.say)}render()}}
function fly(id){const el=root.querySelector(`#scene .l-cam:last-child [data-tap="${id}"] .obj`),to=root.querySelector('#scene .l-cam:last-child [data-tap="basket"] .obj'),svg=root.querySelector('#scene .l-cam:last-child svg');if(!el||!to||!svg)return;
 const a=el.getBoundingClientRect(),b=to.getBoundingClientRect(),k=800/svg.getBoundingClientRect().width;
 const dx=((b.left+b.width/2)-(a.left+a.width/2))*k,dy=((b.top+b.height*.3)-(a.top+a.height/2))*k,lift=-Math.max(90,Math.abs(dx)*.3);
 el.style.transformBox='fill-box';el.style.transformOrigin='center';el.style.transition='none';
 el.animate([{transform:'translate(0px,0px) scale(1)'},{transform:`translate(${dx*.5}px,${dy*.5+lift}px) scale(.8) rotate(-8deg)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.42)`}],{duration:620,easing:'cubic-bezier(.45,.05,.35,1)',fill:'forwards'});
 to.animate([{transform:'none'},{transform:'scale(1.06,.94)',offset:.85},{transform:'none'}],{duration:760,easing:'ease-out'})}
/* drag a product onto the basket (tap still works) */
function onDown(e){const g=e.target.closest('[data-drag]');if(!g||!root.contains(g)||st().ok)return;const svg=root.querySelector('#scene .l-cam:last-child svg');if(!svg)return;
 dragS={g,x:e.clientX,y:e.clientY,k:800/svg.getBoundingClientRect().width,moved:false,id:e.pointerId};
 const mv=ev=>{if(!dragS)return;const dx=ev.clientX-dragS.x,dy=ev.clientY-dragS.y;if(!dragS.moved&&Math.hypot(dx,dy)<10)return;if(!dragS.moved){dragS.moved=true;g.classList.add('dragging');try{g.setPointerCapture(dragS.id)}catch(_){}}
  ev.preventDefault();g.querySelector('.obj').style.transform=`translate(${dx*dragS.k}px,${dy*dragS.k}px)`;
  const over=document.elementsFromPoint(ev.clientX,ev.clientY).some(x=>x.closest&&x.closest('[data-drop]'));root.querySelector('[data-drop]')?.classList.toggle('drop-over',over)};
 const up=ev=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);if(!dragS)return;const d=dragS;dragS=null;if(!d.moved)return;
  d.g.classList.remove('dragging');root.querySelector('[data-drop]')?.classList.remove('drop-over');
  const over=document.elementsFromPoint(ev.clientX,ev.clientY).some(x=>x.closest&&x.closest('[data-drop]'));root._skipClick=true;setTimeout(()=>{if(root)root._skipClick=false},50);
  const o=d.g.querySelector('.obj');if(over){const s=cur(),r=st();const res=s.tap&&s.tap(r,d.g.dataset.tap);if(res&&res.anim&&res.anim.fly)delete res.anim;result(res)}else{o.style.transition='transform 300ms ease';o.style.transform=''}};
 window.addEventListener('pointermove',mv,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)}
function onClick(e){if(root._skipClick)return;const b=e.target.closest('button,[data-tap]');if(!b||!root.contains(b))return;
 if(b.dataset.tap){if(b.closest('.l-overlay'))return;const s=cur(),r=st();if(r.ok&&!s.keepOpen)return;if(r.ok)return;return result(s.tap&&s.tap(r,b.dataset.tap))}
 if(b.dataset.mood!=null)return finish(b.dataset.mood===''?null:+b.dataset.mood);
 if(b.dataset.act){const s=cur(),r=st();if(b.getAttribute('aria-disabled')==='true'&&b.dataset.act==='paycash')return result({retry:'shop_pay_more'});return result(s.act&&s.act(r,b.dataset.act,b.dataset.v))}
 if(b.dataset.pref)return pref(b);
 const a=b.dataset.a,s=R&&cur(),r=R&&st();
 switch(a){
 case 'begin':return stage(true);
 case 'sound':R.voice=!R.voice;if(!R.voice)N.stop();ctx.onPrefs&&ctx.onPrefs({mute:!R.voice});ctx.a11y.mute=!R.voice;N.configure({mute:!R.voice});render();if(R.voice)say(s.h(r));return;
 case 'replay':return N.say([].concat(R.msg?R.msg.t:s.h(r)).map(k=>typeof k==='string'&&!N.text(k)?{text:k}:k));
 case 'help':{R.rec[R.i].helps++;const t=s.help?s.help(r):null;if(!t)return;R.msg={k:'',t};R.mood='hint';render();return say(t)}
 case 'break':return calm();
 case 'resume':{clearInterval(breathT);N.resume();R.mood='encourage';R.msg={k:'',t:'fb_resume'};render();return say(['fb_resume',s.h(r)])}
 case 'skip':{R.rec[R.i].skipped=true;return advance()}
 case 'again':{R.rec[R.i].retries++;const keep=R.st[s.id];R.st[s.id]={};if(['milk','bread','water'].includes(s.id))R.cart=R.cart.filter(p=>!(s.id==='bread'?['bread','baguette']:[s.id]).includes(p));if(s.id==='pay'&&keep&&keep.method&&R.lv===3)delete R.st[s.id].method;return stage(true)}
 case 'next':if(b.getAttribute('aria-disabled')==='true'){R.msg={k:'',t:'fb_nohurry'};R.mood='encourage';render();return say(['fb_nohurry',s.h(r)])}return advance();
 case 'prefs':return prefsPanel();
 case 'prefs-close':root.querySelector('.l-overlay')?.remove();return root.querySelector('[data-a=prefs]')?.focus();
 case 'exit':return confirmExit();
 case 'exit-yes':return close(true);
 case 'exit-no':root.querySelector('.l-overlay')?.remove();return root.querySelector('[data-a=exit]')?.focus();
 case 'close':return close(false);
 case 'repeat':return repeat();
 }}
function onKey(e){const t=e.target;if((e.key==='Enter'||e.key===' ')&&t.dataset&&t.dataset.tap){e.preventDefault();t.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
 if(t.tagName==='INPUT'||t.tagName==='SELECT')return;const k=e.key.toLowerCase();const q=s=>root.querySelector(s);
 if(k==='escape'){e.preventDefault();(q('.l-overlay [data-a=resume]')||q('.l-overlay [data-a=exit-no]')||q('.l-overlay [data-a=prefs-close]')||q('[data-a=exit]'))?.click()}
 else if(!q('.l-overlay')){if(k==='h'||k==='р')q('[data-a=help]')?.click();else if(k==='p'||k==='з')q('[data-a=break]')?.click();else if(k==='v'||k==='м')q('[data-a=sound]')?.click();else if(k==='r'||k==='к')q('[data-a=replay]')?.click()}
 if(k==='tab'){const ov=q('.l-overlay');if(ov){const f=[...ov.querySelectorAll('button,input,select')];if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}}}}
function advance(){N.stop();if(R.i<R.stages.length-1){R.trans=cur().tr||{type:'slide'};R.i++;stage(true);root.querySelector('#instr')?.focus({preventScroll:true})}else complete()}
function overlay(html,cls){root.querySelector('.l-overlay')?.remove();const el=document.createElement('div');el.className='l-overlay '+(cls||'');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.innerHTML=`<div class="l-card">${html}</div>`;root.appendChild(el);return el}
function calm(){N.pause();R.rec[R.i].breaks++;R.breaks=(R.breaks||0)+1;const h=(ctx.child.helps||[]).find(x=>x!=='pause')||'breath';
 const el=overlay(`${ctx.a11y.mascot===false?'':`<div class="l-mascot big" aria-hidden="true">${Q.svg('rest',{still:ctx.a11y.calm||ctx.a11y.rm})}</div>`}<div class="orb" aria-hidden="true"></div><h2 id="br">${T('Вдох…','Дем ал…')}</h2><p>${esc(txt('fb_break_q'))} ${T('Отдыхаем сколько нужно. Мы продолжим с этого же шага.','Қанша керек болса, сонша демаламыз. Осы қадамнан жалғастырамыз.')}</p><div class="chip-help">${window.ICONS[D.HELPS[h].icon]?ic(D.HELPS[h].icon):''}${tr(D.HELPS[h].n)}</div><button class="lbtn primary big" data-a="resume">${ic('play')}<span>${T('Продолжить','Жалғастыру')}</span></button>`,'calm');
 el.setAttribute('aria-label',T('Перерыв','Үзіліс'));el.querySelector('[data-a=resume]').focus();let on=true;clearInterval(breathT);
 if(!ctx.a11y.rm&&!ctx.a11y.calm)breathT=setInterval(()=>{const t=document.getElementById('br');if(!t){clearInterval(breathT);return}on=!on;t.textContent=on?T('Вдох…','Дем ал…'):T('Выдох…','Дем шығар…')},4000);
 setTimeout(()=>{if(R)N.say(['fb_break'])},60)}
function confirmExit(){N.stop();const el=overlay(`<h2>${T('Выйти из занятия?','Сабақтан шығасыз ба?')}</h2><p>${T('Пройденные шаги сохранятся в дневнике. Вернуться можно в любой момент.','Өткен қадамдар күнделікте сақталады. Кез келген уақытта қайта оралуға болады.')}</p><div class="row center"><button class="lbtn big" data-a="exit-no">${T('Остаться','Қалу')}</button><button class="lbtn primary big" data-a="exit-yes">${T('Выйти','Шығу')}</button></div>`);el.querySelector('[data-a=exit-no]').focus()}
function prefsPanel(){const a=ctx.a11y,P=N.prefs,info=N.info();
 const sw=(k,on,t,s)=>`<label class="l-sw"><span><b>${t}</b><small>${s}</small></span><input type="checkbox" data-pref="${k}" ${on?'checked':''}></label>`;
 const el=overlay(`<div class="row between"><h2>${T('Настройки занятия','Сабақ баптаулары')}</h2><button class="l-ic" data-a="prefs-close" aria-label="${T('Закрыть','Жабу')}">${ic('x')}</button></div>
 ${sw('auto',P.auto,T('Читать подсказки вслух','Кеңестерді дауыстап оқу'),T('Озвучивать каждый шаг автоматически','Әр қадамды автоматты түрде оқу'))}
 <label class="l-range"><b>${T('Громкость','Дыбыс деңгейі')}</b><input type="range" min="0.2" max="1" step="0.1" value="${P.vol}" data-pref="vol"></label>
 ${sw('calm',a.calm,T('Спокойный режим','Тыныш режим'),T('Без лишнего движения, меньше деталей, одна подсказка','Артық қозғалыссыз, аз бөлшек, бір кеңес'))}
 <div class="l-seg"><b>${T('Детали на картинке','Суреттегі бөлшектер')}</b><div role="group">${[[0,T('Минимум','Аз')],[1,T('Обычно','Қалыпты')],[2,T('Подробно','Толық')]].map(([v,t])=>`<button data-pref="detail" data-v="${v}" aria-pressed="${(a.detail??1)===v}" ${a.calm?'disabled':''}>${t}</button>`).join('')}</div></div>
 ${sw('mascot',a.mascot!==false,T('Показывать Каната','Қанатты көрсету'),T('Барсёнок-помощник','Көмекші барыс'))}
 <p class="l-note">${info.files?T(`Записанная озвучка: ${info.files} фраз.`,`Жазылған дыбыс: ${info.files} фраза.`):info.voice?T('Голос браузера: ','Браузер дауысы: ')+esc(info.voice):T('В этом браузере нет голоса для выбранного языка. Все подсказки показаны текстом и картинками.','Бұл браузерде таңдалған тілге дауыс жоқ. Барлық кеңес мәтінмен және суретпен көрсетілген.')}</p>`);
 el.querySelector('[data-a=prefs-close]').focus();
 el.addEventListener('input',e=>{if(e.target.dataset.pref==='vol'){N.set('vol',+e.target.value)}});
 el.addEventListener('change',e=>{const k=e.target.dataset.pref;if(!k||k==='vol')return;const v=e.target.checked;if(k==='auto'){N.set('auto',v);return}ctx.a11y[k]=v;ctx.onPrefs&&ctx.onPrefs({[k]:v});applyMode();render();prefsPanel()})}
function pref(b){if(b.dataset.pref==='detail'){const v=+b.dataset.v;ctx.a11y.detail=v;ctx.onPrefs&&ctx.onPrefs({detail:v});applyMode();render();prefsPanel()}}
function complete(){N.stop();R.done=true;const L=D.LOCS[R.loc];
 const badge=R.loc==='shop'?'shopping-basket':R.loc==='bus'?'bus':L.icon;const bl=tr(L.name);
 const scene=R.loc==='shop'?SC.shopDone(dctx({items:R.cart,badge,badgeLabel:bl,label:T('Покупки в сумке','Сатып алынғандар сөмкеде')})):SC.shopDone(dctx({items:[],badge,badgeLabel:bl,label:T('Наклейка за занятие','Сабақ үшін жапсырма')}));
 const sum=R.rec.map((x,i)=>{const k=x.skipped?'skip':x.helps||x.retries?'help':'self';return `<li class="${k}">${ic(k==='skip'?'arrow-right':k==='help'?'lightbulb':'check')}<span>${esc(tr(x.name))}</span></li>`}).join('');
 const faces=[[2,T('Хорошо','Жақсы'),'happy'],[1,T('Нормально','Орташа'),'calm'],[0,T('Было трудно','Қиын болды'),'unsure']];
 R.trans={type:'fade'};R.mood='celebrate';
 const talk=`<div class="l-bubble ok"><p class="l-say" id="instr" tabindex="-1">${esc(txt(R.loc==='shop'?'shop_done_01':R.loc==='bus'?'bus_exit_ok':'fb_success'))}</p><ul class="l-sum" aria-label="${T('Что получилось','Не болды')}">${sum}</ul></div>
 <div class="l-extra"><div class="l-mood" id="mood"><p><b>${esc(txt('fb_mood_q'))}</b></p><div class="faces">${faces.map(([v,t,f])=>`<button data-mood="${v}"><span aria-hidden="true">${faceSvg(f)}</span><span>${t}</span></button>`).join('')}</div><button class="link-btn" data-mood="">${T('Не хочу отвечать','Жауап бергім келмейді')}</button></div></div>`;
 const P=window.PASSPORT,did=R.rec.some(x=>x.done&&!x.skipped),had=!!(ctx.stickers||{})[R.loc];
 const pp=P&&did?`<div class="pp-mini" aria-label="${T('Паспорт QADAM','QADAM паспорты')}"><p class="pp-cap">${ic('book-open')}<span>${had?T('Наклейка уже в паспорте','Жапсырма паспортта бар'):T('Новая наклейка в паспорт!','Паспортқа жаңа жапсырма!')}</span></p>${P.page(ctx.stickers||{},{fresh:had?null:R.loc,T,tr})}</div>`:'';
 paint(false,scene+pp,'done',talk,'','ok done');
 say([R.loc==='shop'?'shop_done_01':'fb_success','fb_mood_q'],true);root.querySelector('[data-mood="2"]').focus()}
function faceSvg(k){const m={happy:'M-16 6 q16 16 32 0',calm:'M-14 10 h28',unsure:'M-14 14 q14 -10 28 0'}[k],c={happy:'#DDF2E8',calm:'#DDEEFF',unsure:'#FADAC8'}[k];
 return `<svg viewBox="-40 -40 80 80" width="72" height="72"><circle r="36" fill="${c}"/><circle cx="-12" cy="-8" r="4.5" fill="#243A32"/><circle cx="12" cy="-8" r="4.5" fill="#243A32"/><path d="${m}" stroke="#243A32" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`}
function record(mood,completed){return {id:'s'+Date.now(),loc:R.loc,level:R.lv,at:Date.now(),dur:Math.round((Date.now()-R.started)/1000),stages:R.rec,mood,completed,cart:R.loc==='shop'?R.cart.slice():null,total:R.loc==='shop'?R.total():null,milestones:R.milestones,plan:R.plan,voice:R.voice,breaks:R.breaks||0,opt:ctx.opt||null}}
function finish(m){if(R.saved)return;R.saved=true;ctx.onSave(record(m,true));const box=root.querySelector('#mood');
 box.innerHTML=`<p><b>${esc(txt('fb_saved'))}</b></p><div class="row"><button class="lbtn primary big" data-a="close">${ic('house')}<span>${T('Вернуться к взрослому','Ересекке оралу')}</span></button><button class="lbtn" data-a="repeat">${ic('rotate-ccw')}<span>${T('Пройти ещё раз','Тағы өту')}</span></button></div>`;
 root.querySelector('[data-a=close]').focus();say('fb_saved')}
function onHide(){if(R&&!R.saved&&R.rec.some(r=>r.done||r.skipped||r.breaks)){R.saved=true;ctx.onSave(record(null,false))}}
function teardown(){window.removeEventListener('pagehide',onHide);clearInterval(breathT);N.stop();if(unsub)unsub();unsub=null;root.remove();document.body.style.overflow=''}
function repeat(){const o={...ctx,pre:[]};teardown();R=null;start(o)}
function close(partial){if(!R)return;if(partial&&!R.saved&&R.rec.some(r=>r.done||r.skipped||r.breaks))ctx.onSave(record(null,false));
 const done=ctx.onClose;teardown();R=null;done&&done()}
return {start,PRICES,PN,close:()=>{if(R)close(true)},get open(){return !!R}};
})();
