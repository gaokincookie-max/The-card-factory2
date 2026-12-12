// B-03 initial production lines and one tested reference layout.
import {place,beltLine,selectRecipe,step} from './engine.js';
import {deploy} from './battle.js';
export const INITIAL_BUILDINGS=[['iron',2,4],['chem',2,17],['infantry',6,4,'card_2_infantry'],['smelter',4,12,'armor'],['smelter',4,13,'gunpowder'],['infantry',6,12,'card_3_infantry'],['smelter',5,18,'medicine'],['support',7,18,'card_7_support'],['support',6,1,'card_1_support']];
const INITIAL_ROUTES=[[[3,4],[6,4]],[[3,5],[3,12]],[[3,12],[4,12]],[[4,12],[6,12]],[[3,17],[3,13]],[[3,13],[4,13]],[[4,13],[6,13]],[[3,18],[5,18]],[[5,18],[7,18]],[[3,4],[3,2]],[[3,2],[6,2]],[[8,5],[9,5]],[[8,13],[9,13]],[[9,19],[10,19]],[[8,2],[9,2]]];
// Keep the supplied raw-material production network intact; output stubs remain editable.
const upstreamCells=new Set(INITIAL_ROUTES.slice(0,11).flatMap(([p,q])=>{
 const dx=Math.sign(q[0]-p[0]),dy=Math.sign(q[1]-p[1]);
 return Array.from({length:Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])+1},(_,i)=>`${p[0]+i*dx},${p[1]+i*dy}`);
}));
export const isFixedUpstream=(x,y)=>upstreamCells.has(`${x},${y}`);
export const PLAN_WAREHOUSE={kind:'warehouseSmall',x:10,y:9,rotation:0};
export const PLAN_GROUPS=[[0,1],[2],[3]];
export const PLAN_ROUTES=[[[9,5],[10,5]],[[10,5],[10,9]],[[9,13],[10,13]],[[10,13],[10,9]],[[10,9],[11,9]],[[11,9],[11,10]],[[10,19],[11,19]],[[11,19],[11,13]],[[9,2],[15,2]],[[15,2],[15,12]],[[15,12],[13,12]]];
export function prepareSupply(f,b){
 f.zones=[{kind:'iron',x:2,y:4},{kind:'chem',x:2,y:17},{kind:'copper',x:18,y:3},{kind:'oil',x:18,y:18}];f.money=1000;
 const ok=e=>{if(e)throw Error('B-03: '+e)};
 for(const [kind,x,y,r] of INITIAL_BUILDINGS){ok(place(f,kind,x,y,0));if(r)ok(selectRecipe(f,f.buildings.at(-1).id,r));}
 for(const [p,q] of INITIAL_ROUTES)ok(beltLine(f,...p,...q));
 for(let i=0;i<1600;i++)step(f,.05);f.money=250;
 // A harmless friendly unit allows normal support use during hand cleanup.
 if(!deploy(b,0,{name:'重装歩兵',mods:[]},2,0))throw Error('B-03: 戦闘データがありません');
}
