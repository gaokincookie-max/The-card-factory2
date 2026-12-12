// Optional B-03 guidance. The reference route is a suggestion, not a clear condition.
import {beltAt,buildingAt,itemName,footprint} from './engine.js';
import {cell,ui} from './tutorial-steps.js';
import {PLAN_WAREHOUSE,PLAN_ROUTES} from './advanced-supply-plan.js';
import {supplyLayout,warehouse,stock,groupKey,slots} from './advanced-supply-layout.js';
const LIGHT='軽装歩兵',HEAVY='重装歩兵',AID='応急処置',MAT='資材調達';
const g=(focus,instruction)=>({focus,instruction});
const hand=i=>i<0?ui('#combatHand'):ui(`#combatHand [data-hand-slot="${i}"]`);
const front=c=>({type:'battle',team:0,col:c,row:0});
const focusBuilding=b=>{const [w,h]=footprint(b.kind,b.rotation);return cell(b.x,b.y,w,h);};
const modalClose=()=>g(ui('#modalPanel .modal-heading button'),'施設詳細を閉じましょう。');
const detailClose=()=>g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'カード詳細を閉じましょう。');
const changeScreen=(u,modalVisible,text)=>u.detailVisible?detailClose():modalVisible?modalClose():g(ui('#battleButton'),text);
const inspectMode=u=>u.tool==='belt'?g(ui('#belts'),'ベルト敷設を終了しましょう。'):u.tool==='build'&&u.pending?g(ui('#floatingActions button:last-child'),'仮配置を解除しましょう。'):u.tool==='build'?g(ui('#belts'),'ベルトボタンを押し、もう一度押して通常モードに戻りましょう。'):null;
const groupFocus=group=>({type:'cells',coords:group.map(c=>[11+c%2,11+Math.floor(c/2)])});
const matches=(w,name)=>w?.warehouseMode==='name'&&w.warehouseFilter===name;

function splitGuide(u,modalVisible){
 if(u.shippingOpen){
  const edges=u.shippingEdges||[];const on=edges.map((v,i)=>v?i:-1).filter(i=>i>=0);
  if(on.length===1)return g(ui('.shipping-modal .modal-actions .primary'),'4枠・2枠・2枠に分かれました。設定を確定しましょう。');
  const edge=on.length>1?on[1]:0;
  return g(ui(`.boundary[data-shipping-edge="${edge}"]`),on.length>1?'この接続を解除しましょう。':'隣接する2マスをつなぎましょう。');
 }
 return modalVisible?modalClose():inspectMode(u)||g(cell(11,11,2,2),'出荷口を開き、4枠・2枠・2枠に分割しましょう。');
}
function segmentExists(f,[p,q]){
 const dx=Math.sign(q[0]-p[0]),dy=Math.sign(q[1]-p[1]),n=Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1]);
 const a=buildingAt(f,...p),z=buildingAt(f,...q);const points=Array.from({length:n+1},(_,i)=>[p[0]+dx*i,p[1]+dy*i]);
 if(a)while(points.length&&buildingAt(f,...points[0])===a)points.shift();
 if(z)while(points.length&&buildingAt(f,...points.at(-1))===z)points.pop();
 const belts=points.map(v=>beltAt(f,...v));return belts.length>0&&belts.every(Boolean)&&belts.slice(0,-1).every((v,i)=>v.next.includes(belts[i+1].id));
}
function routeGuide(f,u,routes){
 const route=routes.find(v=>!segmentExists(f,v));if(!route)return null;
 if(u.tool!=='belt')return g(ui('#belts'),'ベルト敷設を選びましょう。');
 const [p,q]=route;
 if(u.beltStart&&(u.beltStart.x!==p[0]||u.beltStart.y!==p[1]))return g(ui('#belts'),'別の始点を選んでいます。敷設モードを終了してからやり直しましょう。');
 return u.beltStart?g(cell(...q),'光っている終点をタップして接続しましょう。'):g(cell(...p),'光っている始点をタップしましょう。');
}
function buildGuide(f,b,u,q,selected,modalVisible){
 if(u.inBattle)return changeScreen(u,modalVisible,'工業画面に戻りましょう。');
 if(u.detailVisible)return detailClose();
 if(!q.partition||selected==='出荷区画の分割')return q.partition?g(null,'区画分割は完了です。次の目標を選びましょう。'):splitGuide(u,modalVisible);
 if(modalVisible)return modalClose();
 const w=q.w||f.buildings.find(warehouse),reference=!w||(w.x===10&&w.y===9&&w.kind==='warehouseSmall'&&w.rotation===0);
 const unitTop=groupKey(q.g)==='0,1';
 if(selected==='ユニットの集積'||selected==='ユニットの出荷'||!selected){
  if(!w){
   if(u.tool!=='build'||u.kind!==PLAN_WAREHOUSE.kind)return g(ui('#buildingCards [data-kind="warehouseSmall"]'),'保管タブから小型倉庫を選びましょう。自由な位置や大型倉庫でも構いません。');
   if(u.pending?.x!==10||u.pending?.y!==9)return g(cell(10,9),'推奨位置に仮配置しましょう。');
   if(u.rotation!==0)return g(ui('#floatingActions button:nth-child(2)'),'搬出口を右向きにしましょう。');
   return g(ui('#floatingActions button:first-child'),'✓で建築を確定しましょう。');
  }
  if(!q.w||selected==='ユニットの集積'&&(!stock(w,LIGHT)||!stock(w,HEAVY))){
   const guide=reference?routeGuide(f,u,PLAN_ROUTES.slice(0,4)):null;
   if(guide)return guide;
   return g(focusBuilding(w),'軽装歩兵と重装歩兵の搬出口から、同じ倉庫の入力面に接続しましょう。倉庫内の両方の在庫も確認してください。');
  }
  if(q.unit)return g(null,q.rawBypass?'原料がカード用倉庫や区画へ流れないように接続を直しましょう。':selected+'は達成済みです。次の目標を選びましょう。');
  return reference&&unitTop?routeGuide(f,u,PLAN_ROUTES.slice(4,6))||g(focusBuilding(w),'倉庫から4枠の区画への接続を確認しましょう。'):g(groupFocus(q.g),'倉庫の搬出口を光っている4枠の区画へ接続しましょう。');
 }
 if(selected==='応急処置の出荷'||selected==='資材調達の出荷'){
  const aid=selected==='応急処置の出荷';const done=aid?q.ag:q.mg&&q.ag&&groupKey(q.mg)!==groupKey(q.ag);
  if(done)return g(null,selected+'は達成済みです。次の目標を選びましょう。');
  const other=aid?q.mg:q.ag;const target=f.shippingGroups.filter(a=>a.length===1).find(a=>!other||groupKey(a)!==groupKey(other));
  const referenceTarget=aid?'2':'3';
  if(unitTop&&(target&&groupKey(target)===referenceTarget||!other)){const route=routeGuide(f,u,aid?PLAN_ROUTES.slice(6,8):PLAN_ROUTES.slice(8));if(route)return route;}
  return g(target?groupFocus(target):cell(11,11,2,2),`${aid?AID:MAT}の搬出口を、別の独立した2枠の区画に接続しましょう。`);
 }
 return g(null,'各目標の接続先と在庫を確認しましょう。');
}
function modeGuide(f,u,q,name,modalVisible){
 if(matches(q.w,name))return g(null,`${name}の指定ができました。確認して進みましょう。`);
 if(u.inBattle)return changeScreen(u,modalVisible,'工業画面へ戻りましょう。');
 if(u.detailVisible)return detailClose();
 if(!q.w)return g(null,'共通の倉庫と搬送経路を確認しましょう。');
 if(u.facilityId!==q.w.id)return modalVisible?modalClose():inspectMode(u)||g(focusBuilding(q.w),'倉庫を開きましょう。');
 if(!u.warehouseNameDraft&&q.w.warehouseMode!=='name')return g(ui(globalThis.document?.querySelector?.('.warehouse-mode-select .game-picker-options:not([hidden])')?'.warehouse-mode-select [data-value="name"]':'.warehouse-mode-select'),'カード名で指定を選びましょう。');
 if(!u.warehouseSelecting)return g(ui('.warehouse-name-pick'),'「カードを選択」を押しましょう。');
 return g(ui(`.warehouse-stock-item[data-warehouse-name="${name}"] .fcg-card`),`左側の${name}を選びましょう。`);
}
function cleanupGuide(f,b,u,modalVisible,index){
 if(!u.inBattle)return changeScreen(u,modalVisible,'戦闘画面で手札を整理しましょう。');
 if(u.detailVisible)return detailClose();
 if(index<0)return g(null,'正しいカードが供給されるまで待ちましょう。');
 const name=itemName(f.hand[index]);
 if(u.supportPending){const ally=b.units[0].flat().find(v=>v?.hp>0);return ally?g({type:'battle',team:0,col:ally.column,row:ally.row},'味方を選んで応急処置を使用しましょう。'):g(null,'対象選択を解除し、先に歩兵を配置しましょう。');}
 if(name===AID)return g(hand(index),'応急処置を味方に使いましょう。');
 if(name===MAT)return g(hand(index),'資材調達を使いましょう。');
 return g(hand(index),'不要な歩兵を空いている後衛などに配置しましょう。満員なら不要な後衛を自壊し、撤去を待てます。');
}
export function supplyGuidance({step:st,ui:u,factory:f,battle:b,level,session:s,selectedGoal,modalVisible}){
 const k=st.check?.split(':')[2];
 if(!level&&['supplyBuild','lightMode','heavyMode','full','lightDeploy','heavyDeploy','heavySupply','supports','refill'].includes(k))return g(null,st.text);
 const q=supplyLayout(f);
 if(k==='supplyBuild')return buildGuide(f,b,u,q,selectedGoal,modalVisible);
 if(k==='lightMode'||k==='heavyMode')return modeGuide(f,u,q,k==='lightMode'?LIGHT:HEAVY,modalVisible);
 if(k==='battle'&&!u.inBattle)return changeScreen(u,modalVisible,'戦闘画面へ移動しましょう。');
 if(k==='full'||k==='supports'){
  if(!q.valid)return g(null,'区画と倉庫の接続・設定を確認しましょう。');
  if(k==='full'&&!matches(q.w,LIGHT))return modeGuide(f,u,q,LIGHT,modalVisible);
  const groups=k==='full'?[[q.g,LIGHT],[q.ag,AID],[q.mg,MAT]]:[[q.ag,AID],[q.mg,MAT]];
  const wrong=groups.flatMap(([group,name])=>slots(group).filter(i=>f.hand[i]&&itemName(f.hand[i])!==name));
  if(wrong.length)return cleanupGuide(f,b,u,modalVisible,wrong[0]);
  if(k==='supports'&&!u.inBattle)return changeScreen(u,modalVisible,'戦闘画面へ戻りましょう。');
  return g(u.inBattle?ui('#combatHand'):null,'正しい区画にカードが補充されるまで待ちましょう。');
 }
 if(['lightDeploy','heavyDeploy','heavySupply'].includes(k)){
  const name=k==='lightDeploy'?LIGHT:HEAVY;if(!matches(q.w,name))return modeGuide(f,u,q,name,modalVisible);
  if(!u.inBattle)return changeScreen(u,modalVisible,'戦闘画面へ移動しましょう。');
  if(u.detailVisible)return detailClose();
  const i=f.hand.findIndex(v=>itemName(v)===name);
  if(i>=0)return g(hand(i),k==='lightDeploy'?'軽装歩兵を1・3・5列目の前衛へ配置しましょう。':'重装歩兵を2・4列目の前衛へ配置しましょう。');
  const old=(s.assignment?.unit||[]).find(i=>f.hand[i]&&itemName(f.hand[i])!==name);
  if(old!==undefined)return cleanupGuide(f,b,u,modalVisible,old);
  return g(ui('#combatHand'),'倉庫から必要な歩兵が出荷されるまで待ちましょう。');
 }
 if(k==='heal'&&s.pausedForHeal){
  if(!u.inBattle)return changeScreen(u,modalVisible,'戦闘画面に戻りましょう。');
  if(u.detailVisible)return detailClose();
  if(s.healed)return g(null,'回復を確認できました。次へ進みましょう。');
  if(u.supportPending){const c=[1,3].find(c=>b.units[0][c][0]?.hp<b.units[0][c][0]?.maxHP);return g(front(c??1),'負傷した重装歩兵をタップしましょう。');}
  return g(hand(f.hand.findIndex(v=>itemName(v)===AID)),'応急処置を戦場中央へドラッグして対象を選びましょう。');
 }
 if(k==='refill'&&!s.materialUsed){if(!u.inBattle)return changeScreen(u,modalVisible,'戦闘画面に戻りましょう。');return g(hand(f.hand.findIndex(v=>itemName(v)===MAT)),'資材調達を使いましょう。');}
 return null;
}
