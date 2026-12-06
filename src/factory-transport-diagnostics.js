// Read-only mirror of terminal routing. The simulation accepts even unused materials
// into ordinary factories; never report such a delivery as mechanically blocked.
import {catalog, footprint, SHIP_X, SHIP_Y} from './engine.js';
import {FACTORY_ECONOMY as E} from './factory-economy-config.js';
import {DIAGNOSTICS as C} from './factory-diagnostics-config.js';
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
const facing=[[1,0],[0,1],[-1,0],[0,-1]];
const key=(x,y)=>`${x},${y}`;
export function createTransportIndex(state,hand){
 const buildings=new Map(), belts=new Map(state.belts.map(b=>[b.id,b])), shipping=new Map();
 for(const b of state.buildings){const [w,h]=footprint(b.kind,b.rotation);for(let y=b.y;y<b.y+h;y++)for(let x=b.x;x<b.x+w;x++)buildings.set(key(x,y),b);}
 for(const g of hand.groups)for(const c of g.cells)shipping.set(key(SHIP_X+c%2,SHIP_Y+Math.floor(c/2)),g);
 return {buildings,belts,shipping};
}
export function terminalDiagnosis(b,index){
 const neighbours=dirs.map(([dx,dy])=>({dx,dy,x:b.x+dx,y:b.y+dy}));
 const ship=neighbours.filter(p=>index.shipping.has(key(p.x,p.y)));
 if(ship.length){if(ship.some(p=>!index.shipping.get(key(p.x,p.y)).full))return null;
  return {code:'shipping-full',label:'出荷区画満杯',detail:'接続先の手札に空きがありません。',roots:[...new Map(ship.map(p=>{const g=index.shipping.get(key(p.x,p.y));return [g.index,{key:`ship:${g.index}`,x:p.x,y:p.y,label:`出荷区画 ${g.index+1} の手札満杯`}]})).values()]};}
 const adjacent=neighbours.map(p=>({...p,target:index.buildings.get(key(p.x,p.y))})).filter(p=>p.target);
 const valid=adjacent.filter(({target:t,dx,dy})=>{if(catalog[t.kind].resource)return false;const [fx,fy]=facing[t.rotation%4];return t.kind.startsWith('warehouse')?dx!==-fx||dy!==-fy:dx===fx&&dy===fy;});
 if(valid.some(({target:t})=>!t.kind.startsWith('warehouse')||Object.values(t.inventory).reduce((a,n)=>a+n,0)<E.warehouseCapacity[t.kind]))return null;
 if(valid.length)return {code:'warehouse-full',label:'倉庫の空き待ち',detail:'接続先の倉庫が満杯です。',roots:valid.map(({target:t})=>({key:`facility:${t.id}`,x:t.x,y:t.y,label:`${catalog[t.kind].name}の満杯`}))};
 return {code:adjacent.length?'wrong-input':'dead-end',label:adjacent.length?'搬入方向が不適合':'搬送先なし',detail:adjacent.length?'施設の搬入口に接続してください。':'ベルトの終点を施設または出荷口へ接続してください。',roots:[{key:`belt:${b.id}`,x:b.x,y:b.y,label:adjacent.length?'ベルトの搬入方向':'ベルトの終点未接続'}]};
}
// Require every alternative route to be occupied and independently proven blocked.
// Cycles, missing graph edges, and moving cargo remain unknown, not invented causes.
export function traceBlocked(b,index,terminals,visiting=new Set(),memo=new Map()){
 if(!b?.item||b.phase<1||visiting.has(b.id))return null;
 if(memo.has(b.id))return memo.get(b.id);
 if(!b.next?.length)return terminals.get(b.id)?.roots||null;
 visiting.add(b.id);const roots=new Map();let known=true;
 for(const id of b.next){const result=traceBlocked(index.belts.get(id),index,terminals,visiting,memo);if(!result){known=false;break;}for(const r of result)roots.set(r.key,r);}
 visiting.delete(b.id);const result=known?[...roots.values()]:null;memo.set(b.id,result);return result;
}
export function createTransportDiagnostics(){
 let history=new Map();
 function reset(){history.clear();}
 function sample(state,hand,facilities,outputBelts){
  const index=createTransportIndex(state,hand), terminals=new Map(), nextHistory=new Map(), alerts=[];
  for(const b of state.belts){if(!b.item||b.phase<1||b.next?.length)continue;const r=terminalDiagnosis(b,index);if(!r)continue;
   const signature=r.code+':'+r.roots.map(x=>x.key).join(','),old=history.get(b.id),since=old?.signature===signature?old.since:state.tick;
   nextHistory.set(b.id,{signature,since});if(state.tick-since+1e-8<C.terminalSeconds)continue;
   terminals.set(b.id,r);alerts.push({...r,key:`belt:${b.id}`,x:b.x,y:b.y,name:'ベルト終点',level:r.roots.some(x=>x.key===`belt:${b.id}`)?'warning':'waiting',visible:true});
  }
  history=nextHistory;
  const memo=new Map(), byPosition=new Map(state.belts.map(b=>[key(b.x,b.y),b]));
  for(const b of state.buildings){const r=facilities.get(b.id);if(!r?.visible||r.code!=='blocked')continue;const outlets=outputBelts(b,byPosition);if(!outlets.length)continue;
   const results=outlets.map(t=>traceBlocked(t,index,terminals,new Set(),memo));if(results.some(x=>!x))continue;
   const roots=[...new Map(results.flat().map(x=>[x.key,x])).values()];if(!roots.length)continue;
   facilities.set(b.id,{...r,level:'waiting',roots,detail:`${r.detail} 確認先：${roots.map(x=>x.label).join('・')}。`});
  }
  for(const b of state.buildings){const r=facilities.get(b.id);if(r?.visible&&r.level!=='paused')alerts.push({...r,key:`facility:${b.id}`,name:catalog[b.kind].name,x:b.x,y:b.y});}
  for(const g of hand.groups){if(!g.full)continue;const c=g.cells[0];alerts.push({key:`ship:${g.index}`,x:SHIP_X+c%2,y:SHIP_Y+Math.floor(c/2),name:`出荷区画 ${g.index+1}`,label:'手札満杯',detail:`${g.count}/${g.capacity}枚`,level:'critical',visible:true});}
  return alerts.sort((a,b)=>({critical:0,warning:1,waiting:2}[a.level]-({critical:0,warning:1,waiting:2}[b.level]))||a.y-b.y||a.x-b.x);
 }
 return {sample,reset};
}
