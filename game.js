// Единый источник названия и версии. CI берёт отсюда версию APK (см. docs/PROJECT_LOG.md).
const GAME={name:"Алхимическая лавка: Клоши",version:"0.7.1"};
document.title=GAME.name;{const v=document.getElementById("ver");if(v)v.textContent="v"+GAME.version}
const PARTS={zombie:["Гнилой палец зомби","Зуб зомби","Лоскут кожи со швами","Глаз в банке","Оторванное ухо зомби"],vampire:["Клык вампира","Лоскут плаща вампира","Перстень с рубином","Сфера чёрной крови","Голова летучей мыши"]};
const VESSELS=["Янтарная склянка с глазом","Зелёная двойная колба","Синяя витая ампула с биркой","Склянка с проволокой и черепом","Голубая ампула со спиралью","Красная колба с сургучом"];
const PART_EMOJI=["🖐️","🦷","🩹","👁️","👂"];
const VAMP_EMOJI=["🧛","🧥","💍","🩸","🦇"];
const PART_IMG={zombie:["zombie_01_finger","zombie_02_tooth","zombie_03_skin_patch","zombie_04_jar_eye","zombie_05_ear"].map(n=>`assets/parts/${n}.webp`),vampire:["vampire_01_fang","vampire_02_cape_scrap","vampire_03_signet_ring","vampire_04_black_blood","vampire_05_bat_head"].map(n=>`assets/parts/${n}.webp`)};
const VIAL_IMG=["vial_01_amber_eye","vial_02_green_gourd","vial_03_blue_spiral_tag","vial_04_purple_skull","vial_05_cyan_helix","vial_06_crimson_wax"].map(n=>`assets/vials/${n}.webp`);
const ICON={};PARTS.zombie.forEach((n,i)=>ICON[n]=PART_IMG.zombie[i]);PARTS.vampire.forEach((n,i)=>ICON[n]=PART_IMG.vampire[i]);VESSELS.forEach((n,i)=>ICON[n]=VIAL_IMG[i]);
const ico=n=>ICON[n]?`<img class="ico" src="${ICON[n]}" alt="">`:(ARTI[n]?`<span class="ico ico-emoji">${ARTI[n]}</span>`:"");
const DEFAULT={version:1,currency:{barter:20,sausage:10,papers:15,kloshoin:1000,diamonds:1},bag:{emptyCloche:100,vessels:Object.fromEntries(VESSELS.map(x=>[x,10])),parts:{},cloches:{},trash:0},collection:{zombie:false,vampire:false},screen:"map"};
let state;try{state={...DEFAULT,...JSON.parse(localStorage.getItem("clo-save")||"{}")};state.currency={...DEFAULT.currency,...state.currency};state.bag={...DEFAULT.bag,...state.bag};state.bag.vessels={...DEFAULT.bag.vessels,...state.bag.vessels};state.bag.parts=state.bag.parts||{};state.bag.cloches=state.bag.cloches||{};state.collection={...DEFAULT.collection,...state.collection}}catch(e){state=structuredClone(DEFAULT)}
if(state.screen==="bag")state.screen="vault";if(state.screen==="shop")state.screen="map";
const $=s=>document.querySelector(s);const save=()=>{localStorage.setItem("clo-save",JSON.stringify(state));updateCurrencies()};function updateCurrencies(){for(const k of Object.keys(state.currency))$("#"+k).textContent=state.currency[k]}
function setScreen(s){if(s==="map")mapView="world";state.screen=s;document.querySelectorAll(".bottom-nav button").forEach(b=>b.classList.toggle("active",b.dataset.screen===s));render();save()}
document.querySelectorAll(".bottom-nav button").forEach(b=>b.addEventListener("click",()=>setScreen(b.dataset.screen)));
function title(t){$("#screenTitle").textContent=t}
function render(){if(state.screen==="shop"&&prevScreen!=="shop")shopNewVisit();prevScreen=state.screen;document.querySelectorAll(".bottom-nav button").forEach(b=>b.classList.toggle("active",b.dataset.screen===state.screen));const root=$("#screen"),s=state.screen,T={fantiki:["Фантики",fantiki],kadry:["Кадры",kadry],shop:["Лавка",shop],portal:["Портал",portal],lab:["Лаба",labScreen],vault:["Склад",bag],map:["Карта",map]},[t,f]=T[s]||T.shop;if(s!=="portal")stopPortal();title(t);root.className="screen"+(s==="shop"?" shop-on":"")+(s==="map"?" map-on":"");root.innerHTML=f();bind()}
function fantiki(){return `<h2 class="section-title">Фантики</h2><div class="panel"><div class="empty">Здесь будут все ваши фантики: свёрнутые кадры и не только. Пока ящик пуст, лежит только коллекция существ.</div><div class="tabs"><button class="secondary" data-action="collection">📖 Коллекция</button></div></div>`}
/* ===== Кадры (v0.7.0): бараки, фигурки, карточки зомби ===== */
const KD_DIR="assets/cards/";
const KD_RAR={rukozhop:{n:"Рукожоп",c:"#a8855a",f:"rukozhop",w:560,h:781,win:[17.7,15.1,81.4,75.0],pl:[22,77.6,77.7,86.6]},pryamye:{n:"Прямые руки",c:"#b9c2c9",f:"pryamye",w:560,h:855,win:[13.8,9.6,86.4,78.6],pl:[12.3,83.4,87.9,91.8]},zolotye:{n:"Золотые руки",c:"#f0c056",f:"zolotye_zombie",w:560,h:819,win:[16.1,10.5,83.4,75.7],pl:[18.9,81.2,81.1,89.5]}};
const KD_LOOKS={rukozhop:["m_rukozhop1","m_rukozhop2","f_rukozhop1","f_rukozhop2"],pryamye:["m_pryamye1","m_pryamye2","f_pryamye1","f_pryamye2"],zolotye:["m_zolotye","f_zolotye"]};
const KD_NM=["Гриша","Петрович","Вася","Борис","Мефодий","Кузьма","Семён","Фёдор","Лёха","Тимофей","Аркадий","Захар"],KD_NF=["Люда","Зинка","Клава","Нюра","Тамара","Галя","Роза","Мариванна","Тоня","Зоя","Варвара","Лиза"];
const KD_ST=[["free","Свободные","🪑","Свободен"],["work","На грядках","🌱","На грядки"],["trip","В походе","🥾","В поход"],["rest","Отдыхают","💤","Отдых"]];
const KD_SPARK=[[22,18],[78,14],[50,8],[88,40],[12,52],[70,60],[30,72],[84,78],[16,88],[60,90]];
let kdMore={};
const kdPick=a=>a[Math.floor(Math.random()*a.length)];
function kdInit(){if(state.kd&&state.kd.list)return;state.kd={seq:0,list:[]};[["rukozhop","free"],["rukozhop","free"],["rukozhop","work"],["pryamye","work"],["pryamye","rest"]].forEach(([r,s])=>kdMake(r,s))}
function kdMake(rar,st){const look=kdPick(KD_LOOKS[rar]),f=look[0]==="f";const k={id:++state.kd.seq,look,rar,f,name:kdPick(f?KD_NF:KD_NM),lvl:1,st:st||"free"};state.kd.list.push(k);return k}
function kdRoll(){const r=Math.random();return r<.62?"rukozhop":r<.92?"pryamye":"zolotye"}
const kdNo=k=>"№"+String(k.id).padStart(4,"0");
function kadry(){kdInit();const L=state.kd.list;
 const secs=KD_ST.map(([st,name,ico])=>{const arr=L.filter(k=>k.st===st),cap=kdMore[st]?arr.length:30,shown=arr.slice(0,cap);
  const figs=shown.map(k=>`<button class="kd kd-${st}" data-kopen="${k.id}" style="--dl:-${((k.id*37)%100)/50}s;--du:${(1+((k.id*13)%10)/10).toFixed(2)}" aria-label="${k.name}"><img src="${KD_DIR}zombie/${k.look}.webp" alt="" draggable="false"><i class="kd-dot" style="background:${KD_RAR[k.rar].c}"></i></button>`).join("");
  return `<section class="kd-sec kd-s-${st}"><div class="kd-sec-h"><span>${ico} ${name}</span><b>${arr.length}</b></div>${arr.length?`<div class="kd-grid">${figs}</div>${arr.length>cap?`<button class="secondary kd-more" data-kmore="${st}">Показать ещё (${arr.length-cap})</button>`:""}`:`<div class="kd-none">Никого. Тишина и паутина.</div>`}</section>`}).join("");
 return `<div class="kd-head"><span class="muted">Всего кадров: <b class="qty">${L.length}</b></span><button class="secondary" data-khire="1">➕ Нанять · 5 🧦</button></div><div class="muted kd-note">Тест: найм и статусы пока вручную. Нажмите на фигурку, чтобы открыть карточку.</div>${secs}`}
function kdCard(k){const R=KD_RAR[k.rar],[x0,y0,x1,y1]=R.win,[p0,q0,p1,q1]=R.pl,fr=`${KD_DIR}frames/${R.f}.webp`,gold=k.rar==="zolotye";
 const holo=gold?`<div class="kd-holo" style="-webkit-mask-image:url(${fr});mask-image:url(${fr})"><i></i></div><div class="kd-sparks">${KD_SPARK.map(([x,y],i)=>`<span style="left:${x}%;top:${y}%;animation-delay:${(i*.37).toFixed(2)}s">✦</span>`).join("")}</div>`:"";
 return `<div class="kd-card" style="aspect-ratio:${R.w}/${R.h}"><div class="kd-win" style="left:${x0}%;top:${y0}%;width:${x1-x0}%;height:${y1-y0}%"><img class="kd-bg" src="${KD_DIR}bg/zombie.webp" alt=""><img class="kd-fig" src="${KD_DIR}zombie/${k.look}.webp" alt="${k.name}"></div><img class="kd-frame" src="${fr}" alt="">${holo}<div class="kd-plate" style="left:${p0}%;top:${q0}%;width:${p1-p0}%;height:${q1-q0}%"><b>${k.name}</b><small>Зомби ${kdNo(k)} · ${R.n}</small></div></div>`}
function kdSet(id,st){const k=state.kd.list.find(x=>x.id==id);if(!k)return;k.st=st;$("#modalRoot").innerHTML="";save();render()}
function kdOpen(k,fresh){const R=KD_RAR[k.rar];showModal(`${fresh?`<h2>🎉 Новый кадр</h2>`:""}<div class="kd-modal">${kdCard(k)}</div><div class="kd-info"><span>Уровень <b class="qty">${k.lvl}</b></span><span style="color:${R.c}">${R.n}</span></div><div class="kd-set">${KD_ST.map(([st,,,v])=>`<button class="${k.st===st?"primary":"secondary"}" data-kset="${st}" data-kid="${k.id}">${v}</button>`).join("")}</div>`);kdBindSet()}
 function kdBindSet(){document.querySelectorAll("#modalRoot [data-kset]").forEach(b=>b.addEventListener("click",()=>kdSet(b.dataset.kid,b.dataset.kset)))}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-kopen],[data-khire],[data-kmore]");if(!t)return;kdInit();
 if(t.dataset.kopen){const k=state.kd.list.find(x=>x.id==t.dataset.kopen);if(k)kdOpen(k)}
 else if(t.dataset.kmore){kdMore[t.dataset.kmore]=1;render()}
 else if(t.dataset.khire){if(state.currency.barter<5){showModal("<h2>🧦 Не хватает носков</h2><p>Биржа труда нежити принимает оплату только в носках. Нужно 5.</p>");return}state.currency.barter-=5;const k=kdMake(kdRoll(),"free");save();render();kdOpen(k,true)}});
const SHOP_GUESTS=["05_char_graveyard_keeper","04_char_poor_student"],SHOP_ITEMS=["03_item_cloche_black_bag"];let shopVisit=null,prevScreen="";
function shopNewVisit(){const last=shopVisit&&shopVisit.g,pool=SHOP_GUESTS.length>2?SHOP_GUESTS.filter(g=>g!==last):SHOP_GUESTS;shopVisit={g:kdPick(pool),i:kdPick(SHOP_ITEMS)}}
function shop(){const v=shopVisit||(shopNewVisit(),shopVisit);return `<div class="stage-wrap"><div class="stage"><img class="layer bg" src="assets/shop/bg.webp" alt="Полки лавки"><img class="layer owner" src="assets/shop/owner.webp" alt="Хозяин лавки"><div class="deal"><button class="frame" data-action="trade"><img src="assets/ui/${v.g}.webp" alt="Посетитель"></button><button class="frame" data-action="trade"><img src="assets/ui/${v.i}.webp" alt="Предмет"></button></div><img class="layer counter" src="assets/shop/counter.webp" alt="Прилавок"><button class="chip" style="left:4%;bottom:5%" data-action="lab">⚗️ Лаба</button><button class="chip" style="right:4%;bottom:5%" data-action="computer">🖥️ Клошито</button><button class="chip" style="right:4%;top:2%" data-action="collection">📖 Коллекция</button></div></div>`}
function map(){tdZoom=1;if(mapView==="interior"){title(CITY_B.find(x=>x.id===inHouse).name);return interiorView()}if(mapView==="market"){title("Рынок");return marketView()}if(mapView==="city"){title("Клошвиль");return cityView()}title("Карта");return worldView()}
function bag(){const rows=[["Пустые клоши",state.bag.emptyCloche]];for(const [n,q] of Object.entries(state.bag.vessels))rows.push([n,q]);for(const kind of ["zombie","vampire"])for(const n of PARTS[kind])rows.push([n,state.bag.parts[n]||0]);rows.push(["💩 Мусор",state.bag.trash]);for(const [n,q] of Object.entries(state.bag.cloches))rows.push([n,q]);for(const [n,q] of Object.entries(state.bag.artifacts||{}))rows.push(["🌟 "+n,q]);return `<h2 class="section-title">Склад</h2><div class="tabs"><button class="secondary" data-action="collection">📖 Коллекция</button><button class="secondary" data-action="lab">⚗️ В лабораторию</button></div><div class="panel">${rows.map(([n,q])=>`<div class="item-row"><span>${ico(n)}${n}</span><span><b class="qty">${q}</b> ${n.startsWith("Клош ")&&q>0?`<button class="secondary" data-action="disassemble" data-name="${n}">Разобрать</button>`:""}</span></div>`).join("")}</div>`}
function portal(){const kind=state.portalKind||"zombie";return `<div class="portal-head"><div><h2 class="section-title">${kind==="zombie"?"Гнилые топи":"Заброшенный чертог"}</h2><div class="muted">Нажимайте на пролетающие части</div></div><button class="secondary" data-action="map">К карте</button></div><div class="portal-field ${kind==="vampire"?"vampire":""}" id="portalField"><div class="empty">Нажмите «Начать сбор»</div></div><div style="display:flex;justify-content:center;gap:10px;margin-top:10px"><button class="primary" data-action="startPortal">Начать сбор · 25 сек.</button><b id="portalTimer" class="qty"></b></div>`}
function collection(){return `<h2 class="section-title">Коллекция клошей</h2><div class="collection-grid">${["zombie","vampire"].map(k=>{const open=state.collection[k];return `<div class="collect-card"><div class="${open?"":"silhouette"}">${k==="zombie"?"🧟":"🧛"}</div><div class="unknown">${open?(k==="zombie"?"Клош зомби":"Клош вампир"):"?"}</div><small>${open?"Открыт":"Ещё не найден"}</small></div>`}).join("")}</div>`}
function showModal(html){$("#modalRoot").innerHTML=`<div class="modal" data-action="close"><div class="modal-card" onclick="event.stopPropagation()">${html}<div class="modal-actions"><button class="secondary" data-action="close">Закрыть</button></div></div></div>`;bindModal()}
function labScreen(){const hasParts=[...PARTS.zombie,...PARTS.vampire].filter(n=>(state.bag.parts[n]||0)>0);return (`<h2 class="section-title">⚗️ Лаборатория</h2><div class="panel"><p class="muted">Один ингредиент + одна колба + пустой клош. Вероятность успеха — 70%.</p><label>Часть существа</label><select id="labPart">${hasParts.map(n=>`<option>${n}</option>`).join("")||"<option disabled>Нет частей — соберите в Портале</option>"}</select><label>Колба</label><select id="labVessel">${VESSELS.filter(n=>state.bag.vessels[n]>0).map(n=>`<option>${n}</option>`).join("")}</select><p class="muted">Пустых клошей: ${state.bag.emptyCloche}</p><button class="primary" data-action="brew" ${!hasParts.length||state.bag.emptyCloche<1?"disabled":""}>Начать эксперимент</button></div>`)}
function bind(){document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>action(b.dataset.action,b)))}
function bindModal(){document.querySelectorAll("#modalRoot [data-action]").forEach(b=>b.addEventListener("click",()=>action(b.dataset.action)))}
function action(a,el){if(a==="disassemble"){const n=el?.dataset?.name;if(!n||!state.bag.cloches[n])return;const kind=n.includes("зомби")?"zombie":"vampire";state.bag.cloches[n]--;if(!state.bag.cloches[n])delete state.bag.cloches[n];state.bag.emptyCloche++;const part=PARTS[kind][Math.floor(Math.random()*PARTS[kind].length)];state.bag.parts[part]=(state.bag.parts[part]||0)+1;save();render();return}if(a==="close"){$("#modalRoot").innerHTML="";return}if(a==="map"){setScreen("map");return}if(a==="portal-zombie"||a==="portal-vampire"){state.portalKind=a.endsWith("zombie")?"zombie":"vampire";setScreen("portal");return}if(a==="lab"){setScreen("lab");return}if(a==="trade"){showModal("<h2>🤝 Торговля</h2><p>Посетители и сделки появятся в следующей итерации.</p>");return}if(a==="computer"){openPC();return}if(a==="collection"){showModal(collection());return}if(a==="startPortal"){startPortal();return}if(a==="brew"){brew();return}}
function brew(){const part=$("#labPart")?.value,vessel=$("#labVessel")?.value;if(!part||!vessel||!state.bag.emptyCloche||!state.bag.vessels[vessel]||!state.bag.parts[part])return;state.bag.emptyCloche--;state.bag.vessels[vessel]--;state.bag.parts[part]--;const kind=PARTS.zombie.includes(part)?"zombie":"vampire";if(Math.random()<.7){const name=kind==="zombie"?"Клош зомби":"Клош вампир";state.bag.cloches[name]=(state.bag.cloches[name]||0)+1;state.collection[kind]=true;showModal(`<h2>✨ Успех!</h2><p>Получен <b>${name}</b>.</p>`)}else{state.bag.trash++;showModal("<h2>💩 Эксперимент не удался</h2><p>Получился только алхимический мусор.</p>")}save();render()}
let portalInterval=null,portalTick=null,portalEnd=0;function stopPortal(){clearInterval(portalInterval);clearInterval(portalTick);portalInterval=portalTick=null}function startPortal(){const field=$("#portalField");if(!field)return;stopPortal();field.innerHTML="";const kind=state.portalKind||"zombie",pool=PARTS[kind],emojis=kind==="zombie"?PART_EMOJI:VAMP_EMOJI;portalEnd=Date.now()+25000;function spawn(){if(Date.now()>=portalEnd){stopPortal();field.innerHTML='<div class="empty">Сбор завершён! Все пойманные части в сумке.</div>';{const t=$("#portalTimer");if(t)t.textContent=""}save();return}const idx=Math.floor(Math.random()*pool.length),el=document.createElement("button");el.className="flying-part";el.style.left=(2+Math.random()*50)+"%";el.style.top=(5+Math.random()*75)+"%";el.style.setProperty("--dur",(1.7+Math.random()*2.6)+"s");el.style.setProperty("--dx",(Math.random()*38-19)+"px");el.style.setProperty("--dy",(Math.random()*32-16)+"px");el.setAttribute("aria-label",pool[idx]);el.innerHTML='<img src="'+PART_IMG[kind][idx]+'" alt="" draggable="false">';el.onclick=()=>{state.bag.parts[pool[idx]]=(state.bag.parts[pool[idx]]||0)+1;el.remove();save()};field.append(el)}spawn();portalInterval=setInterval(spawn,850);portalTick=setInterval(()=>{const left=Math.max(0,Math.ceil((portalEnd-Date.now())/1000));const t=$("#portalTimer");if(t)t.textContent=left+" сек.";if(!left)clearInterval(portalTick)},250)}
/* ===== v0.3.0: компьютер и Клошито ===== */
const KL_LOTS={
"Гнилой палец зомби":["Вася_Некрополь","Палец. Сам отвалился, я ни при чём. Шевелится по настроению."],
"Зуб зомби":["Зубастик_1987","Зуб мудрости. Мудрости не обнаружено."],
"Лоскут кожи со швами":["Баба_Нюра_Шьёт","Лоскут с хорошими швами. Подойдёт на заплатку или на совесть."],
"Глаз в банке":["Око_за_Око","Смотрит с укором. Если отвернуться, смотрит ещё с укором."],
"Оторванное ухо зомби":["Слухач_Петрович","Ухо слушает. Что именно, не уточняю."],
"Клык вампира":["Граф_Не_Тот","Клык почти новый. Пользовался только по праздникам."],
"Лоскут плаща вампира":["Плащ_и_Драма","Кусок плаща. Пахнет сыростью и драмой."],
"Перстень с рубином":["Скупка_Склеп_24","Рубин, возможно, стеклянный, но с историей."],
"Сфера чёрной крови":["Донор_Не_Спрашивай","Чёрная кровь, группа не определена. Самовывоз."],
"Голова летучей мыши":["Мышь_Без_Тела","Голова мыши. Туловище продано отдельно."]
};
const KL_ART={id:"Трусы чёрные кружевные (б/у)",seller:"Анжела_Из_Склепа",desc:"Чёрные, кружевные, одни. Носились на собрании жильцов, не стираны с 2019 года: это часть ауры. Торг уместен, но не будет.",price:99};
const KL_PRICE=10;
const ARTI={};ICON[KL_ART.id]="assets/art/panties_framed.webp";
const SITES=[
{id:"klosito",ico:"🛒",name:"Клошито"},
{id:"klozon",ico:"📦",name:"Клозон",err:["Клозон","Ошибка 404: ваша посылка где-то между мирами. Ожидайте в прошлый вторник."]},
{id:"klomarket",ico:"🏪",name:"Клошмаркет",err:["Клошмаркет","Маркет откроется, когда закончатся клоши. Клоши не заканчиваются."]},
{id:"sbor",ico:"🏦",name:"Сборбанк",err:["Сборбанк","Банк на обеде. Обед идёт с 1998 года. Не звоните."]},
{id:"gnilo",ico:"🍇",name:"Гнилоберри",err:["Гнилоберри","Ваш заказ закончился раньше, чем вы его оформили. Рейтинг магазина: 1,3★ (40 000 отзывов)."]},
{id:"tlender",ico:"💘",name:"Тлендер",err:["Тлендер","Подходящих профилей рядом нет. Есть неподходящие, но они не дышат."]}
];
let pcView="desktop",pcMsg="";
function klRoll(){const all=[...PARTS.zombie,...PARTS.vampire],pick=[];while(pick.length<4){const n=all[Math.floor(Math.random()*all.length)];if(!pick.some(p=>p.name===n))pick.push({name:n,stock:1+Math.floor(Math.random()*3)})}state.klosito.offer=pick}
function klInit(){const k=state.klosito=(state.klosito&&typeof state.klosito==="object")?state.klosito:{};if(k.panties===undefined)k.panties=1;state.bag.artifacts=state.bag.artifacts||{};if(!Array.isArray(k.offer)||!k.offer.length)klRoll()}
function openPC(){klInit();pcView="desktop";pcMsg="";save();drawPC()}
function pcClock(){const d=new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
function money(cur,n){const src=cur==="kloshoin"?"assets/ui/coin.webp":"assets/ui/15_curr_toilet_paper_pyramid.webp";return `<img src="${src}" alt="">${n}`}
function klBuyArt(){const k=state.klosito;if(!k.panties)return;if(state.currency.kloshoin<KL_ART.price){pcMsg="Не хватает Клошкоинов. Продавец прислал смеющийся смайлик.";return}state.currency.kloshoin-=KL_ART.price;k.panties--;state.bag.artifacts[KL_ART.id]=(state.bag.artifacts[KL_ART.id]||0)+1;pcMsg="Куплено: "+KL_ART.id+". Лежит на складе.";save()}
function klBuyPart(i){const o=state.klosito.offer[i];if(!o||o.stock<1)return;if(state.currency.papers<KL_PRICE){pcMsg="Не хватает ценных бумаг. Продавец просит принести ещё.";return}state.currency.papers-=KL_PRICE;o.stock--;state.bag.parts[o.name]=(state.bag.parts[o.name]||0)+1;pcMsg="Куплено: "+o.name+". Лежит на складе.";save()}
function pcAct(k,v){
 if(k==="off"){$("#modalRoot").innerHTML="";return}
 if(k==="desk"){pcView="desktop";pcMsg=""}
 else if(k==="site"){const s=SITES.find(x=>x.id===v);pcView=s.err?"err:"+s.id:"klosito";pcMsg=""}
 else if(k==="buyart")klBuyArt();
 else if(k==="buy")klBuyPart(+v);
 else if(k==="reroll"){klRoll();pcMsg="Лента обновлена. Старые лоты ушли в никуда.";save()}
 drawPC()}
function klLot(img,art,title,seller,desc,price,stock,btn){return `<div class="lot${art?" art":""}"><div class="lot-img">${img}</div><div class="lot-main"><h3>${art?'<span class="badge">АРТЕФАКТ</span>':""}${title}</h3><small>Продавец: ${seller}</small><p>${desc}</p><div class="lot-buy"><span class="price">${price}</span><span class="stock">${stock}</span>${btn}</div></div></div>`}
function klositoWin(){
 const k=state.klosito,c=state.currency;
 const soldArt=k.panties<1;
 const art=klLot(`<img src="${ICON[KL_ART.id]}" alt="">`,true,KL_ART.id,KL_ART.seller,KL_ART.desc,money("kloshoin",KL_ART.price),soldArt?"":"В наличии: 1",`<button class="pc-btn buy" data-pc="buyart" ${soldArt?"disabled":""}>${soldArt?"Продано":"Купить"}</button>`);
 const parts=k.offer.map((o,i)=>{const d=KL_LOTS[o.name];const sold=o.stock<1;return klLot(`<img src="${ICON[o.name]}" alt="">`,false,o.name,d[0],d[1],money("papers",KL_PRICE)+" за 1 шт.",sold?"":"В наличии: "+o.stock,`<button class="pc-btn buy" data-pc="buy:${i}" ${sold?"disabled":""}>${sold?"Продано":"Купить"}</button>`)}).join("");
 return `<div class="pc-win"><div class="pc-title"><span>Клошито — Клошплорер 98</span><button class="pc-x" data-pc="desk" aria-label="Закрыть">✕</button></div><div class="pc-addr">http://klosito.kl/лоты</div><div class="pc-body"><div class="kl-head"><span class="kl-logo"><i>К</i><i>л</i><i>о</i><i>ш</i><i>и</i><i>т</i><i>о</i></span><small>Объявления, которые лучше не читать</small></div><div class="kl-wallet">Кошелёк: <span class="price">${money("kloshoin",c.kloshoin)}</span><span class="price">${money("papers",c.papers)}</span></div>${pcMsg?`<div class="pc-msg">${pcMsg}</div>`:""}<h4 class="kl-sec">Артефакты</h4>${art}<h4 class="kl-sec">Свежее: части существ</h4>${parts}<button class="pc-btn" data-pc="reroll">Обновить ленту</button></div></div>`}
function drawPC(){
 let win="",dlg="",desk="";
 if(pcView==="klosito")win=klositoWin();
 else{desk=`<div class="pc-desk">${SITES.map(s=>`<button class="pc-icon" data-pc="site:${s.id}"><i>${s.ico}</i>${s.name}</button>`).join("")}</div>`;
  if(pcView.startsWith("err:")){const s=SITES.find(x=>x.id===pcView.slice(4));dlg=`<div class="pc-dlg"><div class="pc-title"><span>${s.err[0]}</span></div><div class="pc-dlg-body"><b>⚠️</b><p>${s.err[1]}</p></div><button class="pc-btn" data-pc="desk">OK</button></div>`}}
 const root=$("#modalRoot");
 root.innerHTML=`<div class="pc">${desk}${win}${dlg}<div class="pc-task"><button class="pc-btn" data-pc="off">⏻ Выключить</button>${pcView==="klosito"?'<span class="pc-tab">Клошито</span>':""}<span class="pc-clock">${pcClock()}</span></div></div>`;
 root.querySelector(".pc").addEventListener("click",e=>{const b=e.target.closest("[data-pc]");if(!b||b.disabled)return;const [k,v]=b.dataset.pc.split(":");pcAct(k,v)})}
/* ===== v0.4.0: торговая местность на карте ===== */
const TD_DIR="assets/trading_district/";
/* x,y — точка низа здания на сцене (%), w — ширина здания (% сцены).
   props: [файл, x%, y%, w% (от ширины здания), эффект, длит. с, задержка с, доп.] — x,y считаются по исходной (не зеркальной) картинке */
const TD=[
{id:"socks",name:"Носочная мануфактура",x:24,y:18.5,w:22.5,flip:true,props:[
 ["sock_1",5,62,8,"sw",3.1,0],["sock_4",11,65,8,"sw",2.7,-1],["sock_5",17,68,8,"sw",3.4,-2],
 ["sock_2",84,60,7,"sw",3.3,-.5],["sock_3",89,62,7,"sw",2.9,-1.7],["sock_6",94,64,7,"sw",3.6,-2.4]]},
{id:"sausage",name:"Колбасный завод",x:76,y:32.2,w:31,flip:false,props:[
 ["sausage_1",6,66,6,"sw",3.2,0],["sausage_2",12,67,6,"sw",2.8,-1],["sausage_3",18,68,6,"sw",3.5,-2],
 ["sausage_5",36,74,6,"sw",3,-1.4],["sausage_6",44,76,6,"sw",3.3,-.6],["sausage_4",87,60,8,"sw",2.4,-.8,"a:14deg"]],
 smoke:[61,4]},
{id:"bourse",name:"Биржа туалетной бумаги",x:23,y:46.2,w:28,flip:true,props:[
 ["paper_5",36,29,9,"sw",3.6,0,"a:6deg"],["paper_6",64,29,10,"sw",4.1,-1.5,"a:7deg"],
 ["paper_1",17,35,9,"rock",4.2,0],["paper_2",80,45,9,"rock",5,-2],["paper_3",93,36,8,"rock",4.6,-1],["paper_4",49,2,6,"rock",3.8,-.7]]},
{id:"gems",name:"Дом камней",x:80,y:56.2,w:28,flip:true,props:[
 ["gem_1",8,90,7,"glint",3.2,0],["gem_2",24,98,6,"glint",2.6,-1],["gem_3",58,99,6,"glint",3.6,-.4],
 ["gem_4",90,88,6,"glint",2.9,-2],["gem_5",40,102,6,"glint",3.3,-1.2],["gem_6",76,100,6,"glint",3.9,-2.6]]},
{id:"mint",name:"Монетный дом",x:19,y:75.2,w:28,flip:false,props:[
 ["coin_1",66,14,6,"pop",9,0],["coin_3",66,14,6,"pop",9,-3],["coin_4",66,14,6,"pop",9,-6],
 ["coin_2",78,58,13,"flip",3.4,0],["coin_5",58,56,5,"slide",7,0],["coin_6",58,56,5,"slide",7,-3.5]],
 smoke:[66,14]},
{id:"surprise",name:"Дом сюрпризов",x:78,y:81.2,w:27,flip:true,orbit:true,props:[
 ["sur_hourglass",50,50,10,"orb",14,0,"rx:62;ry:34"],["sur_umbrella",50,50,12,"orb",17,-4,"rx:70;ry:30"],
 ["sur_key",50,50,9,"orb",12,-7,"rx:58;ry:40"],["sur_ball",50,50,10,"orb",19,-2,"rx:74;ry:36"],
 ["sur_coffin",50,50,12,"orb",23,-9,"rx:66;ry:28"],["sur_lantern",50,50,8,"orb",15,-5,"rx:56;ry:44"],
 ["sur_mask",50,50,10,"orb",21,-12,"rx:72;ry:42"],["sur_bottle",50,50,7,"orb",16,-10,"rx:64;ry:38"],
 ["sur_spider",50,50,12,"orb",26,-14,"rx:68;ry:32"]]}
];
/* множители размера предметов по типу эффекта: подгонка масштаба без правки каждого предмета */
const TD_SCALE={sw:1.4,rock:1.35,glint:1.45,pop:1.9,slide:1.9,flip:1.5,orb:1.8};
const TD_TEXT={
socks:"Носочная мануфактура. Принимает носки и выдаёт взамен то, чего не жалко. Сейчас закрыта: у мастера один носок потерялся, ищет по всему цеху.",
sausage:"Колбасный завод-коптильня. Здесь коптят всё, что подозрительно пахнет. Витрина пока пуста, но труба дымит с самого утра.",
bourse:"Биржа ценных бумаг. Курс туалетной бумаги сегодня растёт. Брокеры просят не шуметь: рулоны нервничают.",
gems:"Дом камней. Каждый камень стоит дороже предыдущего. Охранник уверяет, что кристаллы растут сами и их не крадут.",
mint:"Монетный дом. Печатает Клошкоины круглосуточно. Качество не гарантируется, зато звон отличный.",
surprise:"Дом сюрпризов. Внутри что-то есть. Предметы вокруг дома уже вылетели оттуда и возвращаться не собираются. Вход пока закрыт."};
function tdProp(b,pr){
 const [f,x,y,w0,fx,d,dl,ex]=pr,o={},w=+(w0*(TD_SCALE[fx]||1)).toFixed(1);
 if(ex)ex.split(";").forEach(t=>{const [k,v]=t.split(":");o[k]=v});
 const px=b.flip&&fx!=="orb"?100-x:x;
 const v=`--d:${d}s;--dl:${dl}s;${o.a?`--a:${o.a};`:""}${o.rx?`--rx:${(o.rx/w*100).toFixed(0)}%;--ry:${(o.ry/w*100).toFixed(0)}%;`:""}`;
 if(fx==="orb")return `<span class="td-p orb" style="left:${x}%;top:${y}%;width:${w}%;margin-left:-${w/2}%;${v}"><img src="${TD_DIR}props/${f}.webp" alt="" draggable="false"></span>`;
 return `<span class="td-p ${fx}" style="left:${px}%;top:${y}%;width:${w}%;margin-left:-${w/2}%;${v}"><img src="${TD_DIR}props/${f}.webp" alt="" draggable="false"></span>`}
function tdScene(){
 const sm=b=>b.smoke?[0,1,2].map(i=>{const x=b.flip?100-b.smoke[0]:b.smoke[0];return `<i class="td-smoke" style="left:${x}%;top:${b.smoke[1]}%;--dl:${-i*1.7}s"></i>`}).join(""):"";
 return `<div class="td-scene" id="tdScene" style="background-image:url(${TD_DIR}map.webp)">${TD.map(b=>`<button class="td-b" data-td="${b.id}" aria-label="${b.name}" style="left:${b.x}%;top:${b.y}%;width:${b.w}%;z-index:${Math.round(b.y)}"><img class="td-img${b.flip?" flip":""}" src="${TD_DIR}buildings/${b.id}.webp" alt="" draggable="false">${sm(b)}${b.props.map(pr=>tdProp(b,pr)).join("")}</button>`).join("")}</div>`}
function tdOpen(id){const b=TD.find(x=>x.id===id);showModal(`<h2>${b.name}</h2><p>${TD_TEXT[id]}</p>`)}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-td]");if(t)tdOpen(t.dataset.td)});
/* зум карты: ширина сцены = zoom × ширина окна; всё внутри сцены задано в процентах, поэтому масштабируется само */
let tdZoom=1;
function tdSetZoom(z,cx,cy){const v=$("#tdView"),sc=$("#tdScene");if(!v||!sc)return;z=Math.max(1,Math.min(3,z));const k=z/tdZoom;if(k===1)return;cx=cx??v.clientWidth/2;cy=cy??v.clientHeight/2;const px=v.scrollLeft+cx,py=v.scrollTop+cy;tdZoom=z;sc.style.width=(z*100)+"%";v.scrollLeft=px*k-cx;v.scrollTop=py*k-cy}
(function(){let d0=0,z0=1;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 document.addEventListener("touchstart",e=>{const v=e.target.closest&&e.target.closest("#tdView");if(v&&e.touches.length===2){d0=dist(e.touches);z0=tdZoom}},{passive:true});
 document.addEventListener("touchmove",e=>{const v=$("#tdView");if(!v||!d0||e.touches.length!==2||!v.contains(e.target))return;e.preventDefault();const r=v.getBoundingClientRect();tdSetZoom(z0*dist(e.touches)/d0,(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,(e.touches[0].clientY+e.touches[1].clientY)/2-r.top)},{passive:false});
 document.addEventListener("touchend",e=>{if(e.touches.length<2)d0=0});
 document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-zoom]");if(b)tdSetZoom(tdZoom*(b.dataset.zoom==="in"?1.5:1/1.5))})})();
/* ===== v0.5.2: карта мира (5 меток), рынок и Клошвиль (одна большая сцена) ===== */
let mapView="world",inHouse="imp",inNight=false;
const CITY_DIR="assets/city/";
const WORLD=[
{id:"city",name:"Клошвиль",x:50,y:15,r:54,img:"marker_city.webp"},
{id:"market",name:"Рынок",x:26,y:41,r:46,img:"marker_market.webp"},
{id:"hunt",name:"Охота",x:74,y:41,r:46,img:"marker_hunt.webp"},
{id:"shop",name:"Лавка",x:26,y:68,r:46,emoji:"🏚️"},
{id:"s2",name:"???",x:74,y:68,r:46,stub:1}];
const WORLD_ROADS=[[50,15,26,41],[50,15,74,41],[26,41,74,41],[26,41,26,68],[74,41,74,68],[26,68,74,68]];
function worldView(){
 const roads=WORLD_ROADS.map(([a,b,c,d])=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`).join("");
 const ms=WORLD.map(m=>`<button class="wm-m${m.stub?" stub":""}" data-world="${m.id}" style="left:${m.x}%;top:${m.y}%;--r:${m.r}px"><span class="wm-disc">${m.stub?"?":m.emoji?`<i class="wm-emo">${m.emoji}</i>`:`<img src="${CITY_DIR}${m.img}" alt="" draggable="false">`}</span><span class="wm-name">${m.name}</span></button>`).join("");
 return `<div class="wm"><div class="wm-bg"></div><svg class="wm-roads" viewBox="0 0 100 100" preserveAspectRatio="none">${roads}</svg>${ms}<button class="chip wm-coll" data-action="collection">📖 Коллекция</button></div>`}
function marketView(){return `<div class="td-wrap"><div class="td-view" id="tdView">${tdScene()}</div><div class="td-zoom"><button data-zoom="out" aria-label="Уменьшить">−</button><button data-zoom="in" aria-label="Приблизить">+</button></div><button class="wm-back" data-mapview="world">← Карта</button></div>`}
/* дома города: x,y — центр участка (%), w — ширина дома (% сцены); низ дома чуть ниже центра участка */
const CITY_B=[
{id:"imp",name:"Дом бесов-бухгалтеров",x:20.1,y:14.5,w:11.5,txt:"Здесь считают всё, включая ваши долги. Счёты на крыше не простаивают ни ночью, ни днём."},
{id:"skeleton",name:"Костница скелетов",x:80.5,y:14.4,w:11.5,txt:"Стропила из рёбер, колокольчики из мелких косточек. Соседи жалуются на звон по ночам."},
{id:"zombie",name:"Хижина зомби",x:14.9,y:23.1,w:11.5,txt:"Крыша заплатана чем попало и держится из принципа. Внутри пахнет, но жильцов всё устраивает."},
{id:"vampire",name:"Склеп-особняк вампиров",x:85.6,y:23,w:11.5,txt:"Шторы всегда задёрнуты. Ключа у вас нет и не будет."}];
function cityHouses(){return CITY_B.map(b=>`<button class="td-b cb" data-cb="${b.id}" aria-label="${b.name}" style="left:${b.x}%;top:${b.y+3.4}%;width:${b.w}%;z-index:${Math.round(b.y)}"><img class="td-img" src="${CITY_DIR}buildings/${b.id}.webp" alt="" draggable="false"></button>`).join("")}
function cityView(){return `<div class="td-wrap"><div class="td-view" id="tdView"><div class="td-scene cy-scene" id="tdScene" style="background-image:url(${CITY_DIR}city.webp)">${cityHouses()}</div></div><div class="td-zoom"><button data-zoom="out" aria-label="Уменьшить">−</button><button data-zoom="in" aria-label="Приблизить">+</button></div><button class="wm-back" data-mapview="world">← Карта</button></div>`}
document.addEventListener("click",e=>{
 const t=e.target.closest&&e.target.closest("[data-world],[data-mapview],[data-cb]");if(!t)return;
 if(t.dataset.world){const id=t.dataset.world;
  if(id==="city"){mapView="city";render()}
  else if(id==="shop"){mapView="world";setScreen("shop")}
  else if(id==="market"){mapView="market";render()}
  else if(id==="hunt"){showModal(`<h2>🎯 Охота</h2><p>Куда отправимся за частями существ?</p><div class="modal-actions"><button data-hunt="zombie">🧟 Гнилые топи</button><button data-hunt="vampire">🦇 Чертог</button></div>`);document.querySelectorAll("#modalRoot [data-hunt]").forEach(b=>b.addEventListener("click",()=>{$("#modalRoot").innerHTML="";state.portalKind=b.dataset.hunt;setScreen("portal")}))}
  else showModal("<h2>???</h2><p>Дорога туда ещё не проложена. Картограф уверяет, что дальше только слухи и грибы.</p>")}
 else if(t.dataset.cb){const b=CITY_B.find(x=>x.id===t.dataset.cb);{showModal(`<h2>${b.name}</h2><p>${b.txt}</p><div class="modal-actions"><button data-enter="${b.id}">Войти</button></div>`);document.querySelectorAll("#modalRoot [data-enter]").forEach(x=>x.addEventListener("click",()=>{$("#modalRoot").innerHTML="";inHouse=x.dataset.enter;mapView="interior";render()}))}}
 else if(t.dataset.mapview){mapView=t.dataset.mapview;render()}

});
/* интерьер дома: общий каркас, точки света одинаковы для всех типов (x,y — % ширины и высоты картинки 1449×2576) */
const IN_LAMPS=[[35.3,38.2],[64.7,38.2],[35.9,57.4],[66.8,57.4],[33,78.4],[64.3,78.4],[40.4,61.3],[59.5,61.3],[40.4,83.9],[59.5,83.9],[30.4,43.1],[69.7,43.1]];
const IN_COLOR={imp:"255,176,70",skeleton:"140,255,160",zombie:"160,235,90",vampire:"255,95,70"};
function interiorView(){
 const rgb=IN_COLOR[inHouse];
 const glows=IN_LAMPS.map(([x,y],i)=>`<i class="in-glow" style="left:${x}%;top:${y}%;--c:${rgb};--dl:${-(i*0.37).toFixed(2)}s"></i>`).join("");
 return `<div class="td-wrap"><div class="td-view" id="tdView"><div class="td-scene in-scene${inNight?" night":""}" id="tdScene"><img class="in-img" src="assets/interior/${inHouse}.webp" alt="" draggable="false"><div class="in-dark"></div>${glows}</div></div><div class="td-zoom"><button data-zoom="out" aria-label="Уменьшить">−</button><button data-zoom="in" aria-label="Приблизить">+</button></div><button class="wm-back" data-mapview="city">← Город</button><button class="cy-toggle" data-night="1">${inNight?"☀️ День":"🌙 Ночь"}</button></div>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-night]");if(t){inNight=!inNight;render()}});
updateCurrencies();render();
