import {footprint, SIZE, SHIP_X, SHIP_Y} from './engine.js';
import {inspectHand} from './factory-diagnostics.js';
const icons={warning:'!',critical:'!',paused:'Ⅱ',waiting:'…'};
export function updateBoardWarnings(cells,state,results,alerts=[]){
 const markers=new Map();
 for(const b of state.buildings){const r=results.get(b.id);if(!r?.visible)continue;const [w]=footprint(b.kind,b.rotation);markers.set(b.y*SIZE+b.x+w-1,r);}
 for(const g of inspectHand(state).groups)if(g.full)for(const c of g.cells)markers.set((SHIP_Y+Math.floor(c/2))*SIZE+SHIP_X+c%2,{level:'critical',label:'出荷区画の手札が満杯'});
 for(const r of alerts)if(r.key.startsWith('belt:'))markers.set(r.y*SIZE+r.x,r);
 cells.forEach((cell,i)=>{const r=markers.get(i), level=r?.level||'', symbol=r?icons[level]:'';if(cell.dataset.diagnostic!==level)cell.dataset.diagnostic=level;if(cell.dataset.diagnosticSymbol!==symbol)cell.dataset.diagnosticSymbol=symbol;});
}
export function updateHandIndicator(el,state){
 if(!el)return;const h=inspectHand(state), partial=h.groups.some(g=>g.full);
 const text=`手札 ${h.count}/${h.capacity}${h.full?' 満杯':partial?' 一部満杯':''}`;
 if(el.textContent!==text)el.textContent=text;
 el.dataset.full=String(h.full||partial);
 el.title=h.groups.map(g=>`区画${g.index+1}: ${g.count}/${g.capacity}`).join('・');
}
export function updateFacilityDiagnostic(el,r){
 if(!el||!r)return;
 const text=`${r.label}${r.detail?' — '+r.detail:''}`;
 if(el.textContent!==text)el.textContent=text;
 el.dataset.level=r.level||'';
}
