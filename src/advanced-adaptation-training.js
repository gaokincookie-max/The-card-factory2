// D-04 final exercise: genuine recipe changes, production, shipment and two battles.
import {itemName,inventoryCount,buildingAt,beltAt} from './engine.js';
import {S,cell,ui,battle as focus} from './tutorial-steps.js';
import {destinations} from './advanced-supply-layout.js';
import {warehouseMatches} from './warehouse-policy.js';
import {N,IDS,FUEL,FUEL_ROUTES,SECOND,item,spawnWave} from './advanced-adaptation-plan.js';
const n=st=>Number(st.id.slice(-2));
const s=(i,text,check=null,target=null,kind=check?'observe':'next')=>S(`D-04-${String(i).padStart(2,'0')}`,1,text,target,kind,check&&`advanced:adaptation:${check}`);
const alive=v=>!!v&&v.hp>0;
const all=(b,team)=>b.units[team].flat().filter(alive);
const counters=[N.turret,N.mg];
const count=(vs,names)=>vs.filter(v=>names.includes(itemName(v))).length;
const hand=(f,name)=>f.hand.findIndex(v=>itemName(v)===name);
const chosen=(f,kind,ids)=>f.buildings.filter(v=>v.kind===kind&&ids.includes(v.recipe)&&v.mode==='manual');
const plants=(f,kind)=>f.buildings.filter(v=>v.kind===kind);
const fuelPlants=f=>chosen(f,'smelter',['fuel']);
const at=(b,c,r,t=0)=>b.units[t][c][r];
const group=(name,children)=>({name,done:children.every(c=>c.done),children});
const task=(label,done)=>({label,done:!!done});
const screen=(u,battle)=>u.inBattle===battle&&!u.detailVisible&&u.facilityId==null&&!u.removalOpen&&!u.shippingOpen;
const firstRecipe=f=>chosen(f,'infantry',[IDS.turret,IDS.mg]);
const firstSupport=f=>chosen(f,'support',[IDS.bomb]);
const secondRecipe=f=>chosen(f,'infantry',[IDS.at]);
const secondSupport=f=>chosen(f,'support',[IDS.rocket]);
const shipped=(f,q,names,phase=1)=>count(f.shipped.slice(phase===2?q.secondStart:0),names);
// Check actual directed routes, including compatible intermediate warehouses.
function reaches(f,source,id,seen=new Set()){
 if(seen.has(source.id))return false;
 const next=new Set(seen);next.add(source.id);
 for(const key of destinations(f,source)){
  if(key===`b:${id}`)return true;
  if(!key.startsWith('b:'))continue;
  const b=f.buildings.find(v=>v.id===Number(key.slice(2)));
  if(b?.kind.startsWith('warehouse')&&warehouseMatches(item('燃料'),b.warehouseMode,b.warehouseFilter)&&reaches(f,b,id,next))return true;
 }
 return false;
}
function fuelTargets(f,q){
 const destinationsFor=kind=>{const selected=kind==='infantry'?secondRecipe(f):secondSupport(f);return selected.length?selected:plants(f,kind);};
 const has=kind=>destinationsFor(kind).some(dst=>fuelPlants(f).some(src=>reaches(f,src,dst.id))&&(q.fuelReceived.includes(dst.id)||inventoryCount(dst,'燃料')>0));
 return {production:fuelPlants(f).length>0&&q.fuelMade,infantry:has('infantry'),support:has('support')};
}
export const ADAPTATION_STEPS=[
 s(1,'応用演習の最後です。敵の編成を読み、工場と戦闘を組み合わせて有利に戦いましょう。'),
 s(2,'敵は2・3・4列目に歩兵を配置しています。中央は2体、両隣は1体ずつです。',null,{type:'multiple',targets:[focus(1,0,1),focus(2,0,1),focus(2,1,1),focus(3,0,1)]}),
 s(3,'敵の突撃班のカード詳細を開き、歩兵タグを確認しましょう。何を製造すれば有利でしょうか。','enemyDetail',focus(2,0,1)),
 s(4,'詳細を閉じ、工業画面へ移動しましょう。','factoryView',ui('#battleButton'),'act'),
 s(5,'鉄材・火薬・原油の供給と、上下4枠ずつの出荷区画を用意しています。初期レシピは必要素材がなく停止しています。'),
 s(6,'歩兵に有効なユニットと補助カードを選び、レシピを変更しましょう。機関銃班または対歩兵銃座、対歩兵爆撃が使えます。','firstRecipes'),
 s(7,'実際にカードが届くのを確認しましょう。ユニット3枚と対歩兵爆撃1枚以上を供給します。旧カードで枠が詰まったら戦闘画面で使用してください。','firstSupply'),
 s(8,'戦闘画面へ移動しましょう。','battleView',ui('#battleButton'),'act'),
 s(9,'中央には耐久強化済み重装歩兵がいます。対歩兵ユニットを3体以上配置し、敵のいる2・3・4列目を守りましょう。配置は自由です。','firstFormation'),
 s(10,'第1戦を開始します。最初の補助カード使用まで戦闘時間は停止します。','firstStart'),
 s(11,'対歩兵爆撃を敵歩兵へ1回以上使用しましょう。対象は自由です。','firstUse',null,'act'),
 s(12,'歩兵部隊を撃破しましょう。工場は稼働を続けます。追加のカードも自由に使えます。','firstWin'),
 s(13,'敵が車両中心の編成へ変更しました。生き残った味方、HP、手札、工場は引き継ぎます。戦闘時間は停止し、耐久役の予備として耐久強化済み重装歩兵2枚を空いたユニット枠へ順に補給します。'),
 s(14,'軽戦車・自走砲は車両タグを持っています。対歩兵特効だけでは不十分です。中央には敵重装歩兵もいるので、旧カードにも使い道があります。'),
 s(15,'工業画面へ戻り、対策カードを調べましょう。','factoryView',ui('#battleButton'),'act'),
 s(16,'歩兵工場の対戦車班、補助工場の対装甲ロケットのカード詳細を両方開き、必要素材を確認しましょう。','research'),
 s(17,'原油を燃料へ加工し、2つの工場へ供給してください。既存の鉄材・火薬ラインは再利用できます。レシピ変更を先にしても構いません。','conversion'),
 s(18,'対戦車班と対装甲ロケットの製造レシピを設定しましょう。','secondRecipes'),
 s(19,'新しいカードを実際に出荷しましょう。旧補助カードで枠が埋まったら、戦闘画面で敵へ使えます（戦闘時間は停止中）。旧ユニットは配置・自壊で整理できます。','secondSupply'),
 s(20,'戦闘画面へ戻りましょう。','battleView',ui('#battleButton'),'act'),
 s(21,'対戦車班2体以上を配置し、敵のいる2・3・4列目を守りましょう。対装甲ロケットも1枚以上確保します。既存部隊と予備の重装歩兵を活用し、配置は自由です。','secondFormation'),
 s(22,'最終戦闘を開始します。最初のロケット使用まで戦闘時間は停止します。','secondStart'),
 s(23,'新しく製造した対装甲ロケットを車両へ1回以上使用しましょう。前衛を無視して自走砲を狙うこともできます。','secondUse',null,'act'),
 s(24,'新旧の戦力を活用して敵部隊を撃破しましょう。戦闘中も工場改造・追加生産・カード使用が可能です。','secondWin'),
 s(25,'戦況を見て必要なカードを考え、工場を変化させることも戦術です。工場の生産力と戦場での判断を組み合わせましょう。'),
 s(26,'最終演習クリア！ 生産・供給・強化・配置・相性を活用して、自分だけの工場と戦術で戦いましょう。')
];
export const createAdaptationSession=()=>({stage:1,secondStart:0,firstUsed:false,secondUsed:false,firstWon:false,secondWon:false,failed:false,seen:[],fuelMade:false,fuelReceived:[],reserve:0,cleanup:{}});
export const snapshotAdaptation=q=>JSON.parse(JSON.stringify(q));
export const restoreAdaptation=q=>({...snapshotAdaptation(q),failed:false});
export function adaptationEnter(st,b,q){const i=n(st),f=b.factory;
 if(i===11||i===23)b.time=Math.max(b.time,b.ready);
 if(i===13&&q.stage===1){q.stage=2;q.secondStart=f.shipped.length;q.reserve=2;b.units[1]=Array.from({length:5},()=>[null,null]);spawnWave(b,SECOND);}
 return i!==12&&i!==24;
}
export function adaptationPulse(f,b,u,q){
 const name=itemName(u.detailItem)||u.detailPath?.at(-1);
 if(q.stage===2&&u.detailVisible&&[N.at,N.rocket].includes(name)&&!q.seen.includes(name))q.seen.push(name);
 if(q.stage===2){
  if(fuelPlants(f).some(v=>itemName(v.output)==='燃料')||f.belts.some(v=>itemName(v.item)==='燃料'))q.fuelMade=true;
  for(const dst of [...plants(f,'infantry'),...plants(f,'support')])if(inventoryCount(dst,'燃料')>0){q.fuelMade=true;if(!q.fuelReceived.includes(dst.id))q.fuelReceived.push(dst.id);}
  // Two explicitly announced reserves, not counted as factory shipments.
  while(q.reserve>0){const slot=f.hand.slice(0,4).findIndex(v=>!v);if(slot<0)break;f.hand[slot]=item(N.heavy,['hp']);q.reserve--;}
 }
 // A normal self-destruct still leaves debris for ten seconds. During pauses, use factory time.
 for(let c=0;c<5;c++)for(let r=0;r<2;r++){const v=at(b,c,r);if(!v||alive(v))continue;if(q.cleanup[v.id]===undefined)q.cleanup[v.id]=f.tick+Math.max(0,(v.deadUntil??b.time)-b.time);if(f.tick>=q.cleanup[v.id]){b.units[0][c][r]=null;delete q.cleanup[v.id];}}
}
export function adaptationTasks(st,f,q,b,u){const i=n(st),fuel=fuelTargets(f,q);
 if(i===6||i===7)return [group('対歩兵ユニット',[task('機関銃班または対歩兵銃座のレシピ',firstRecipe(f).length),...(i===7?[task('対歩兵ユニットを3枚以上出荷',shipped(f,q,counters)>=3),task('手札または戦場に3体以上確保',count(f.hand,counters)+count(all(b,0),counters)>=3)]:[])]),group('対歩兵補助カード',[task('対歩兵爆撃のレシピ',firstSupport(f).length),...(i===7?[task('対歩兵爆撃を出荷',shipped(f,q,[N.bomb])>0),task('対歩兵爆撃を手札に確保',hand(f,N.bomb)>=0)]:[])])];
 if(i===9||i===10)return [group('味方編成',[task('対歩兵ユニット3体以上を配置',count(all(b,0),counters)>=3),... [1,2,3].map(c=>task(`${c+1}列目に生存中の味方`,b.units[0][c].some(alive)))]),group('戦闘準備',[task('対歩兵爆撃を1枚以上確保',hand(f,N.bomb)>=0),task('戦闘画面で詳細を閉じる',screen(u,true))])];
 if(i===16)return [group('製造レシピの調査',[task('対戦車班の詳細を確認',q.seen.includes(N.at)),task('対装甲ロケットの詳細を確認',q.seen.includes(N.rocket))])];
 if([17,18,19].includes(i)){const tasks=[];if(i!==18)tasks.push(group('燃料の生産・供給',[task('燃料を実際に製造',fuel.production),task('歩兵工場への経路と搬入実績',fuel.infantry),task('補助工場への経路と搬入実績',fuel.support)]));if(i!==17)tasks.push(group('対車両ユニット',[task('対戦車班のレシピ',secondRecipe(f).length),...(i===19?[task('転換後に対戦車班を2枚以上出荷',shipped(f,q,[N.at],2)>=2),task('手札または戦場に2体以上確保',count(f.hand,[N.at])+count(all(b,0),[N.at])>=2)]:[])]),group('対車両補助カード',[task('対装甲ロケットのレシピ',secondSupport(f).length),...(i===19?[task('転換後に対装甲ロケットを出荷',shipped(f,q,[N.rocket],2)>0),task('対装甲ロケットを手札に確保',hand(f,N.rocket)>=0)]:[])]));return tasks;}
 if(i===21||i===22)return [group('味方編成',[task('対戦車班2体以上を配置',count(all(b,0),[N.at])>=2),...[1,2,3].map(c=>task(`${c+1}列目に生存中の味方`,b.units[0][c].some(alive)))]),group('戦闘準備',[task('対装甲ロケットを1枚以上確保',hand(f,N.rocket)>=0),task('戦闘画面で詳細を閉じる',screen(u,true))])];
 return [];
}
export function adaptationReady(f,check,u,b,q){const k=check.split(':')[2];switch(k){
 case 'enemyDetail':return u.inBattle&&u.detailVisible&&itemName(u.detailItem)==='突撃班';
 case 'factoryView':return screen(u,false);case 'battleView':return screen(u,true);
 case 'firstUse':return q.firstUsed;case 'secondUse':return q.secondUsed;case 'firstWin':return q.firstWon;case 'secondWin':return q.secondWon;
 default:{const st=ADAPTATION_STEPS.find(v=>v.check===check),tasks=st?adaptationTasks(st,f,q,b,u):[];return tasks.length>0&&tasks.every(t=>t.done);}
 }}
const fail=message=>({hold:true,failed:true,retryLabel:'チェックポイントから再挑戦',message});
export function adaptationControl(st,f,b,q){const i=n(st);
 if(q.failed)return fail('チェックポイントからやり直しましょう。');
 if(i===12||i===24){if(!all(b,1).length){if(i===12&&q.firstUsed)q.firstWon=true;else if(i===24&&q.secondUsed)q.secondWon=true;else return fail('必要な対策カードを使用してから敵を撃破しましょう。');return {hold:true};}if(b.victor||!all(b,0).length&&f.hand.every(v=>!v))return fail('戦線が崩れました。チェックポイントから再挑戦しましょう。');}
 if(i<11&&!all(b,1).some(v=>v.tags.includes('歩兵')))return fail('歩兵をすべて撃破する前に、第1戦の準備をしましょう。');
 if(i>=13&&i<23&&!all(b,1).some(v=>v.tags.includes('車両')))return fail('車両をすべて撃破する前に、新しい対策カードの準備をしましょう。');
 return null;
}
export function adaptationCommand(st,type,p,f,b){const i=n(st),name=itemName(f.hand[p.slot]);
 if(['BUILD_FACILITY','REMOVE_AT','PLACE_BELT','SELECT_RECIPE','SET_WAREHOUSE','SET_SHIPPING_GROUPS'].includes(type))return i>=6&&i<=24?null:'工場操作は生産課題で行いましょう。';
 if(type==='DEPLOY_UNIT'||type==='SELF_DESTRUCT')return i>=6&&i<=24?null:'配置は戦闘準備で行いましょう。';
 if(type==='PLAY_CARD'){
  if(i<6||i>24)return 'カードの使用は実戦課題で行いましょう。';
  if(i<11&&name===N.bomb)return '対歩兵爆撃は第1戦開始時に使用します。';
  if(i>=13&&i<23&&name===N.rocket)return '対装甲ロケットは最終戦闘開始時に使用します。旧カードは今も使用できます。';
  if(i===11&&name===N.bomb&&p.target&&!(p.target.team===1&&at(b,p.target.column,p.target.row,1)?.tags.includes('歩兵')))return '歩兵タグの敵へ使用しましょう。';
  if(i===23&&name===N.rocket&&p.target&&!(p.target.team===1&&at(b,p.target.column,p.target.row,1)?.tags.includes('車両')))return '車両タグの敵へ使用しましょう。';
  return null;
 }
 return null;
}
export function adaptationAfter(type,name,result,f,b,q,p){if(!result.ok||type!=='PLAY_CARD'||!p.target)return;const t=p.target,v=at(b,t.column,t.row,t.team);if(t.team!==1)return;if(q.stage===1&&name===N.bomb&&v?.tags.includes('歩兵'))q.firstUsed=true;if(q.stage===2&&name===N.rocket&&v?.tags.includes('車両'))q.secondUsed=true;}
export const adaptationGhosts=()=>({buildings:[FUEL],routes:FUEL_ROUTES});
const g=(focus,instruction)=>({focus,instruction});
const close=()=>g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'詳細を閉じましょう。');
const closeModal=()=>g(ui('#modalPanel .modal-heading button'),'施設詳細を閉じましょう。');
const handFocus=(f,name)=>hand(f,name)<0?ui('#combatHand'):ui(`#combatHand [data-hand-slot="${hand(f,name)}"]`);
function recipeGuide(f,u,kind,id,detail=false){const b=plants(f,kind).find(v=>kind==='smelter'?v.x===FUEL.x&&v.y===FUEL.y:true);if(!b)return g(null,'必要な工場を建設してください。');if(u.detailVisible)return close();if(u.facilityId!=null&&u.facilityId!==b.id)return closeModal();if(u.facilityId===b.id){const sel=`[data-recipe-id="${id}"]`;return g(ui(detail?sel+' .fcg-card':globalThis.document?.querySelector?.(sel+'.selected')?'.recipe-confirm':sel),detail?'カード詳細を開き、必要素材を確認してください。':'レシピを選択して確定してください。');}if(u.tool==='belt')return g(ui('#belts'),'敷設モードを終了しましょう。');if(u.pending)return g(ui('#floatingActions button:last-child'),'仮配置を解除してください。');if(u.tool==='build')return g(ui('#belts'),'ベルトボタンを押し、もう一度押して通常モードへ戻りましょう。');return g(cell(b.x,b.y),'施設を開きましょう。');}
function segment(f,a,z){const dx=Math.sign(z[0]-a[0]),dy=Math.sign(z[1]-a[1]);const cells=Array.from({length:Math.abs(z[0]-a[0])+Math.abs(z[1]-a[1])+1},(_,i)=>[a[0]+i*dx,a[1]+i*dy]).filter(([x,y])=>!buildingAt(f,x,y)).map(([x,y])=>beltAt(f,x,y));return cells.length&&cells.every(Boolean)&&cells.every((b,i)=>i===cells.length-1||b.next.includes(cells[i+1].id));}
function fuelGuide(f,u,q){const target=buildingAt(f,FUEL.x,FUEL.y),fuel=fuelTargets(f,q);if(fuel.production&&fuel.infantry&&fuel.support)return null;if(u.detailVisible)return close();if(u.removalOpen)return g(ui('#modalPanel .modal-actions .danger'),'撤去を確定しましょう。');if(u.facilityId!=null&&!(target&&u.facilityId===target.id&&target.recipe!=='fuel'))return closeModal();
 if(!target&&!fuelPlants(f).length){if(beltAt(f,FUEL.x,FUEL.y)){if(u.tool==='belt'||u.tool==='build')return g(ui('#belts'),'ベルトボタンを使って通常モードへ戻りましょう。');return g(u.removalOpen?ui('#modalPanel .modal-actions .danger'):cell(FUEL.x,FUEL.y),'指定のベルトをダブルタップして撤去しましょう。');}if(u.pending)return g(ui(u.rotation!==0?'#floatingActions button:nth-child(2)':'#floatingActions button:first-child'),'加工炉を右向きにして建築を確定しましょう。');if(u.tool!=='build'||u.kind!=='smelter')return u.category!=='process'?g(ui('.tab[data-category="process"]'),'加工タブを開きましょう。'):g(ui('#buildingCards [data-kind="smelter"]'),'加工炉を選択しましょう。');return g(cell(FUEL.x,FUEL.y),'加工炉を仮配置しましょう。');}
 if(target?.kind==='smelter'&&(target.recipe!=='fuel'||target.mode!=='manual'))return recipeGuide(f,u,'smelter','fuel');
 if(target?.kind==='smelter'&&target.rotation===0){const route=FUEL_ROUTES.find(([a,z])=>!segment(f,a,z));if(route){if(u.tool!=='belt')return g(ui('#belts'),'ベルト敷設を選択しましょう。');const [a,z]=route;if(u.beltStart&&(u.beltStart.x!==a[0]||u.beltStart.y!==a[1]))return g(ui('#belts'),'始点を選び直しましょう。');return g(cell(...(u.beltStart?z:a)),u.beltStart?'終点をタップしましょう。':'始点をタップしましょう。');}}
 return g(null,'燃料が両工場に届くまで待ちましょう。独自の配置では加工炉の出口と各工場の入口を確認してください。');}
export function adaptationGuidance({step:st,ui:u,factory:f,battle:b,session:q,level}){const i=n(st),k=st.check?.split(':')[2],text=st.text;
 if(i===3)return u.detailVisible?g(ui('#cardDetailPanel [data-card-tags]'),text):g(focus(2,0,1),text);
 if(['factoryView','battleView'].includes(k)){if(u.detailVisible)return close();if(u.facilityId!=null||u.removalOpen||u.shippingOpen)return closeModal();return g(ui('#battleButton'),text);}
 if(i===16){if(!level)return g(null,text);const name=!q.seen.includes(N.at)?N.at:!q.seen.includes(N.rocket)?N.rocket:null;if(!name)return g(null,'両方の必要素材を確認しました。');return recipeGuide(f,u,name===N.at?'infantry':'support',name===N.at?IDS.at:IDS.rocket,true);}
 if(i===11||i===23){const name=i===11?N.bomb:N.rocket,tag=i===11?'歩兵':'車両';if(!u.inBattle)return g(ui('#battleButton'),'戦闘画面へ戻りましょう。');if(u.detailVisible)return close();return u.supportPending?g({type:'multiple',targets:all(b,1).filter(v=>v.tags.includes(tag)).map(v=>focus(v.column,v.row,1))},`${tag}タグの敵を選択しましょう。`):g(handFocus(f,name),`${name}を戦場へドラッグしましょう。`);}
 if([6,7,17,18,19].includes(i)){
  const newPhase=i>=17,unitNames=newPhase?[N.at]:counters,supportName=newPhase?N.rocket:N.bomb;
  const wrongUnit=f.hand.slice(0,4).every(Boolean)&&count(f.hand,unitNames)+count(all(b,0),unitNames)<(newPhase?2:3);
  const wrongSupport=f.hand.slice(4).every(Boolean)&&hand(f,supportName)<0;
  if([7,19].includes(i)&&(wrongUnit||wrongSupport)){if(u.detailVisible)return close();if(u.facilityId!=null)return closeModal();if(!u.inBattle)return g(ui('#battleButton'),'手札が満杯です。戦闘画面で旧カードを使用・配置して空きを作りましょう。');return g(ui('#combatHand'),wrongSupport?'旧補助カードを使用して空きを作りましょう。':'旧ユニットを空きマスへ配置してください。空きがなければ不要なユニットを自壊し、10秒後に配置できます。');}
  if(!level)return g(null,text);
  if(u.inBattle)return g(ui('#battleButton'),'工業画面へ戻りましょう。');
  if([17,19].includes(i)){const a=fuelGuide(f,u,q);if(a)return a;}
  if([6,7,18,19].includes(i)){if(!(newPhase?secondRecipe(f):firstRecipe(f)).length)return recipeGuide(f,u,'infantry',newPhase?IDS.at:IDS.turret);if(!(newPhase?secondSupport(f):firstSupport(f)).length)return recipeGuide(f,u,'support',newPhase?IDS.rocket:IDS.bomb);}
  return g(null,'カードの搬送と出荷を確認しましょう。');
 }
 if([9,10,21,22].includes(i)&&level){if(!u.inBattle)return g(ui('#battleButton'),'戦闘画面へ戻りましょう。');if(u.detailVisible)return close();const names=i<=10?counters:[N.at];for(const c of [1,2,3]){if(i>=21&&c!==2&&!at(b,c,0)&&hand(f,N.heavy)>=0)return g({type:'multiple',targets:[handFocus(f,N.heavy),focus(c,0)]},'予備の重装歩兵を前衛に配置しましょう。');const slot=f.hand.findIndex(v=>names.includes(itemName(v)));if(slot<0)break;const r=!at(b,c,0)?0:!at(b,c,1)?1:-1;if(r>=0&&(i<=10?!b.units[0][c].some(v=>alive(v)&&names.includes(v.name)):c!==2&&!b.units[0][c].some(v=>alive(v)&&v.name===N.at)))return g({type:'multiple',targets:[ui(`#combatHand [data-hand-slot="${slot}"]`),focus(c,r)]},'対策ユニットを配置しましょう。');}return g(null,text);}
 return g(st.focus,text);
}
