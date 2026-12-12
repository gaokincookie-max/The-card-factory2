// C-02: complete upstream production, with editable downstream routes.
import {place,beltLine,selectRecipe,setWarehouseMode,setShippingGroups,step,buildingAt,warehouseStock,itemName,itemMods,beltAt} from './engine.js';
import {PLAN_BUILDINGS,PLAN_ROUTES,ASSEMBLY_ZONES} from './advanced-assembly-training.js';
import {deploy} from './battle.js';
export const EXP_FIRST=[12,16], EXP_SECOND=[14,16], EXP_WAREHOUSE=[16,15];
export const EXTRA_BUILDINGS=[['iron',1,16,0],['chem',1,21,0],['infantry',7,16,0,'card_2_infantry'],['smelter',4,20,0,'armor'],['smelter',4,21,0,'gunpowder'],['infantry',7,21,0,'card_3_infantry'],['warehouseSmall',...EXP_WAREHOUSE,0],['moduleAttack',...EXP_FIRST,0]];
const EXTRA_ROUTES=[[[2,16],[7,16]],[[3,16],[3,20]],[[3,20],[4,20]],[[2,21],[4,21]],[[4,20],[5,20]],[[5,20],[6,20]],[[6,20],[6,21]],[[4,21],[6,21]],[[6,21],[7,21]],[[9,16],[12,16]],[[12,16],[16,16]],[[16,16],[16,15]],[[9,22],[10,22]]];
export const FIXED_ROUTES=[...PLAN_ROUTES,...EXTRA_ROUTES];
export const PLAN_MODULES=[{kind:'moduleAttack',x:14,y:10,rotation:0,label:'攻撃'},{kind:'moduleReload',x:16,y:10,rotation:0,label:'装填'},{kind:'moduleAttack',x:13,y:22,rotation:0,label:'攻撃'},{kind:'moduleHP',x:16,y:22,rotation:0,label:'耐久'}];
export const COMBINATION_ROUTES=[[[13,10],[14,10]],[[14,10],[16,10]],[[16,10],[18,10]],[[18,10],[18,11]],[[18,11],[13,11]],[[10,22],[13,22]],[[13,22],[16,22]],[[16,22],[19,22]],[[19,22],[19,13]],[[19,13],[12,13]]];
export const must=e=>{if(e)throw Error('C-02: '+e)};
export function prepareCombination(f,b){
 f.zones=[...ASSEMBLY_ZONES.map(z=>({...z})),{kind:'iron',x:1,y:16},{kind:'chem',x:1,y:21}];f.money=2000;
 for(const [kind,x,y,r,recipe] of [...PLAN_BUILDINGS,...EXTRA_BUILDINGS]){must(place(f,kind,x,y,r));if(recipe)must(selectRecipe(f,f.buildings.at(-1).id,recipe));}
 must(setWarehouseMode(f,buildingAt(f,...EXP_WAREHOUSE).id,'paused'));
 for(const [a,z] of FIXED_ROUTES)must(beltLine(f,...a,...z));
 must(setShippingGroups(f,[[0,1],[2,3]]));
 // The artillery output stub must not ship before the player builds the upgrade route.
 // Route it away from shipping to a dead end, rather than deleting any produced card.
 must(beltLine(f,11,10,12,10));
 // (12,10) also borders shipping; use a continuation to the non-shipping cell.
 must(beltLine(f,12,10,13,10));
 for(let i=0;i<4000&&!warehouseStock(buildingAt(f,...EXP_WAREHOUSE)).some(v=>itemName(v.item)==='軽装歩兵'&&itemMods(v.item).includes('attack'));i++)step(f,.05);
 if(!warehouseStock(buildingAt(f,...EXP_WAREHOUSE)).length)throw Error('C-02: 実験用カード未到着');
 f.money=350;
 if(!deploy(b,1,{name:'重装歩兵',mods:[]},2,0)||!deploy(b,1,{name:'自走砲',mods:[]},2,1))throw Error('C-02: 敵データなし');
}
export function buildReference(f){
 for(const m of PLAN_MODULES)must(place(f,m.kind,m.x,m.y,m.rotation));
 for(const [a,z] of COMBINATION_ROUTES)must(beltLine(f,...a,...z));
}
