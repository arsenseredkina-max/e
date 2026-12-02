const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const cases = [
 {id:'starter',name:'ПЕРВЫЙ ШАГ',desc:'Базовый набор для начинающего рейдера.',theme:'',mark:'01'},
 {id:'forest',name:'ЛЕСНОЙ РЕЙД',desc:'Снаряжение для вылазок за пределы базы.',theme:'greenish',mark:'02'},
 {id:'arctic',name:'ХОЛОДНЫЙ ФРОНТ',desc:'Предметы для суровых зимних условий.',theme:'blueish',mark:'03'}
];
const loot = [
 {name:'Ржавый топор',icon:'⚒',rarity:'COMMON',color:'#b8a18a',value:100},
 {name:'Полевой рюкзак',icon:'▣',rarity:'UNCOMMON',color:'#70b99b',value:180},
 {name:'Тактическая маска',icon:'◉',rarity:'RARE',color:'#72a9dc',value:260},
 {name:'Штурмовой шлем',icon:'⬟',rarity:'EPIC',color:'#bd86d9',value:400},
 {name:'Красный карабин',icon:'⌁',rarity:'LEGENDARY',color:'#ed646b',value:650},
 {name:'Металлическая броня',icon:'◈',rarity:'RARE',color:'#72a9dc',value:300}
];
let state={points:1000,inventory:[],selectedSource:null,selectedTarget:null,sort:false};
let lastReward=null;
function save(){try{localStorage.setItem('rustRedDemo',JSON.stringify(state))}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem('rustRedDemo'));if(s&&Array.isArray(s.inventory)){state={...state,...s};}}catch(e){}}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300)}
function updateHeader(){$('#points').textContent=state.points.toLocaleString('ru-RU');$('#inventoryCount').textContent=state.inventory.length;$('#invTotal').textContent=`${state.inventory.length} ПРЕДМЕТОВ`}
function renderCases(){$('#casesGrid').innerHTML=cases.map(c=>`<article class="case-card"><div class="case-visual ${c.theme}"><span class="case-ribbon">RUST RED / DROP ${c.mark}</span><div class="case-box">R</div></div><div class="case-info"><h3>${c.name}</h3><p>${c.desc}</p><div class="case-bottom"><span class="free-tag">● БЕСПЛАТНО</span><button class="open-btn" data-case="${c.id}">ОТКРЫТЬ КЕЙС ↗</button></div></div></article>`).join('')}
function renderInventory(){
 const arr=[...state.inventory];if(state.sort)arr.sort((a,b)=>b.value-a.value);
 $('#inventoryGrid').innerHTML=arr.map(item=>`<div class="inventory-item"><div class="item-art" style="color:${item.color}">${item.icon}</div><div class="item-name">${item.name}</div><div class="item-rarity" style="color:${item.color}">${item.rarity} · ${item.value} ОЧКОВ</div></div>`).join('');
 $('#emptyInventory').classList.toggle('show',arr.length===0);updateHeader();renderUpgradeInventory();
}
function renderUpgradeInventory(){
 const el=$('#upgradeInventory');$('#upgradeItemCount').textContent=`${state.inventory.length} ПРЕДМЕТОВ`;
 el.innerHTML=state.inventory.map((item,i)=>`<button class="select-item ${state.selectedSource===i?'selected':''}" data-item="${i}"><div class="item-art" style="color:${item.color}">${item.icon}</div><div class="item-name">${item.name}</div><div class="item-rarity" style="color:${item.color}">${item.rarity}</div></button>`).join('')||'<div class="tiny-note">Сначала получи предмет в бесплатном кейсе.</div>';
 updateUpgradeSlots();
}
function updateUpgradeSlots(){
 const src=state.selectedSource!==null?state.inventory[state.selectedSource]:null;
 const tgt=state.selectedTarget;
 $('#sourceSlot').innerHTML=src?`<div class="target-icon" style="color:${src.color}">${src.icon}</div><b>${src.name}</b><small>${src.value} виртуальных очков</small>`:'<div class="slot-plus">＋</div><b>ВЫБЕРИ ПРЕДМЕТ</b><small>Нажми на карточку ниже</small>';
 $('#targetSlot').innerHTML=tgt?`<div class="target-icon" style="color:${tgt.color}">${tgt.icon}</div><b>${tgt.name}</b><small>${tgt.value} виртуальных очков</small>`:'<div class="target-icon">✦</div><b>ЦЕЛЕВОЙ УРОВЕНЬ</b><small>Выбери цель апгрейда</small>';
 const chance=src&&tgt?Math.max(10,Math.min(90,Math.round(src.value/tgt.value*75))):0;
 $('#chanceValue').textContent=chance?`${chance}%`:'—';$('#chanceMeter').style.width=chance+'%';
 $('#upgradeBtn').disabled=!(src&&tgt&&src!==tgt);$('#upgradeBtn').textContent=src&&tgt?'ЗАПУСТИТЬ ДЕМО-АПГРЕЙД':'ВЫБРАТЬ ПРЕДМЕТЫ';
}
function navigate(page){
 $$('.page').forEach(p=>p.classList.remove('active'));$('#page-'+page).classList.add('active');
 $$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 $('#crumbName').textContent=({cases:'КЕЙСЫ',upgrade:'АПГРЕЙД',inventory:'ИНВЕНТАРЬ'})[page];
 $('#sidebar').classList.remove('open');if(page==='inventory')renderInventory();if(page==='upgrade')renderUpgradeInventory();window.scrollTo({top:0,behavior:'smooth'});
}
function openCase(id){
 // Free, non-monetary demo reward. No purchase, cash-out or real-value items.
 const weights=[32,25,18,13,8,4];let r=Math.random()*100,idx=0;
 for(let i=0;i<weights.length;i++){r-=weights[i];if(r<=0){idx=i;break}}
 const item={...loot[idx],uid:Date.now()+Math.random()};
 state.inventory.push(item);lastReward=item;save();renderInventory();
 $('#resultRarity').textContent=item.rarity+' ITEM';$('#resultRarity').style.color=item.color;
 $('#resultArt').textContent=item.icon;$('#resultArt').style.color=item.color;
 $('#resultName').textContent=item.name;$('#resultDesc').textContent='Предмет добавлен в твой виртуальный демо-инвентарь.';
 $('#modal').classList.add('show');
}
function upgrade(){
 const a=state.selectedSource,b=state.selectedTarget;if(a===null||!b)return;
 const source=state.inventory[a];if(!source)return;
 const chance=Math.max(10,Math.min(90,Math.round(source.value/b.value*75)));
 const success=Math.random()*100<chance;
 if(success){
   state.inventory.splice(a,1);state.inventory.push({...b,uid:Date.now()+Math.random()});
   toast('Улучшение успешно! Предмет обновлён.');
 }else{state.inventory.splice(a,1);toast('В демо-симуляции улучшение не удалось. Предмет использован.')}
 state.selectedSource=null;state.selectedTarget=null;save();renderInventory();updateUpgradeSlots();
}
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-page]');if(nav)navigate(nav.dataset.page);
 const go=e.target.closest('[data-goto]');if(go)navigate(go.dataset.goto);
 const c=e.target.closest('[data-case]');if(c)openCase(c.dataset.case);
 const item=e.target.closest('[data-item]');if(item){const i=Number(item.dataset.item);if(state.selectedSource===null||state.selectedSource===i){state.selectedSource=i;state.selectedTarget=null;}else{state.selectedTarget=state.inventory[i];}renderUpgradeInventory();}
});
$('#menuToggle').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#scrollCases').addEventListener('click',()=>$('#caseList').scrollIntoView({behavior:'smooth'}));
$('#closeModal').addEventListener('click',()=>$('#modal').classList.remove('show'));
$('#resultDone').addEventListener('click',()=>{$('#modal').classList.remove('show');toast('Предмет сохранён в инвентаре')});
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))$('#modal').classList.remove('show')});
$('#upgradeBtn').addEventListener('click',upgrade);
$('#sortInventory').addEventListener('click',()=>{state.sort=!state.sort;renderInventory();$('#sortInventory').textContent=state.sort?'СНАЧАЛА ДОРОГИЕ ↕':'СОРТИРОВАТЬ ↕'});
load();renderCases();renderInventory();updateHeader();


// Steam account integration. Authentication and the demo balance are verified server-side.
let currentAccount = null;
const authNote = (message) => {
 const el = $('#authNote'); if (!el) return;
 el.textContent = message; el.classList.add('show');
 clearTimeout(authNote.timer); authNote.timer = setTimeout(()=>el.classList.remove('show'),3500);
};
async function refreshAccount(){
 try{
  const response = await fetch('/api/me',{credentials:'same-origin'});
  if(!response.ok) throw new Error('Не удалось проверить сессию');
  const data = await response.json();
  currentAccount = data.user || null;
  const login = $('#steamLogin'), card = $('#accountCard');
  if(currentAccount){
   login.hidden = true; card.hidden = false;
   $('#steamAvatar').src = currentAccount.avatar || '';
   $('#steamName').textContent = currentAccount.displayName || 'Steam игрок';
   $('#steamId').textContent = 'ID: '+currentAccount.steamId;
   $('#points').textContent = Number(currentAccount.balance).toLocaleString('ru-RU');
   $('#dailyBonus').disabled = !!currentAccount.dailyBonusClaimed;
   $('#dailyBonus').textContent = currentAccount.dailyBonusClaimed ? 'БОНУС УЖЕ ПОЛУЧЕН' : 'БОНУС +100';
  }else{
   login.hidden = false; card.hidden = true;
   $('#points').textContent = '1 000';
  }
 }catch(err){ console.warn(err); }
}
$('#steamLogin').addEventListener('click',()=>{ window.location.href='/auth/steam'; });
$('#steamLogout').addEventListener('click',async()=>{
 try{
  await fetch('/auth/logout',{method:'POST',credentials:'same-origin'});
  currentAccount=null; await refreshAccount(); authNote('Вы вышли из Steam-аккаунта.');
 }catch(e){authNote('Не удалось завершить сеанс.');}
});
$('#dailyBonus').addEventListener('click',async()=>{
 try{
  const r=await fetch('/api/daily-bonus',{method:'POST',credentials:'same-origin'});
  const data=await r.json();
  if(!r.ok) throw new Error(data.error||'Бонус недоступен');
  await refreshAccount(); authNote('Начислено '+data.awarded+' виртуальных очков!');
 }catch(e){authNote(e.message);}
});
const params = new URLSearchParams(location.search);
if(params.has('steam_error')) authNote('Не удалось войти через Steam. Попробуй ещё раз.');
if(params.has('steam')){authNote('Вход через Steam выполнен.');history.replaceState({},'',location.pathname);}
refreshAccount();
