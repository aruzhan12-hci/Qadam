/* QADAM child mode: interactive simulations (shop, bus) and story lessons */
window.SIM=(function(){
const A=window.ART,D=window.DATA;
const PRICES={milk:450,kefir:520,juice:600,water:150,yogurt:300,cheese:900,bread:180,baguette:250,bun:120,cookies:400,apples:380};
const PN={milk:['Молоко','Сүт'],kefir:['Кефир','Айран'],juice:['Сок','Шырын'],water:['Вода','Су'],yogurt:['Йогурт','Йогурт'],cheese:['Сыр','Ірімшік'],bread:['Хлеб','Нан'],baguette:['Багет','Багет'],bun:['Булочка','Тоқаш'],cookies:['Печенье','Печенье'],apples:['Яблоки','Алма']};
let R=null,root=null,ctx=null,breathT=null;
const T=(ru,kz)=>ctx.lang==='kz'?kz:ru;
const tr=p=>p[ctx.lang==='kz'?1:0];
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${window.ICONS[n]||''}</svg>`;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pn=id=>tr(PN[id]);
const money=v=>v.toLocaleString('ru-RU').replace(/ /g,' ')+' ₸';

/* ---------- speech ---------- */
function speak(text){if(ctx.a11y.mute||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);const vs=speechSynthesis.getVoices(),want=ctx.lang==='kz'?'kk':'ru';const v=vs.find(x=>x.lang.toLowerCase().startsWith(want))||vs.find(x=>x.lang.toLowerCase().startsWith('ru'));if(v){u.voice=v;u.lang=v.lang}else u.lang=ctx.lang==='kz'?'kk-KZ':'ru-RU';u.rate=ctx.a11y.rate||.9;speechSynthesis.speak(u)}catch(e){}}

/* ---------- shop ---------- */
function shopStages(lv){
 const list=['milk','bread'];
 const milkShelf=lv===1?['juice','milk','water']:lv===2?['kefir','juice','milk','water','yogurt']:['kefir','juice','yogurt','milk','water','cheese','cookies','apples'];
 const breadShelf=lv===1?['cookies','bread','apples']:lv===2?['bun','cookies','bread','apples','cheese']:['bun','baguette','cookies','bread','apples','juice','cheese','water'];
 const breadOk=lv===3?['bread','baguette']:['bread'];
 const S=[];
 S.push({id:'enter',name:['Вход в магазин','Дүкенге кіру'],
  h:()=>T('Это магазин. Открой дверь.','Бұл — дүкен. Есікті аш.'),sub:()=>lv>1?T('Нажми на дверь, чтобы войти.','Кіру үшін есікті бас.'):'',
  scene:r=>A.storefront({sign:T('МАГАЗИН','ДҮКЕН'),open:r.ok,hint:r.hint,doorLabel:T('Дверь магазина','Дүкен есігі'),label:T('Вход в магазин','Дүкенге кіру')}),
  tap:(r,id)=>id==='door'?{ok:T('Дверь открыта. Заходим!','Есік ашылды. Кіреміз!')}:null,
  help:()=>T('Дверь — посередине, она подсвечена.','Есік ортада, ол жарықтандырылған.')});
 S.push({id:'list',name:['Список покупок','Сатып алу тізімі'],
  h:()=>T('Вот наш список. Нажми на каждую картинку.','Міне, тізіміміз. Әр суретті бас.'),sub:()=>T('Нужно купить: ','Сатып алу керек: ')+list.map(pn).join(', '),
  scene:r=>{const seen=r.seen||[];return `<svg viewBox="0 0 800 560" role="img" aria-label="${T('Список покупок','Сатып алу тізімі')}"><rect width="800" height="560" fill="#F5F1EA"/><rect x="190" y="50" width="420" height="460" rx="28" fill="#fff" stroke="#E4E8E1" stroke-width="2"/><rect x="190" y="50" width="420" height="70" rx="28" fill="#DDEDE3"/><text x="400" y="96" text-anchor="middle" font-size="26" font-weight="900" fill="#194D40" font-family="Nunito Sans,sans-serif">${T('Список','Тізім')}</text>${list.map((id,i)=>A.tap(id,`<g class="bob"><rect x="230" y="${150+i*170}" width="340" height="140" rx="22" fill="${seen.includes(id)?'#F1F8F4':'#FAFAF7'}" stroke="${seen.includes(id)?'#246B57':'#E4E8E1'}" stroke-width="3"/><g transform="translate(330 ${270+i*170}) scale(1.05)">${A.product(id,0,0)}</g><text x="430" y="${232+i*170}" font-size="30" font-weight="900" fill="#20332D" font-family="Nunito Sans,sans-serif">${pn(id)}</text>${seen.includes(id)?`<circle cx="530" cy="${180+i*170}" r="16" fill="#246B57"/><path d="M522 ${180+i*170} l6 6 10-11" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`:''}</g>`,pn(id),`<rect class="focusring" x="222" y="${142+i*170}" width="356" height="156" rx="26"/>`)).join('')}</svg>`},
  tap:(r,id)=>{if(!list.includes(id))return null;r.seen=r.seen||[];if(!r.seen.includes(id))r.seen.push(id);speak(pn(id));return r.seen.length===list.length?{ok:T('Запомнили: молоко и хлеб.','Есте сақтадық: сүт пен нан.')}:{info:true}},
  help:()=>T('Нажми на молоко, потом на хлеб.','Алдымен сүтті, сосын нанды бас.')});
 const find=(id,shelf,ok,label)=>({id,name:label,
  h:()=>id==='milk'?T('Найди молоко.','Сүтті тап.'):(lv===3?T('Найди хлеб. Подойдёт буханка или багет.','Нан тап. Бөлке де, багет те жарайды.'):T('Найди хлеб.','Нанды тап.')),
  sub:()=>lv===1?'':id==='milk'?T('Молоко — в упаковке с синей полосой и капелькой.','Сүт — көк жолақты, тамшысы бар қорапта.'):T('Хлеб лежит на полке с выпечкой.','Нан — тоқаш сөресінде.'),
  scene:r=>{const s={};shelf.forEach(p=>{if(r.hint&&ok.includes(p))s[p]='hint'});if(r.pick)s[r.pick]='sel';
    if(id==='bread'&&r.pick&&!r.added)return A.basket(r.pick,{name:pn(r.pick),cart:R.cart,hint:r.hint,basketLabel:T('Корзина','Себет'),label:T('Положи в корзину','Себетке сал')});
    return A.shelf(shelf.map(p=>({id:p,name:pn(p),price:PRICES[p]})),{state:s,prices:lv===3,label:T('Полка с товарами','Тауар сөресі')})},
  tap:(r,t)=>{if(id==='bread'&&r.pick&&!r.added){if(t==='basket'||t===r.pick){r.added=true;R.cart.push(r.pick);return{ok:T(pn(r.pick)+' в корзине!',pn(r.pick)+' себетте!')}}return null}
    if(!shelf.includes(t))return null;
    if(ok.includes(t)){r.pick=t;r.hint=false;speak(pn(t));if(id==='bread')return{info:true,say:T('Отлично! Теперь положи в корзину.','Тамаша! Енді себетке сал.')};return{ok:T('Да, это '+pn(t).toLowerCase()+'!','Иә, бұл — '+pn(t).toLowerCase()+'!')}}
    r.wrong=(r.wrong||0)+1;if(r.wrong>=2)r.hint=true;return{retry:T('Это '+pn(t).toLowerCase()+'. Нам нужно: '+ok.map(pn).join(' или ').toLowerCase()+'.','Бұл — '+pn(t).toLowerCase()+'. Бізге керегі: '+ok.map(pn).join(' немесе ').toLowerCase()+'.')}},
  help:r=>{r.hint=true;return id==='milk'?T('Смотри: подсвеченная упаковка — молоко.','Қара: жарықтандырылған қорап — сүт.'):T('Подсвеченный товар — хлеб.','Жарықтандырылған тауар — нан.')}});
 S.push(find('milk',milkShelf,['milk'],['Найти молоко','Сүтті табу']));
 S.push({id:'basket',name:['Положить в корзину','Себетке салу'],
  h:()=>T('Положи молоко в корзину.','Сүтті себетке сал.'),sub:()=>lv>1?T('Нажми на корзину.','Себетті бас.'):'',
  pre:r=>{if(!R.cart.includes('milk'))R.pending='milk'},
  scene:r=>A.basket('milk',{name:pn('milk'),cart:R.cart,done:r.ok,hint:r.hint,basketLabel:T('Корзина','Себет'),label:T('Корзина','Себет')}),
  tap:(r,id)=>{if(id==='basket'||id==='milk'){if(!R.cart.includes('milk'))R.cart.push('milk');return{ok:T('Молоко в корзине.','Сүт себетте.')}}return null},
  help:r=>{r.hint=true;return T('Корзина — зелёная, справа.','Себет — жасыл, оң жақта.')}});
 S.push(find('bread',breadShelf,breadOk,['Найти хлеб','Нанды табу']));
 S.push({id:'checkout',name:['Дойти до кассы','Кассаға бару'],
  h:()=>T('Всё есть! Иди к кассе.','Бәрі бар! Кассаға бар.'),sub:()=>lv===1?T('Касса подсвечена.','Касса жарықтандырылған.'):T('Найди кассу на плане магазина.','Дүкен жоспарынан кассаны тап.'),
  scene:r=>A.storeMap({aisles:[T('Овощи','Көкөніс'),T('Выпечка','Нан'),T('Молоко','Сүт')],exit:T('Выход','Шығу'),you:T('Ты здесь','Сен осындасың'),cash:T('Касса','Касса'),hint:r.hint||lv===1,label:T('План магазина','Дүкен жоспары')}),
  tap:(r,id)=>id==='cash'?{ok:T('Мы у кассы.','Біз кассадамыз.')}:id==='aisle'?{retry:T('Это молочный отдел. Касса — справа внизу.','Бұл сүт бөлімі. Касса оң жақта, төменде.')}:null,
  help:r=>{r.hint=true;return T('Иди по дорожке к зелёной кассе.','Жолмен жасыл кассаға бар.')}});
 const ph=[{id:'hello',good:true,icon:'message-circle',t:['Здравствуйте!','Сәлеметсіз бе!']},{id:'wave',good:true,icon:'hand',t:['Помахать рукой','Қол бұлғау']},{id:'give',good:false,icon:'circle-x',t:['Дай!','Бер!'],why:['Так звучит резко. Кассиру приятнее услышать «Здравствуйте».','Бұл дөрекі естіледі. Кассирге «Сәлеметсіз бе» деген жағымды.']},{id:'bag',good:true,icon:'shopping-cart',t:['Здравствуйте! Можно пакет?','Сәлеметсіз бе! Пакет беріңізші?']},{id:'away',good:false,icon:'arrow-left',t:['Отвернуться','Теріс қарау'],why:['Кассир не поймёт, что ты готов. Можно просто помахать.','Кассир дайын екеніңді түсінбейді. Қол бұлғасаң болады.']}];
 const opts=lv===1?['hello','wave']:lv===2?['hello','give','wave']:['hello','give','bag','away'];
 S.push({id:'phrase',name:['Поздороваться','Амандасу'],
  h:()=>T('Кассир говорит «Здравствуйте!». Что ответишь?','Кассир «Сәлеметсіз бе!» дейді. Не деп жауап бересің?'),sub:()=>lv===3?T('Подходящих ответов может быть несколько.','Бірнеше дұрыс жауап болуы мүмкін.'):'',
  scene:r=>A.cashier({cart:R.cart,bubble:r.ok?T('Рада помочь!','Көмектесуге қуаныштымын!'):T('Здравствуйте!','Сәлеметсіз бе!'),wave:r.choice==='wave',label:T('Касса и кассир','Касса және кассир')}),
  extra:r=>`<div class="phr" role="group" aria-label="${T('Варианты ответа','Жауап нұсқалары')}">${opts.map(o=>{const p=ph.find(x=>x.id===o);return `<button data-ph="${o}" class="${r.choice===o?(p.good?'good':'soft'):''}"><span class="pic" style="background:${p.good?'#DDEDE3':'#FFE3CF'}">${ic(p.icon)}</span>${tr(p.t)}</button>`}).join('')}</div>`,
  act:(r,a)=>{const p=ph.find(x=>x.id===a);if(!p)return null;r.choice=a;if(p.id!=='wave'&&p.id!=='away')speak(tr(p.t));if(p.good)return{ok:T('Отлично! Кассир улыбается.','Тамаша! Кассир күлімдейді.'),milestone:'phrase'};return{retry:tr(p.why)}},
  help:()=>T('Можно сказать «Здравствуйте» или помахать рукой.','«Сәлеметсіз бе» деуге немесе қол бұлғауға болады.')});
 S.push({id:'pay',name:['Оплатить покупку','Төлеу'],
  h:()=>T('Оплати покупку.','Сатып алуды төле.'),
  sub:()=>T('К оплате: ','Төлеуге: ')+money(R.total()),
  scene:r=>A.terminal({top:T('К оплате','Төлеуге'),total:R.total(),card:lv===1||r.method==='card',paid:r.ok,hint:r.hint,cardLabel:T('Банковская карта','Банк картасы'),label:T('Терминал оплаты','Төлем терминалы')}),
  extra:r=>{if(r.ok)return r.change?`<div class="hint ok">${ic('banknote')}<span>${T('Сдача: ','Қайтарым: ')}<b>${money(r.change)}</b></span></div>`:'';
    if(lv===3&&!r.method)return `<div class="phr"><button data-pay="card"><span class="pic" style="background:#FFE3CF">${ic('credit-card')}</span>${T('Картой','Картамен')}</button><button data-pay="cash"><span class="pic" style="background:#DDEDE3">${ic('banknote')}</span>${T('Наличными','Қолма-қол')}</button></div>`;
    if(lv===1||r.method==='card')return `<p class="sub">${T('Приложи карту к терминалу: нажми на карту.','Картаны терминалға тигіз: картаны бас.')}</p>`;
    const notes=lv===2?[100,200,500,1000]:[20,50,100,200,500,1000];const given=r.given||[],sum=given.reduce((a,b)=>a+b,0);
    return `<div class="money" role="group" aria-label="${T('Деньги','Ақша')}">${notes.map(v=>`<button data-note="${v}" aria-label="${v} ₸">${A.note(v)}</button>`).join('')}</div><div class="cart"><span>${T('Ты даёшь: ','Сен бересің: ')}<b>${money(sum)}</b></span>${given.length?`<span class="muted">${given.join(' + ')}</span>`:''}</div><div class="row"><button class="btn btn-primary" data-act2="paycash" ${sum<R.total()?'disabled':''}>${ic('wallet')}${T('Отдать кассиру','Кассирге беру')}</button><button class="btn btn-soft" data-act2="reset">${ic('rotate-ccw')}${T('Заново','Қайтадан')}</button></div>`},
  pre:r=>{if(lv===2)r.method='cash'},
  tap:(r,id)=>{if(id==='card'&&(lv===1||r.method==='card')){r.paid=true;return{ok:T('Оплачено! Терминал пикнул.','Төленді! Терминал шыңылдады.'),milestone:'pay'}}return null},
  act:(r,a,v)=>{if(a==='method'){r.method=v;return{info:true}}if(a==='note'){r.given=(r.given||[]).concat(+v);return{info:true}}if(a==='reset'){r.given=[];return{info:true}}
    if(a==='paycash'){const sum=(r.given||[]).reduce((x,y)=>x+y,0);if(sum<R.total())return{retry:T('Пока не хватает: нужно ещё '+money(R.total()-sum)+'.','Әлі жетпейді: тағы '+money(R.total()-sum)+' керек.')};r.change=sum-R.total();return{ok:r.change?T('Оплачено! Кассир даёт сдачу '+money(r.change)+'.','Төленді! Кассир '+money(r.change)+' қайтарады.'):T('Оплачено без сдачи!','Қайтарымсыз төленді!'),milestone:'pay'}}return null},
  help:r=>{r.hint=true;if(lv===1||r.method==='card')return T('Нажми на зелёную карту.','Жасыл картаны бас.');const n=R.total()<=1000?1000:2000;return T('Подойдёт одна купюра 1000 ₸ — её точно хватит.','1000 ₸ бір купюрасы жетеді.')}});
 return S;
}

/* ---------- bus ---------- */
function busStages(lv){
 const buses=lv===1?[12]:lv===2?[7,12]:[21,3,12];
 const stops=lv===1?[['Школа','Мектеп'],['Парк','Саябақ']]:lv===2?[['Рынок','Базар'],['Школа','Мектеп'],['Парк','Саябақ']]:[['Рынок','Базар'],['Школа','Мектеп'],['Поликлиника','Емхана'],['Парк','Саябақ']];
 const S=[];
 S.push({id:'stop',name:['Найти остановку','Аялдаманы табу'],h:()=>T('Найди автобусную остановку.','Автобус аялдамасын тап.'),sub:()=>lv>1?T('На остановке есть знак с автобусом.','Аялдамада автобус белгісі бар.'):'',
  scene:r=>A.street({state:{stop:r.hint?'hint':''},n:{tree:T('Дерево','Ағаш'),bin:T('Урна','Қоқыс жәшігі'),stop:T('Остановка','Аялдама'),lamp:T('Фонарь','Шам')},label:T('Улица','Көше')}),
  tap:(r,id)=>id==='stop'?{ok:T('Это остановка. Ждём здесь.','Бұл аялдама. Осында күтеміз.')}:['tree','bin','lamp'].includes(id)?{retry:T('Это '+{tree:'дерево',bin:'урна',lamp:'фонарь'}[id]+'. Ищем знак с автобусом.',{tree:'Бұл ағаш',bin:'Бұл қоқыс жәшігі',lamp:'Бұл шам'}[id]+'. Автобус белгісін іздейміз.')}:null,
  help:r=>{r.hint=true;return T('Знак — зелёный, с рисунком автобуса.','Белгі жасыл, автобус суреті бар.')}});
 S.push({id:'wait',name:['Узнать свой автобус','Өз автобусыңды тану'],h:()=>T('Нам нужен автобус № 12.','Бізге № 12 автобус керек.'),sub:()=>T('Посмотри на номер над стеклом.','Әйнек үстіндегі нөмірге қара.'),
  pre:r=>{r.k=r.k||0},
  scene:r=>A.busFront({num:buses[Math.min(r.k,buses.length-1)],label:T('Автобус подъехал','Автобус келді')}),
  extra:r=>r.ok?'':`<div class="phr"><button data-bus="yes"><span class="pic" style="background:#DDEDE3">${ic('check')}</span>${T('Это мой автобус','Бұл менің автобусым')}</button>${lv>1?`<button data-bus="no"><span class="pic" style="background:#DCECFB">${ic('hourglass')}</span>${T('Не мой, ждём','Менікі емес, күтеміз')}</button>`:''}</div>`,
  act:(r,a)=>{const n=buses[r.k];if(a==='yes'){if(n===12)return{ok:T('Да! Это 12. Садимся.','Иә! Бұл — 12. Мінеміз.')};return{retry:T('Это автобус '+n+'. Нам нужен 12. Подождём следующий.','Бұл — '+n+' автобус. Бізге 12 керек. Келесісін күтеміз.')}}
    if(a==='no'){if(n===12)return{retry:T('Посмотри ещё раз: это 12 — наш автобус!','Тағы қара: бұл — 12, біздің автобус!')};r.k++;speak(T('Едет автобус '+buses[r.k],buses[r.k]+' автобус келе жатыр'));return{info:true,say:T('Правильно, ждём. Подъезжает следующий автобус.','Дұрыс, күтеміз. Келесі автобус келе жатыр.')}}return null},
  help:()=>T('Сравни: на табличке должно быть 1 и 2 — двенадцать.','Салыстыр: тақтада 1 мен 2 — он екі болуы керек.')});
 S.push({id:'board',name:['Зайти в автобус','Автобусқа міну'],h:()=>T('Двери открываются. Нажми на дверь, чтобы зайти.','Есік ашылады. Міну үшін есікті бас.'),sub:()=>'',
  scene:r=>A.busSide({open:true,hint:r.hint,doorLabel:T('Дверь автобуса','Автобус есігі'),label:T('Автобус на остановке','Аялдамадағы автобус')}),
  tap:(r,id)=>id==='door'?{ok:T('Мы в автобусе.','Біз автобустамыз.')}:null,help:r=>{r.hint=true;return T('Дверь — справа, она открыта.','Есік оң жақта, ол ашық.')}});
 const methods=lv===3?[{id:'card',name:T('Карта','Карта')},{id:'qr',name:T('QR-код в телефоне','Телефондағы QR-код')}]:[{id:'card',name:T('Карта','Карта')}];
 S.push({id:'fare',name:['Оплатить проезд','Жолақы төлеу'],h:()=>lv===3?T('Оплати проезд картой или QR-кодом.','Жолақыны картамен не QR-кодпен төле.'):T('Приложи карту к валидатору.','Картаны валидаторға тигіз.'),sub:()=>T('Виртуальный проезд: 100 ₸','Виртуалды жолақы: 100 ₸'),
  scene:r=>A.validator({methods,paid:r.paid,fare:'100 ₸',hint:r.hint,label:T('Валидатор','Валидатор')}),
  tap:(r,id)=>methods.some(m=>m.id===id)?(r.paid=id,{ok:T('Пик! Проезд оплачен.','Шың! Жолақы төленді.'),milestone:'fare'}):null,help:r=>{r.hint=true;return T('Нажми на карту — она поедет к валидатору.','Картаны бас — ол валидаторға барады.')}});
 const seats=lv===1?['taken','free','taken','free']:['taken','free','taken','taken','free','taken','taken','free'];
 S.push({id:'seat',name:['Найти место','Орын табу'],h:()=>T('Найди свободное место.','Бос орын тап.'),sub:()=>lv>1?T('Свободные кресла — зелёные.','Бос орындықтар — жасыл.'):'',
  scene:r=>A.seats({seats:seats.map((s,i)=>r.sat===i?'me':s),hint:r.hint,free:T('Свободное место','Бос орын'),label:T('Салон автобуса','Автобус салоны')}),
  tap:(r,id)=>/^seat\d+$/.test(id)?(r.sat=+id.slice(4),{ok:T('Садимся. Держимся крепко.','Отырамыз. Мықтап ұстаймыз.')}):null,help:r=>{r.hint=true;return T('Подсвечены пустые кресла.','Бос орындықтар жарықтандырылған.')}});
 S.push({id:'ride',name:['Нажать кнопку','Түймені басу'],h:()=>T('Наша остановка — «Парк». Нажми STOP перед ней.','Біздің аялдама — «Саябақ». Алдында STOP бас.'),sub:()=>T('Нажимай «Едем дальше», пока следующей не станет «Парк».','Келесісі «Саябақ» болғанша «Әрі қарай» бас.'),
  pre:r=>{r.at=r.at||0},
  scene:r=>A.ride({stops:stops.map((s,i)=>({name:tr(s),goal:i===stops.length-1})),at:r.at,next:tr(stops[Math.min(r.at+1,stops.length-1)]),nextLbl:T('Следующая','Келесі'),pressed:r.ok,hint:r.hint,bellLabel:T('Кнопка STOP','STOP түймесі'),label:T('Маршрут','Бағыт')}),
  extra:r=>r.ok||r.at+1>=stops.length-1?'':`<button class="btn btn-soft btn-lg" data-ride="go">${ic('arrow-right')}${T('Едем дальше','Әрі қарай')}</button>`,
  tap:(r,id)=>{if(id!=='bell')return null;if(r.at+1===stops.length-1)return{ok:T('Дзынь! Водитель остановится у «Парка».','Дың! Жүргізуші «Саябақ» аялдамасында тоқтайды.'),milestone:'bell'};return{retry:T('Ещё рано: следующая — «'+tr(stops[r.at+1])+'». Наша — «Парк».','Әлі ерте: келесісі — «'+tr(stops[r.at+1])+'». Біздікі — «Саябақ».')}},
  act:(r,a)=>{if(a==='go'){r.at++;return{info:true,say:T('Следующая — '+tr(stops[r.at+1]),'Келесі — '+tr(stops[r.at+1]))}}return null},
  help:r=>{if(r.at+1===stops.length-1){r.hint=true;return T('Следующая — наша! Нажми красную кнопку.','Келесісі — біздікі! Қызыл түймені бас.')}return T('Пока нажми «Едем дальше».','Әзірге «Әрі қарай» бас.')}});
 S.push({id:'exit',name:['Выйти','Түсу'],h:()=>T('Приехали! Выходим через дверь.','Келдік! Есіктен түсеміз.'),sub:()=>'',
  scene:r=>A.busSide({open:true,hint:r.hint,doorLabel:T('Дверь автобуса','Автобус есігі'),label:T('Выход из автобуса','Автобустан түсу')}),
  tap:(r,id)=>id==='door'?{ok:T('Мы вышли у парка!','Саябақ жанында түстік!')}:null,help:r=>{r.hint=true;return T('Нажми на открытую дверь.','Ашық есікті бас.')}});
 return S;
}

/* ---------- story lessons ---------- */
function storyStages(loc,lv,child){
 const steps=D.STORY[loc],L=D.LOCS[loc];
 const S=steps.map((s,i)=>({id:'s'+i,name:s.w,
  h:()=>lv===1?tr(s.w):tr(s.s),
  sub:()=>{const hit=s.tags.find(t=>child.hard.includes(t));if(!hit||lv===1)return lv===1?tr(s.s):'';const h=D.TAGHELP[hit].find(x=>child.helps.includes(x))||child.helps[0]||'pause';return tr(D.HARD[hit].c)+', '+T('я могу ','мен ')+tr(D.HELPS[h].a)+'.'},
  scene:r=>A.storyScene(loc,window.ICONS[s.icon],{tint:L.tint,label:tr(s.w)}),
  extra:r=>r.ok?'':`<button class="btn btn-primary btn-lg" data-story="ok">${window.ICONS?ic('check'):''}${T('Понятно','Түсінікті')}</button>`,
  act:(r,a)=>a==='ok'?{ok:i===steps.length-1?T('Ты всё знаешь про это место!','Сен бұл жер туралы бәрін білесің!'):T('Хорошо, дальше.','Жақсы, әрі қарай.')}:null,
  help:()=>{const hit=s.tags.find(t=>child.hard.includes(t))||s.tags[0];if(!hit)return T('Здесь всё спокойно. Можно просто послушать.','Мұнда бәрі тыныш. Тыңдай бер.');const h=D.TAGHELP[hit].find(x=>child.helps.includes(x))||'pause';return tr(D.HARD[hit].c)+' — '+tr(D.HELPS[h].a)+'.'}}));
 const tags=[...new Set(steps.flatMap(s=>s.tags))].filter(t=>child.hard.includes(t));
 if(tags.length){const t=tags[0];const opts=[...new Set([...(child.helps||[]),...D.TAGHELP[t]])].slice(0,lv===1?2:3);
  S.push({id:'plan',name:['Мой план','Менің жоспарым'],h:()=>tr(D.HARD[t].c)+'? '+T('Что ты сделаешь?','Не істейсің?'),sub:()=>T('Любой вариант подходит. Выбери свой.','Кез келген нұсқа жарайды. Өзіңдікін таңда.'),
   scene:r=>A.storyScene(loc,window.ICONS[D.HARD[t].icon],{tint:'#FFE3CF',label:tr(D.HARD[t].n)}),
   extra:r=>`<div class="phr">${opts.map(o=>`<button data-plan="${o}" class="${r.choice===o?'good':''}"><span class="pic" style="background:#DDEDE3">${ic(D.HELPS[o].icon)}</span>${tr(D.HELPS[o].n)}</button>`).join('')}</div>`,
   act:(r,a)=>{if(!D.HELPS[a])return null;r.choice=a;speak(tr(D.HARD[t].c)+', '+T('я могу ','мен ')+tr(D.HELPS[a].a));return{ok:T('Хороший план! Мы возьмём это с собой.','Жақсы жоспар! Мұны өзімізбен аламыз.'),plan:a}}});}
 return S;
}

/* ---------- engine ---------- */
function start(o){ctx=o;const lv=o.level,loc=o.loc;
 const stages=loc==='shop'?shopStages(lv):loc==='bus'?busStages(lv):storyStages(loc,lv,o.child);
 R={loc,lv,stages,i:0,cart:[],st:{},rec:stages.map(s=>({id:s.id,name:s.name,done:false,helps:0,retries:0,breaks:0,skipped:false})),started:Date.now(),milestones:[],plan:null,voice:!o.a11y.mute,
  total(){return this.cart.reduce((a,p)=>a+PRICES[p],0)}};
 root=document.createElement('div');root.className='play';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',T('Детский режим','Балалар режимі'));
 document.body.appendChild(root);document.body.style.overflow='hidden';
 root.addEventListener('click',onClick);root.addEventListener('keydown',onKey);
 if(o.pre&&o.pre.length)prestart();else stage(true);
}
function prestart(){const L=D.LOCS[R.loc];root.innerHTML=`<div class="play-top"><div class="bar" aria-hidden="true"><i style="width:0%"></i></div><button class="play-x" data-a="exit" aria-label="${T('Выйти','Шығу')}">${ic('x')}</button></div>
 <div class="play-stage"><div class="scene">${A.storyScene(R.loc,window.ICONS[L.icon],{tint:L.tint,label:tr(L.name)})}</div><div class="instr"><h2>${T('Перед началом','Бастамас бұрын')}</h2><p class="sub">${T('Возьми с собой то, что помогает:','Саған көмектесетін нәрсені ал:')}</p><div class="phr">${ctx.pre.map(h=>`<div class="hint ok">${ic(D.HELPS[h].icon)}<span>${tr(D.HELPS[h].n)}</span></div>`).join('')}</div></div></div>
 <div class="play-bot"><button class="pbtn go" data-a="begin">${ic('play')}<span class="lbl">${T('Начать','Бастау')}</span></button></div>`;
 speak(T('Перед началом возьми: ','Бастамас бұрын ал: ')+ctx.pre.map(h=>tr(D.HELPS[h].n)).join(', '));root.querySelector('[data-a=begin]').focus()}
function cur(){return R.stages[R.i]}
function st(){const s=cur();return R.st[s.id]||(R.st[s.id]={})}
function stage(say){const s=cur(),r=st();if(s.pre&&!r._pre){s.pre(r);r._pre=1}render();if(say)speak(s.h()+' '+(s.sub()||''))}
function render(msg){const s=cur(),r=st(),n=R.stages.length,pct=Math.round((R.i+(r.ok?1:0))/n*100);
 const fb=msg||r.msg;
 root.innerHTML=`<div class="play-top"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${R.i+1}" aria-label="${T('Шаг','Қадам')} ${R.i+1} / ${n}"><i style="width:${Math.max(4,pct)}%"></i></div><span class="small muted" style="font-weight:800;white-space:nowrap">${R.i+1} / ${n}</span><button class="play-x" data-a="exit" aria-label="${T('Выйти из занятия','Сабақтан шығу')}">${ic('x')}</button></div>
 <div class="play-stage"><div class="scene" id="scene">${s.scene(r)}</div>
 <div class="instr"><div class="say"><button class="voice ${R.voice?'':'off'}" data-a="voice" aria-label="${T('Озвучить','Дауыстау')}">${ic(R.voice?'volume-2':'volume-x')}</button><div><h2 id="instr">${esc(s.h())}</h2>${s.sub()?`<p class="sub" style="margin-top:8px">${esc(s.sub())}</p>`:''}</div></div>
 ${fb?`<div class="hint ${fb.k||''}" role="status">${ic(fb.k==='ok'?'circle-check':fb.k==='warm'?'info':'lightbulb')}<span>${esc(fb.t)}</span></div>`:''}
 ${s.extra?s.extra(r):''}
 ${r.ok?`<div class="row"><button class="btn btn-soft" data-a="again">${ic('rotate-ccw')}${T('Ещё раз','Тағы бір рет')}</button></div>`:''}</div></div>
 <div class="play-bot"><button class="pbtn help" data-a="help" aria-keyshortcuts="H">${ic('lightbulb')}<span class="lbl">${T('Подсказка','Көмек')}</span></button><button class="pbtn pause" data-a="break" aria-keyshortcuts="P">${ic('circle-pause')}<span class="lbl">${T('Перерыв','Үзіліс')}</span></button>${r.ok?'':`<button class="skip" data-a="skip">${T('Пропустить этап','Кезеңді өткізу')}</button>`}<button class="pbtn go" data-a="next" ${r.ok?'':'disabled'}>${ic('arrow-right')}<span class="lbl">${R.i===n-1?T('Готово','Дайын'):T('Дальше','Әрі қарай')}</span></button></div>`;
 const live=document.getElementById('live');if(live&&fb)live.textContent=fb.t;
}
function result(res){const s=cur(),r=st(),rec=R.rec[R.i];if(!res)return;
 if(res.ok){r.ok=true;r.hint=false;rec.done=true;r.msg={k:'ok',t:res.ok};if(res.milestone&&!rec.helps)R.milestones.push(res.milestone);if(res.plan)R.plan=res.plan;speak(res.ok);render();const nx=root.querySelector('[data-a=next]');nx&&nx.focus();return}
 if(res.retry){rec.retries++;r.msg={k:'warm',t:res.retry};speak(res.retry);render();const sc=document.getElementById('scene');sc&&sc.classList.add('shake');return}
 if(res.info){r.msg=res.say?{k:'',t:res.say}:r.msg;if(res.say)speak(res.say);render()}}
function onClick(e){const b=e.target.closest('button,[data-tap]');if(!b||!root.contains(b))return;const s=cur(),r=st();
 if(b.dataset.tap){if(r.ok&&s.id!=='list')return;result(s.tap&&s.tap(r,b.dataset.tap));return}
 const a=b.dataset.a;
 if(b.dataset.ph)return result(s.act(r,b.dataset.ph));
 if(b.dataset.pay)return result(s.act(r,'method',b.dataset.pay));
 if(b.dataset.note)return result(s.act(r,'note',b.dataset.note));
 if(b.dataset.act2)return result(s.act(r,b.dataset.act2));
 if(b.dataset.bus)return result(s.act(r,b.dataset.bus));
 if(b.dataset.ride)return result(s.act(r,b.dataset.ride));
 if(b.dataset.story)return result(s.act(r,b.dataset.story));
 if(b.dataset.plan)return result(s.act(r,b.dataset.plan));
 if(b.dataset.mood)return finish(+b.dataset.mood);
 if(a==='begin')return stage(true);
 if(a==='voice'){R.voice=!R.voice;if(R.voice){ctx.a11y={...ctx.a11y,mute:false};speak(s.h())}else{try{speechSynthesis.cancel()}catch(_){}ctx.a11y={...ctx.a11y,mute:true}}R.voiceToggled=true;return render()}
 if(a==='help'){R.rec[R.i].helps++;const t=s.help?s.help(r):'';r.msg={k:'',t};speak(t);return render()}
 if(a==='break')return calm();
 if(a==='resume'){clearInterval(breathT);return render()}
 if(a==='skip'){const rec=R.rec[R.i];rec.skipped=true;if(s.id==='basket'&&!R.cart.includes('milk'))R.cart.push('milk');if(s.id==='bread'&&!R.cart.some(p=>p==='bread'||p==='baguette'))R.cart.push('bread');return advance()}
 if(a==='again'){R.rec[R.i].retries++;R.st[s.id]={};if(s.id==='basket')R.cart=R.cart.filter(p=>p!=='milk');if(s.id==='bread')R.cart=R.cart.filter(p=>p!=='bread'&&p!=='baguette');return stage(true)}
 if(a==='next')return advance();
 if(a==='exit')return confirmExit();
 if(a==='exit-yes')return close(true);
 if(a==='exit-no')return render();
 if(a==='close')return close(false);
}
function onKey(e){const t=e.target;if((e.key==='Enter'||e.key===' ')&&t.dataset&&t.dataset.tap){e.preventDefault();t.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
 if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();const q=s=>root.querySelector(s);
 if(k==='escape'){e.preventDefault();(q('[data-a=resume]')||q('[data-a=exit-no]')||q('[data-a=exit]'))?.click()}
 else if(k==='h'||k==='р')q('[data-a=help]')?.click();else if(k==='p'||k==='з')q('[data-a=break]')?.click();else if(k==='v'||k==='м')q('[data-a=voice]')?.click()}
function advance(){if(R.i<R.stages.length-1){R.i++;stage(true);root.querySelector('#instr')?.focus?.()}else mood()}
function calm(){R.rec[R.i].breaks++;const h=(ctx.child.helps||[]).find(x=>x!=='pause')||'breath';
 const sc=root.querySelector('.play');const el=document.createElement('div');el.className='calm';el.setAttribute('role','dialog');el.setAttribute('aria-label',T('Перерыв','Үзіліс'));
 el.innerHTML=`<div><div class="orb" aria-hidden="true"></div><h2 id="br">${T('Вдох…','Дем ал…')}</h2><p class="lead" style="margin:12px 0 20px">${T('Отдыхаем сколько нужно. Это нормально.','Қанша керек болса, сонша демаламыз. Бұл қалыпты.')}</p><div class="hint ok" style="justify-content:center;margin-bottom:24px">${ic(D.HELPS[h].icon)}<span>${tr(D.HELPS[h].n)}</span></div><button class="pbtn go" style="margin:0 auto" data-a="resume">${ic('play')}<span class="lbl">${T('Продолжить','Жалғастыру')}</span></button></div>`;
 root.appendChild(el);el.querySelector('[data-a=resume]').focus();let on=true;clearInterval(breathT);
 if(!ctx.a11y.rm)breathT=setInterval(()=>{const t=document.getElementById('br');if(!t){clearInterval(breathT);return}on=!on;t.textContent=on?T('Вдох…','Дем ал…'):T('Выдох…','Дем шығар…')},4000);
 speak(T('Перерыв. Медленно вдыхаем и выдыхаем.','Үзіліс. Баяу дем аламыз, баяу шығарамыз.'))}
function confirmExit(){const el=document.createElement('div');el.className='calm';el.innerHTML=`<div style="max-width:440px"><h2>${T('Выйти из занятия?','Сабақтан шығасыз ба?')}</h2><p class="lead" style="margin:12px 0 24px">${T('Пройденные этапы сохранятся в дневнике. Вернуться можно в любой момент.','Өткен кезеңдер күнделікте сақталады. Кез келген уақытта қайта оралуға болады.')}</p><div class="row" style="justify-content:center"><button class="btn btn-soft btn-lg" data-a="exit-no">${T('Остаться','Қалу')}</button><button class="btn btn-primary btn-lg" data-a="exit-yes">${T('Выйти','Шығу')}</button></div></div>`;root.appendChild(el);el.querySelector('[data-a=exit-no]').focus()}
function mood(){root.innerHTML=`<div class="play-top"><div class="bar"><i style="width:100%"></i></div><button class="play-x" data-a="exit" aria-label="${T('Выйти','Шығу')}">${ic('x')}</button></div>
 <div class="play-stage"><div class="scene">${R.loc==='shop'?A.done({items:R.cart,label:T('Покупки','Сатып алынғандар')}):A.storyScene(R.loc,window.ICONS['party-popper'],{tint:'#DDEDE3',label:''})}</div>
 <div class="instr"><h2>${T('Получилось!','Болды!')}</h2>${R.loc==='shop'?`<div class="cart">${R.cart.map(p=>`<span class="chip sage">${pn(p)} · ${money(PRICES[p])}</span>`).join('')}<span>${T('Итого','Барлығы')}: <b>${money(R.total())}</b></span></div>`:''}
 <p class="sub">${T('Как ты себя чувствуешь?','Өзіңді қалай сезінесің?')}</p><div class="moods">${[0,1,2].map(k=>`<button data-mood="${k}">${A.face(k)}${[T('Трудно','Қиын'),T('Нормально','Орташа'),T('Хорошо','Жақсы')][k]}</button>`).join('')}</div></div></div><div class="play-bot"></div>`;
 speak(T('Получилось! Как ты себя чувствуешь?','Болды! Өзіңді қалай сезінесің?'));root.querySelector('[data-mood="2"]').focus()}
function record(mood,completed){return {id:'s'+Date.now(),loc:R.loc,level:R.lv,at:Date.now(),dur:Math.round((Date.now()-R.started)/1000),stages:R.rec,mood,completed,cart:R.loc==='shop'?R.cart.slice():null,total:R.loc==='shop'?R.total():null,milestones:R.milestones,plan:R.plan,voice:R.voice,voiceToggled:!!R.voiceToggled}}
function finish(m){const rec=record(m,true);ctx.onSave(rec);
 root.querySelector('.instr').innerHTML=`<h2>${T('Молодец!','Жарайсың!')}</h2><p class="lead">${T('Занятие сохранено. Можно показать взрослому.','Сабақ сақталды. Ересекке көрсетуге болады.')}</p><div class="row"><button class="btn btn-primary btn-lg" data-a="close">${ic('house')}${T('Вернуться к взрослому','Ересекке оралу')}</button></div>`;
 root.querySelector('[data-a=close]').focus();speak(T('Молодец!','Жарайсың!'))}
function close(partial){clearInterval(breathT);try{speechSynthesis.cancel()}catch(_){}
 if(partial&&R.rec.some(r=>r.done||r.skipped||r.breaks))ctx.onSave(record(null,false));
 root.remove();document.body.style.overflow='';const done=ctx.onClose;R=null;done&&done()}
return {start,PRICES,PN};
})();
