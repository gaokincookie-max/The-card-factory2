// B-03 graph validation mirrors conveyor movement and terminal acceptance, not a reference coordinate list.
import {footprint,beltAt,buildingAt,recipes,catalog,warehouseStock} from './engine.js';
import {warehouseMatches} from './warehouse-policy.js';
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
const SLOT_MAP=[[0,1],[2,3],[6,7],[4,5]];
const LIGHT='軽装歩兵',HEAVY='重装歩兵',AID='応急処置',MAT='資材調達';
export const groupKey=g=>[...g].sort().join(',');
export const slots=g=>g.flatMap(c=>SLOT_MAP[c]);
export const warehouse=b=>!!b?.kind.startsWith('warehouse');
export const stock=(w,name)=>warehouseStock(w).some(v=>v.item.name===name&&v.count>0);

function outputBelts(f,source){
 const [w,h]=footprint(source.kind,source.rotation);
 const directions=catalog[source.kind].resource?DIR:[DIR[source.rotation]];
 return directions.flatMap(([dx,dy])=>Array.from({length:dx?h:w},(_,i)=>beltAt(f,
  dx===1?source.x+w:dx===-1?source.x-1:source.x+i,
  dy===1?source.y+h:dy===-1?source.y-1:source.y+i))).filter(Boolean);
}
function terminalDestinations(f,bt){
 // Shipping takes precedence over nearby facilities, exactly as in routeBelts.
 const shipping=DIR.map(([dx,dy])=>[bt.x+dx,bt.y+dy]).find(([x,y])=>x>=11&&x<=12&&y>=11&&y<=12);
 if(shipping){const c=(shipping[1]-11)*2+shipping[0]-11;return ['g:'+groupKey(f.shippingGroups.find(g=>g.includes(c)))];}
 const result=[];
 for(const [dx,dy] of DIR){const z=buildingAt(f,bt.x+dx,bt.y+dy);if(!z||catalog[z.kind].resource)continue;
  const [vx,vy]=DIR[z.rotation];
  if(warehouse(z)?dx===-vx&&dy===-vy:dx!==vx||dy!==vy)continue;
  // The engine may try another eligible neighbor when a warehouse is full.
  result.push('b:'+z.id);
  if(!warehouse(z))break;
 }
 return result.length?result:['blocked'];
}
export function destinations(f,source){
 const byId=new Map(f.belts.map(v=>[v.id,v])),visiting=new Set(),seen=new Set(),out=new Set();
 function walk(bt){
  if(!bt){out.add('blocked');return;}
  if(visiting.has(bt.id)){out.add('cycle');return;}
  if(seen.has(bt.id))return;
  visiting.add(bt.id);
  if(bt.next.length)bt.next.forEach(id=>walk(byId.get(id)));
  else terminalDestinations(f,bt).forEach(key=>out.add(key));
  visiting.delete(bt.id);seen.add(bt.id);
 }
 outputBelts(f,source).forEach(walk);return out;
}
const only=(set,key)=>set.size===1&&set.has(key);
function source(f,name){return f.buildings.find(b=>recipes[b.kind]?.some(r=>r.id===b.recipe&&r.name===name));}
function traceWarehouses(f,start){
 let end=start;const chain=[],visited=new Set();
 while(end.size===1&&[...end][0].startsWith('b:')){
  const id=Number([...end][0].slice(2)),z=f.buildings.find(b=>b.id===id);
  if(!warehouse(z))break;
  if(visited.has(id)){end=new Set(['cycle']);break;}
  visited.add(id);chain.push(z);end=destinations(f,z);
 }
 return {chain,end};
}
const allows=(w,name)=>warehouseMatches({name,mods:[]},w.warehouseMode,w.warehouseFilter);

export function supplyLayout(f){
 const g=f.shippingGroups.find(g=>g.length===2),singles=f.shippingGroups.filter(g=>g.length===1);
 const partition=!!g&&singles.length===2&&f.shippingGroups.length===3;
 const l=source(f,LIGHT),h=source(f,HEAVY),a=source(f,AID),m=source(f,MAT);
 const trace=b=>traceWarehouses(f,b?destinations(f,b):new Set());
 const lt=trace(l),ht=trace(h),at=trace(a),mt=trace(m);
 // Extra warehouses are supported, but only a shared warehouse may be the switching point.
 // Other warehouses on the unit route must allow their relevant card through.
 const shared=lt.chain.filter(w=>ht.chain.includes(w));
 const candidates=shared.filter(w=>lt.chain.every(z=>z===w||allows(z,LIGHT))&&ht.chain.every(z=>z===w||allows(z,HEAVY)));
 const w=candidates.find(z=>z.warehouseMode==='name')||candidates.find(z=>stock(z,LIGHT)&&stock(z,HEAVY))||candidates[0];
 const unit=partition&&!!w&&only(lt.end,'g:'+groupKey(g))&&only(ht.end,'g:'+groupKey(g));
 const ag=partition&&at.chain.every(z=>allows(z,AID))&&singles.find(g=>only(at.end,'g:'+groupKey(g)));
 const mg=partition&&mt.chain.every(z=>allows(z,MAT))&&singles.find(g=>only(mt.end,'g:'+groupKey(g)));
 // Do not accept accidental raw-material bypasses into a card supply lane or its warehouses.
 const cardSources=new Set([l,h,a,m]);
 const supplyWarehouses=new Set([...lt.chain,...ht.chain,...at.chain,...mt.chain].map(z=>'b:'+z.id));
 const rawBypass=f.buildings.filter(z=>!warehouse(z)&&!cardSources.has(z)).some(z=>{
  const d=destinations(f,z);return [...d].some(k=>k.startsWith('g:')||supplyWarehouses.has(k)||[...traceWarehouses(f,new Set([k])).end].some(v=>v.startsWith('g:')));
 });
 const valid=!!(partition&&w&&unit&&ag&&mg&&groupKey(ag)!==groupKey(mg)&&!rawBypass);
 return {partition,w,unit,ag,mg,valid,g,rawBypass,unitWarehouses:[...new Set([...lt.chain,...ht.chain])],supportWarehouses:[...new Set([...at.chain,...mt.chain])],lightSource:l,heavySource:h,aidSource:a,materialSource:m};
}

// Tutorial predicates: history records real inbound cards, independently of current outbound settings.
export const receivedUnit=(s,w,name)=>!!w&&(stock(w,name)||!!s?.received?.[w.id]?.[name]);
export const safeBuildMode=w=>!!w&&(w.warehouseMode==='paused'||w.warehouseMode==='name'&&w.warehouseFilter===LIGHT);
