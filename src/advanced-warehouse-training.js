// B-02: production and outbound selection are always performed by the normal engine.
import {place,beltLine,selectRecipe,step,itemName,beltAt,buildingAt,warehouseStock} from './engine.js';
import {deploy} from './battle.js';
import {S,cell,ui} from './tutorial-steps.js';
const W={x:10,y:9,rotation:0};
const names=['軽装歩兵','重装歩兵','応急処置'];
const warehouse=f=>buildingAt(f,W.x,W.y)?.kind==='warehouseSmall'?buildingAt(f,W.x,W.y):null;
const count=b=>warehouseStock(b).reduce((n,v)=>n+v.count,0);
const stock=(b,name)=>warehouseStock(b).filter(v=>v.item.name===name).reduce((n,v)=>n+v.count,0);
const a=(n,text,focus=null,kind='next',check=null)=>S(`B-02-${String(n).padStart(2,'0')}`,1,text,focus,kind,check&&`advanced:warehouse:${check}`);
const wh=cell(W.x,W.y), front=col=>({type:'battle',team:0,col,row:0});
export const WAREHOUSE_STEPS=[
 a(1,'今回は生産と出荷を切り離し、必要なカードだけを供給する方法を学びます。'),
 a(2,'軽装歩兵・重装歩兵・応急処置の3ラインが合流し、直接出荷されています。',cell(10,9,2,2)),
 a(3,'出荷区画は手札枠を分ける機能です。倉庫なら、同じ出荷口でも何をいつ送り出すか選べます。'),
 a(4,'光っているベルトをダブルタップ、または撤去ボタンで撤去しましょう。載っているカードは失われます。',wh,'act','remove'),
 a(5,'空いたマスに小型倉庫を右向きに設置してください。',wh,'act','build'),
 a(6,'倉庫は搬出口以外の3方向から搬入できます。今回は上下から受け取り、右へ搬出します。',wh),
 a(7,'倉庫をタップして詳細を開いてください。',wh,'act','open'),
 a(8,'在庫一覧と保管数を確認しましょう。初期設定の「すべて出荷」は在庫の中からカードを選び、特定のカードを優先しません。',ui('.warehouse-stock-list')),
 a(9,'小型倉庫は1×1で100枚、大型倉庫は2×2で300枚を保管できます。満杯になると搬入も止まります。',ui('.warehouse-stock-list')),
 a(10,'出荷方式を「出荷停止」に変更しましょう。',ui('.warehouse-mode-select'),'act','pause'),
 a(11,'停止しても搬入は続きます。3種類の在庫がそろい、在庫が増えるまで観察しましょう。停止前の搬出済みカードは消えません。',ui('.warehouse-stock-list'),'observe','stock'),
 a(12,'手札の空きを作りましょう。戦闘画面で歩兵を配置し、応急処置を味方へ使えます。倉庫は停止したままです。',null,'observe','space'),
 a(13,'倉庫を開き、出荷方式を「種類で指定」、種類を「補助」に変更してください。',null,'act','support'),
 a(14,'応急処置だけが倉庫から搬出されることを確認しましょう。設定前にベルトへ出たカードは対象外です。',wh,'observe','aidout'),
 a(15,'種類指定でユニットを選ぶと軽装歩兵も重装歩兵も対象になります。特定の名前だけ選ぶにはカード名指定を使います。',ui('.warehouse-settings')),
 a(16,'出荷方式を「カード名で指定」に変更し、「カードを選択」を押してから左側の重装歩兵をタップしてください。',null,'act','heavy'),
 a(17,'重装歩兵だけが搬出されることを確認しましょう。強化の有無にかかわらず同名カードが対象です。',wh,'observe','heavyout'),
 a(18,'もう一度「出荷停止」にして、必要になるまで在庫を保管しましょう。',null,'act','pause'),
 a(19,'「前の条件で出荷再開」を押してください。重装歩兵の指定に戻ります。',null,'act','resume'),
 a(20,'設定変更後は3秒の待機時間があります。待機が終わるまで観察しましょう。在庫や手札の空きがなければ、搬出は待機します。',ui('.warehouse-settings'),'observe','resumeReady'),
 a(21,'戦闘画面へ移動しましょう。',ui('#battleButton'),'act','battle'),
 a(22,'中央の重装歩兵は負傷しています。左右の前衛にも重装歩兵を配置し、応急処置を確保しましょう。戦闘開始までは敵は動きません。'),
 a(23,'倉庫を管理して戦線を整えましょう。手札が満杯ならカードを使って空け、準備ができたら戦闘画面へ戻りましょう。',null,'observe','practice'),
 a(24,'準備完了です。戦闘を再開します。必要な場合は倉庫の設定を切り替え、中央の重装歩兵を応急処置で実際に回復させましょう。'),
 a(25,'中央の重装歩兵のHPを応急処置で回復し、3列の敵を撃破しましょう。',null,'observe','win'),
 a(26,'倉庫を使えば、必要なカードを必要な時に送り出せます。出荷区画とは別の供給管理の手段として活用しましょう。')
];
export function prepareWarehouse(f,b){
 f.zones=[{kind:'iron',x:2,y:4},{kind:'chem',x:2,y:17},{kind:'copper',x:18,y:3},{kind:'oil',x:18,y:18}];f.money=1000;
 const ok=e=>{if(e)throw Error('B-02: '+e)};
 for(const [kind,x,y,recipe] of [['iron',2,4],['chem',2,17],['infantry',6,4,'card_2_infantry'],['smelter',4,12,'armor'],['smelter',4,13,'gunpowder'],['infantry',6,12,'card_3_infantry'],['smelter',5,18,'medicine'],['support',7,18,'card_7_support']]){ok(place(f,kind,x,y,0));if(recipe)ok(selectRecipe(f,f.buildings.at(-1).id,recipe));}
 for(const [p,q] of [[[3,4],[6,4]],[[3,5],[3,12]],[[3,12],[4,12]],[[4,12],[6,12]],[[3,17],[3,13]],[[3,13],[4,13]],[[4,13],[6,13]],[[3,18],[5,18]],[[5,18],[7,18]],[[8,5],[10,5]],[[10,5],[10,9]],[[8,13],[10,13]],[[9,19],[10,19]],[[10,19],[10,13]],[[10,13],[10,9]],[[10,9],[11,9]],[[11,9],[11,10]]])ok(beltLine(f,...p,...q));
 // Actual direct shipments populate the hand; no fabricated stock or cards.
 for(let i=0;i<1600;i++)step(f,.05);f.money=100;
 if(!deploy(b,0,{name:'重装歩兵',mods:[]},2,0))throw Error('B-02: 味方データなし');
 b.units[0][2][0].hp=170;
 for(const c of [1,2,3])if(!deploy(b,1,{name:'軽装歩兵',mods:[]},c,0))throw Error('B-02: 敵データなし');
}
export const createWarehouseSession=()=>({stockBefore:0,aidOut:false,heavyOut:false,healed:false,finalHealed:false,failed:false,enemyDead:new Set(),lastDispatch:0,lastHP:170,combatStarted:false});
const heavyFront=b=>[1,3].every(c=>b.units[0][c][0]?.name==='重装歩兵'&&b.units[0][c][0].hp>0);
const handAid=f=>f.hand.some(v=>itemName(v)==='応急処置');
const match=(b,m,filter)=>b?.warehouseMode===m&&(filter===undefined||b.warehouseFilter===filter);
export function warehousePulse(f,b,u,s){
 const w=warehouse(f);if(!w)return;
 if(w.dispatched>s.lastDispatch){const out=itemName(beltAt(f,11,9)?.item);if(match(w,'type','support')&&out==='応急処置')s.aidOut=true;if(match(w,'name','重装歩兵')&&out==='重装歩兵')s.heavyOut=true;}
 s.lastDispatch=w.dispatched; s.lastHP=b.units[0][2][0]?.hp??0;
 for(const c of [1,2,3])if(b.units[1][c][0]?.hp===0)s.enemyDead.add(c);
}
export function warehouseReady(f,c,u,b,s){const w=warehouse(f);switch(c.split(':')[2]){
 case 'remove':return !beltAt(f,W.x,W.y)&&!buildingAt(f,W.x,W.y);
 case 'build':return w?.rotation===W.rotation;
 case 'open':return !!w&&u.facilityId===w.id;
 case 'pause':return match(w,'paused');
 case 'stock':return !!w&&match(w,'paused')&&(count(w)>s.stockBefore||count(w)>=100)&&names.every(n=>stock(w,n)>0);
 case 'space':return f.hand.filter(v=>!v).length>=3;
 case 'support':return match(w,'type','support');
 case 'aidout':return s.aidOut;
 case 'heavy':return match(w,'name','重装歩兵');
 case 'heavyout':return s.heavyOut;
 case 'resume':return match(w,'name','重装歩兵');
 case 'resumeReady':return match(w,'name','重装歩兵')&&w.warehouseCool<=0;
 case 'battle':return u.inBattle;
 case 'practice':return warehouseTasks({id:'B-02-23'},f,s,b,u).every(t=>t.done);
 case 'win':return s.enemyDead.size===3&&s.finalHealed&&[1,2,3].every(c=>b.units[0][c].some(v=>v?.hp>0));
 default:return false;
}}
export function warehouseEnter(st,b,s){const w=warehouse(b.factory);if(st.id==='B-02-11')s.stockBefore=count(w);if(st.id==='B-02-14')s.aidOut=false;if(st.id==='B-02-17')s.heavyOut=false;if(st.id==='B-02-24'){s.finalHealed=false;s.combatStarted=false;}if(st.id==='B-02-25'){s.combatStarted=true;b.time=b.ready;return false;}return true;}
export function warehouseAfter(type,name,result,f,b,s,p){if(type==='PLAY_CARD'&&name==='応急処置'&&result.ok&&p.target?.team===0&&p.target.column===2&&p.target.row===0){const hp=b.units[0][2][0]?.hp??0;if(hp>s.lastHP){s.healed=true;if(s.combatStarted)s.finalHealed=true;}s.lastHP=hp;}}
export function warehouseCommand(st,type,p,f,b){const id=st.id;const w=warehouse(f);
 if(type==='REMOVE_AT'&&!(id==='B-02-04'&&p.x===W.x&&p.y===W.y))return '今回は指定されたベルトだけを撤去します。';
 if(type==='BUILD_FACILITY'&&!(id==='B-02-05'&&p.kind==='warehouseSmall'&&p.x===W.x&&p.y===W.y&&p.rotation===0))return '指定位置に右向きの小型倉庫を設置してください。';
 if(['PLACE_BELT','SELECT_RECIPE','SET_SHIPPING_GROUPS'].includes(type))return '今回は倉庫による出荷管理を学びます。';
 if(type==='SET_WAREHOUSE'){
  const n=Number(id.slice(-2));
  if(!w||p.buildingId!==w.id||n<10)return '説明に沿って倉庫の出荷設定を変更しましょう。';
  if(n<23){const permitted=n===10||n===18?p.mode==='paused':n===13?p.mode==='type':n===16?p.mode==='name':n===19?p.mode==='name'&&p.filter==='重装歩兵':false;if(!permitted)return 'この手順の説明に沿って出荷設定を変更しましょう。';}
 }
 if(type==='DEPLOY_UNIT'&&[1,3].includes(p.column)&&p.row===0&&itemName(f.hand[p.slot])!=='重装歩兵')return '左右の前衛は重装歩兵用に空けておきましょう。';
 if(type==='SELF_DESTRUCT'&&[1,2,3].includes(p.column)&&p.row===0)return '演習に必要な前衛は自壊できません。';
 return null;
}
export function warehouseTasks(st,f,s,b,u={}){if(st.id==='B-02-12')return [{name:'手札に空き3枠を作る',done:f.hand.filter(v=>!v).length>=3,children:[{label:`空き ${f.hand.filter(v=>!v).length}/3`,done:f.hand.filter(v=>!v).length>=3}]}];if(st.id!=='B-02-23'||!b)return [];return [{name:'左右の前衛に重装歩兵を配置',done:heavyFront(b),children:[1,3].map(c=>({label:`${c+1}列目の前衛`,done:b.units[0][c][0]?.name==='重装歩兵'&&b.units[0][c][0].hp>0}))},{name:'応急処置を確保',done:handAid(f),children:[{label:'手札に応急処置',done:handAid(f)}]},{name:'戦闘画面へ戻る',done:!!u.inBattle,children:[{label:'戦闘画面を開く',done:!!u.inBattle}]}];}

// Guide only the next relevant action; the final practice remains free-form.
export function warehouseGuidance({step:st,ui:state,factory:f,battle:b,level,session:s,selectedGoal,modalVisible}){
 const id=st.id,w=warehouse(f),g=(focus,instruction=st.text)=>({focus,instruction});
 const slot=i=>ui(`#combatHand [data-hand-slot="${i}"]`);
 const close=()=>g(ui('#modalPanel .modal-heading button'),'施設詳細を閉じてください。');
 const factoryScreen=()=>modalVisible?close():g(ui('#battleButton'),'工業画面へ戻ってください。');
 const battleScreen=()=>state.detailVisible?g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'カード詳細を閉じてください。'):modalVisible?close():g(ui('#battleButton'),'戦闘画面へ移動してください。');
 const open=()=>state.detailVisible?g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'カード詳細を閉じてください。'):state.inBattle?factoryScreen():state.facilityId===w?.id?null:modalVisible?close():state.tool==='belt'?g(ui('#belts'),'ベルト敷設を終了してください。'):state.tool==='build'&&state.pending?g(ui('#floatingActions button:last-child'),'仮配置を解除してください。'):g(wh,'倉庫をタップして詳細を開いてください。');
 const picker=(cls,value,text)=>g(ui(globalThis.document?.querySelector?.(`${cls} .game-picker-options:not([hidden])`)?`${cls} [data-value="${value}"]`:cls),text);
 const chooseHeavy=()=>!state.warehouseNameDraft&&w.warehouseMode!=='name'?picker('.warehouse-mode-select','name','出荷方式を「カード名で指定」にしてください。'):!state.warehouseSelecting?g(ui('.warehouse-name-pick'),'「カードを選択」を押してください。'):g(ui('.warehouse-stock-item[data-warehouse-name="重装歩兵"] .fcg-card'),'左側の重装歩兵をタップして確定しましょう。');
 const clearHand=()=>{
  if(!state.inBattle)return battleScreen();
  if(state.detailVisible)return g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'カード詳細を閉じてください。');
  if(state.supportPending)return g(front(2),'中央の重装歩兵をタップしてください。');
  const aid=f.hand.findIndex(v=>itemName(v)==='応急処置');
  const heavy=f.hand.findIndex(v=>itemName(v)==='重装歩兵');
  if(heavy>=0&&!heavyFront(b))return g(slot(heavy),'重装歩兵を2・4列目の前衛の空きへ配置しましょう。');
  if(aid>=0)return g(slot(aid),'応急処置を戦場へドラッグし、味方を選んで手札を空けましょう。');
  const i=f.hand.findIndex(Boolean);return g(i<0?ui('#combatHand'):slot(i),'歩兵を味方の空きマスへ配置してください。満員なら不要なユニットを自壊し、撤去を待てます。');
 };
 if(id==='B-02-04'){if(state.inBattle)return factoryScreen();if(modalVisible)return close();if(state.tool==='belt')return g(ui('#belts'),'ベルト敷設を終了してください。');return g(wh);}
 if(id==='B-02-05'){if(state.inBattle)return factoryScreen();if(modalVisible)return close();if(state.tool!=='build'||state.kind!=='warehouseSmall')return g(ui('#buildingCards [data-kind="warehouseSmall"]'),'保管タブから小型倉庫を選択してください。');if(state.pending?.x!==W.x||state.pending?.y!==W.y)return g(wh,'光っているマスに仮配置してください。');return state.rotation!==0?g(ui('#floatingActions button:nth-child(2)'),'搬出方向を右へ合わせてください。'):g(ui('#floatingActions button:first-child'),'✓で建築を確定してください。');}
 if(['B-02-07','B-02-10','B-02-13','B-02-16','B-02-18','B-02-19'].includes(id)){
  const need=open();if(need)return need;
  if(id==='B-02-10'||id==='B-02-18')return picker('.warehouse-mode-select','paused','出荷方式を「出荷停止」にしてください。');
  if(id==='B-02-13')return w.warehouseMode!=='type'?picker('.warehouse-mode-select','type','出荷方式を「種類で指定」にしてください。'):picker('.warehouse-type-select','support','出荷する種類を「補助」にしてください。');
  if(id==='B-02-16')return chooseHeavy();
  if(id==='B-02-19')return g(ui('.warehouse-resume'),'前の条件で出荷再開を押してください。');
 }
 if(id==='B-02-11')return open()||g(ui('.warehouse-stock-list'),count(w)>=100?'倉庫が満杯になりました。出荷停止中もカードが蓄積され、容量に達すると搬入も止まります。':st.text);
 if(['B-02-14','B-02-17'].includes(id)){
  const done=id==='B-02-14'?s.aidOut:s.heavyOut;
  if(done)return g(state.inBattle?ui('#combatHand'):modalVisible?ui('.warehouse-stock-list'):wh,'指定したカードの搬出を確認できました。');
  if(f.hand.every(Boolean)&&beltAt(f,11,9)?.item)return clearHand();
  return state.inBattle?factoryScreen():modalVisible?g(ui('.warehouse-settings'),'搬出を待ちましょう。設定変更後は3秒の待機があります。'):g(wh);
 }
 if(id==='B-02-12')return level?clearHand():g(null);
 if(id==='B-02-20')return open()||g(ui('.warehouse-settings'));
 if(id==='B-02-21')return state.inBattle?g(null):battleScreen();
 if(id==='B-02-25'&&s.enemyDead.size===3&&!s.finalHealed){if(state.supportPending)return g(front(2),'中央の重装歩兵をタップして回復しましょう。');const i=f.hand.findIndex(v=>itemName(v)==='応急処置');return i>=0?(state.inBattle?g(slot(i),'敵を撃破しました。最後に中央の重装歩兵を回復しましょう。'):battleScreen()):g(null,'敵を撃破しました。倉庫から応急処置を供給し、中央の重装歩兵を回復しましょう。');}
 if(id==='B-02-23'){
  if(!level)return g(null);
  if(state.detailVisible)return g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'カード詳細を閉じてください。');
  if(state.supportPending)return g(front(2),'中央の重装歩兵を回復しましょう。');
  const needHeavy=!heavyFront(b),wantHeavy=needHeavy&&(selectedGoal!=='応急処置を確保'||handAid(f));
  if(wantHeavy){const i=f.hand.findIndex(v=>itemName(v)==='重装歩兵');if(i>=0)return state.inBattle?g(slot(i),'重装歩兵を2・4列目の前衛へ配置してください。'):battleScreen();}
  if(!wantHeavy&&handAid(f))return state.inBattle?g(null,'準備が整いました。次へ進みましょう。'):battleScreen();
  const correct=wantHeavy?match(w,'name','重装歩兵'):match(w,'type','support');
  // Switch selection first: otherwise each freed slot can be filled again by the wrong card.
  if(correct&&f.hand.every(Boolean))return clearHand();
  const need=open();if(need)return need;
  if(wantHeavy)return correct?g(ui('.warehouse-settings'),'重装歩兵の搬出を待ちましょう。'):chooseHeavy();
  return !correct?(w.warehouseMode!=='type'?picker('.warehouse-mode-select','type','種類指定に変更しましょう。'):picker('.warehouse-type-select','support','補助カードを選びましょう。')):g(ui('.warehouse-settings'),'応急処置の搬出を待ちましょう。');
 }
 return null;
}
