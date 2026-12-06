import {createTransportDiagnostics} from './factory-transport-diagnostics.js';
import {catalog, recipes, footprint, inventoryCount, warehouseStock} from './engine.js';
import {FACTORY_ECONOMY as E} from './factory-economy-config.js';
import {warehouseMatches} from './warehouse-policy.js';
import {DIAGNOSTICS as C} from './factory-diagnostics-config.js';
const directions=[[1,0],[0,1],[-1,0],[0,-1]];
const status=(code,label,detail,level='',delay=0)=>({code,label,detail,level,delay});
const normal=(label,detail='')=>status('normal',label,detail);
const shortage=(detail)=>status('missing','素材待ち',detail,'warning',C.missingSeconds);
const blocked=(outlets)=>outlets.length===0?status('no-output','搬出先のベルトなし','出口側に搬出用ベルトを接続してください。','warning',C.blockedSeconds):status('blocked','搬出待ち','出口のベルトが空くまで待機しています。下流の搬送・在庫・出荷状態を確認してください。','warning',C.blockedSeconds);
// Mirror only the outbound face geometry, not simulation or RNG. Read-only.
export function outputBelts(b, beltMap){
 const [w,h]=footprint(b.kind,b.rotation), result=[];
 for(const [dx,dy] of catalog[b.kind].resource?directions:[directions[b.rotation%4]]){
  for(let i=0;i<(dx?h:w);i++){
   const x=dx===1?b.x+w:dx===-1?b.x-1:b.x+i;
   const y=dy===1?b.y+h:dy===-1?b.y-1:b.y+i;
   const belt=beltMap.get(`${x},${y}`);if(belt)result.push(belt);
  }
 }
 return result;
}
export function inspectFacility(b,beltMap){
 const kind=catalog[b.kind], outlets=outputBelts(b,beltMap), canSend=outlets.some(t=>!t.item);
 if(b.kind.startsWith('warehouse')){
  const stock=warehouseStock(b), count=stock.reduce((n,r)=>n+r.count,0), capacity=E.warehouseCapacity[b.kind];
  const eligible=stock.filter(r=>warehouseMatches(r.item,b.warehouseMode,b.warehouseFilter)).reduce((n,r)=>n+r.count,0);
  let dispatch;
  if(b.warehouseMode==='paused')dispatch=status('paused','出荷停止中','設定による停止です。搬入は継続します。','paused');
  else if(b.warehouseCool>0)dispatch=normal('設定変更待ち',`残り ${b.warehouseCool.toFixed(1)}秒`);
  else if(!count)dispatch=normal('搬入待ち','倉庫内に在庫がありません。');
  else if(!eligible)dispatch=normal('出荷対象なし','現在の出荷条件に一致する在庫がありません。');
  else if(b.warehouseClock>=(E.warehouseDispatchSeconds[b.warehouseMode]||Infinity)&&!canSend)dispatch=blocked(outlets);
  else dispatch=normal('出荷待機中',`出荷対象 ${eligible}枚`);
  const detail=`保管 ${count} / ${capacity}枚。${dispatch.label}。${dispatch.detail}`;
  return count>=capacity?{...status('warehouse-full','倉庫満杯',detail,'critical'),count,capacity,dispatch}:{...dispatch,detail,count,capacity,dispatch};
 }
 if(kind.resource){
  if(b.cycle>=E.miningCycleSeconds&&!canSend)return blocked(outlets);
  return normal('採集中','資源を採集しています。');
 }
 if(b.output){if(!canSend)return blocked(outlets);return normal('完成品の搬出待ち','出口へ完成品を搬送します。');}
 if(kind.module){if(!Object.values(b.inventory).some(n=>n>0))return normal('搬入待ち','強化するカードの到着を待っています。');return normal('加工中','カードを加工しています。');}
 const list=recipes[b.kind]||[];
 let recipe=list.find(r=>r.id===b.recipe);
 if(!recipe&&b.mode==='auto'){
  recipe=list.find(r=>Object.entries(r.input).every(([name,n])=>inventoryCount(b,name)>=n));
  if(!recipe)return shortage('自動生産：製造可能な素材の組み合わせを待っています。');
 }
 if(!recipe)return status('recipe','レシピ未設定','製造するレシピを選択してください。','warning');
 const missing=Object.entries(recipe.input).map(([name,n])=>({name,needed:n,have:inventoryCount(b,name)})).filter(r=>r.have<r.needed);
 if(missing.length)return {...shortage(missing.map(r=>`${r.name} ${r.have}/${r.needed}`).join('、')+' が不足しています。'),missing};
 return normal('製造中',`${recipe.name}を製造しています。`);
}
// Same mapping as engine.shippingCell; each partition has independent capacity.
const cellSlots=[[0,1],[2,3],[6,7],[4,5]];
export function inspectHand(state){
 const groups=state.shippingGroups.map((cells,index)=>{const slots=cells.flatMap(i=>cellSlots[i]);const count=slots.filter(i=>state.hand[i]!=null).length;return {index,cells,slots,count,capacity:slots.length,full:count===slots.length};});
 const count=state.hand.filter(x=>x!=null).length;
 return {count,capacity:state.hand.length,full:count===state.hand.length,groups};
}
// Client-side observer: no mutation of factory state, no snapshot/network changes.
export function createFactoryDiagnostics(){
 const transport=createTransportDiagnostics();let alerts=[];
 let history=new Map(), current=new Map(), last=-Infinity, session=null;
 function reset(){transport.reset();alerts=[];history.clear();current.clear();last=-Infinity;session=null;}
 function sample(state){
  if(session!==state.zoneSeed||state.tick<last){reset();session=state.zoneSeed;}
  if(state.tick-last<C.sampleSeconds)return current;
  last=state.tick;
  const next=new Map(), seen=new Map(), beltMap=new Map(state.belts.map(b=>[`${b.x},${b.y}`,b]));
  for(const b of state.buildings){
   const value=inspectFacility(b,beltMap), identity=`${b.kind}:${b.x}:${b.y}:${b.rotation}:${b.recipe}:${b.mode}:${b.warehouseMode}:${b.warehouseFilter}`;
   const old=history.get(b.id), since=old?.code===value.code&&old.identity===identity?old.since:state.tick;
   seen.set(b.id,{code:value.code,identity,since});
   next.set(b.id,{...value,visible:!!value.level&&state.tick-since+1e-8>=value.delay});
  }
  history=seen;alerts=transport.sample(state,inspectHand(state),next,outputBelts);current=next;return current;
 }
 return {sample,reset,alerts:()=>alerts};
}
