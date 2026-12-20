// D-04 reference production network. All construction uses the normal engine.
import {place,beltLine,selectRecipe,setShippingGroups,remove,buildingAt} from './engine.js';
import {deploy} from './battle.js';
export const N={heavy:'重装歩兵',turret:'対歩兵銃座',mg:'機関銃班',at:'対戦車班',bomb:'対歩兵爆撃',rocket:'対装甲ロケット'};
export const IDS={turret:'card_13_infantry',mg:'card_4_infantry',at:'card_12_infantry',bomb:'card_14_support',rocket:'card_13_support'};
export const ZONES=[{kind:'iron',x:1,y:9},{kind:'chem',x:1,y:15},{kind:'chem',x:21,y:9},{kind:'oil',x:11,y:21},{kind:'copper',x:1,y:20}];
export const BUILDINGS=[['iron',1,9,0],['chem',1,15,0],['chem',21,9,0],['oil',11,21,0],['smelter',4,10,0,'iron_bar'],['smelter',4,15,0,'gunpowder'],['smelter',19,12,2,'gunpowder'],['infantry',7,10,0,'card_3_infantry'],['support',15,12,2,'card_8_support']];
export const ROUTES=[[[2,10],[4,10]],[[4,10],[7,10]],[[2,15],[4,15]],[[4,15],[6,15]],[[6,15],[6,11]],[[6,11],[7,11]],[[21,9],[20,9]],[[20,9],[20,12]],[[20,12],[19,12]],[[19,12],[17,12]],[[9,11],[10,11]],[[15,12],[13,12]],[[12,22],[18,22]],[[18,22],[18,13]],[[18,13],[17,13]]];
export const FUEL={kind:'smelter',x:15,y:22,rotation:0,w:1,h:1,label:'燃料'};
export const FUEL_ROUTES=[[[14,22],[15,22]],[[15,22],[16,22]],[[16,22],[16,19]],[[16,19],[6,19]],[[6,19],[6,15]]];
export const must=e=>{if(e)throw Error('D-04: '+e)};
export const item=(name,mods=[])=>({name,mods});
export const FIRST=[[ '軽装歩兵',1,0],['突撃班',2,0],['軽装歩兵',2,1],['軽装歩兵',3,0]];
export const SECOND=[['軽戦車',1,0],[N.heavy,2,0],['自走砲',2,1],['軽戦車',3,0]];
export function spawnWave(b,list){for(const [name,c,r] of list)if(!deploy(b,1,item(name),c,r))throw Error('D-04: 敵配置失敗 '+name);}
export function prepareAdaptation(f,b){f.zones=ZONES.map(v=>({...v}));f.money=2000;for(const [kind,x,y,rotation,id] of BUILDINGS){must(place(f,kind,x,y,rotation));if(id)must(selectRecipe(f,f.buildings.at(-1).id,id));}for(const [a,z] of ROUTES)must(beltLine(f,...a,...z));must(setShippingGroups(f,[[0,1],[2,3]]));f.money=250;b.scriptedOpponents=true;spawnWave(b,FIRST);if(!deploy(b,0,item(N.heavy,['hp']),2,0))throw Error('D-04: 味方配置失敗');}
export function referenceConversion(f){remove(f,FUEL.x,FUEL.y);must(place(f,FUEL.kind,FUEL.x,FUEL.y,FUEL.rotation));must(selectRecipe(f,buildingAt(f,FUEL.x,FUEL.y).id,'fuel'));for(const [a,z] of FUEL_ROUTES)must(beltLine(f,...a,...z));}
