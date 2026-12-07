import {place,beltLine,selectRecipe,beltAt,itemName,inventoryCount,recipes} from './engine.js';
import {S,cell,ui} from './tutorial-steps.js';

// Compact course-specific resource layout; normal matches and A-01 are unchanged.
export const ASSEMBLY_ZONES=[{kind:'copper',x:2,y:1},{kind:'iron',x:2,y:4},{kind:'chem',x:2,y:7},{kind:'oil',x:20,y:4}];
const targets={precision:['assembler',8,2,'precision'],vehicle:['vehicle',11,7,'card_4_vehicle']};
const target=(f,k)=>f.buildings.find(b=>b.kind===targets[k][0]&&b.x===targets[k][1]&&b.y===targets[k][2]);
export const ASSEMBLY_ROUTES=[[[7,1],[7,2]],[[12,2],[12,6]]];
const line=(f,a,b)=>{const err=beltLine(f,...a,...b);if(err)throw Error(`${a} → ${b}: ${err}`);};
export function prepareAssembly(f){
 f.zones=ASSEMBLY_ZONES.map(z=>({...z}));f.money=2000;
 const buildings=[['copper',2,1,0],['iron',2,4,0],['chem',2,7,0],['oil',20,4,0],['smelter',5,1,0,'wire'],['smelter',5,4,0,'iron_bar'],['smelter',5,7,0,'gunpowder'],['smelter',17,4,2,'fuel'],['assembler',8,2,0],['assembler',8,5,0,'ammo'],['vehicle',11,7,1]];
 for(const [k,x,y,r,recipe] of buildings){const e=place(f,k,x,y,r);if(e)throw Error(e);if(recipe){const e=selectRecipe(f,f.buildings.at(-1).id,recipe);if(e)throw Error(e);}}
 for(const [a,b] of [ [[3,1],[5,1]],[[3,4],[5,4]],[[3,7],[5,7]],[[20,4],[17,4]],[[5,1],[7,1]],[[5,4],[6,4]],[[6,4],[6,3]],[[6,3],[8,3]],[[6,4],[6,5]],[[6,5],[8,5]],[[5,7],[7,7]],[[7,7],[7,6]],[[7,6],[8,6]],[[9,2],[12,2]],[[9,5],[11,5]],[[11,5],[11,6]],[[17,4],[14,4]],[[14,4],[14,6]],[[14,6],[13,6]],[[11,9],[11,10]] ])line(f,a,b);
 f.money=100;
}
const recipeText=(k)=>{const [kind,,,id]=targets[k];const r=recipes[kind].find(r=>r.id===id);return `${r.name}：${Object.entries(r.input).map(([n,q])=>`${n} ×${q}`).join('、')}（${r.seconds}秒）`;};
export const ASSEMBLY_STEPS=[
 S('A-02-01',1,'今回は自走砲を製造します。原料を加工し、さらに組み立てて中間素材を作る生産ラインです。加工炉や一部の搬送路は設置済みです。',null),
 S('A-02-02',1,'まず車両・重工業工場をタップして、完成カードから必要な素材を逆算しましょう。',cell(11,7,3,3),'act','advanced:assembly:inspect:vehicle'),
 S('A-02-03',1,`自走砲を選択してレシピを確定してください。${recipeText('vehicle')}。`,ui('[data-recipe-id="card_4_vehicle"]'),'act','advanced:assembly:recipe:vehicle',['レシピ一覧から自走砲を選び、必要素材を確認して確定します。']),
 S('A-02-04',1,'燃料と高性能弾薬の供給ラインは用意されています。残る精密機械を作りましょう。詳細画面を閉じてください。',ui('#modalPanel .modal-heading button'),'act','facilityclose'),
 S('A-02-05',1,'上側の組立加工機を開きましょう。加工炉で作った素材をさらに加工する施設です。',cell(8,2,2,2),'act','advanced:assembly:inspect:precision'),
 S('A-02-06',1,`精密機械を選び、レシピを確定してください。${recipeText('precision')}。`,ui('[data-recipe-id="precision"]'),'act','advanced:assembly:recipe:precision',['精密機械のカードをタップし、右側の確定ボタンを押します。']),
 S('A-02-07',1,'鉄材は供給されていますが、銅線の経路が途中で途切れています。詳細画面を閉じましょう。',ui('#modalPanel .modal-heading button'),'act','facilityclose'),
 S('A-02-08',1,'既存の銅線ベルトから下へ1マス延ばし、組立加工機の左上の入口につなげてください。',cell(7,2),'act','advanced:assembly:route:0',['銅線が止まっているベルトの終点を始点にし、その真下のマスへ延ばします。']),
 S('A-02-09',1,'両方の素材が届き、精密機械が実際に作られるまで観察しましょう。',cell(8,2,2,2),'observe','advanced:assembly:product'),
 S('A-02-10',1,'精密機械の搬出路を車両工場へ接続します。上側のベルト終点から真下へ伸ばしてください。',cell(12,6),'act','advanced:assembly:route:1',['精密機械の出口から右に伸びる既設ベルトの終点を始点にし、車両工場の上まで真下に延ばします。']),
 S('A-02-11',1,'3種類の中間素材が車両工場に届くと、自走砲の製造が始まります。出荷されるまで待ちましょう。',cell(11,7,3,3),'observe','advanced:assembly:shipment'),
 S('A-02-12',1,'完成カードから逆算すると、必要な加工炉や組立加工機が分かります。素材不足の警告も確認しながら生産ラインを設計しましょう。',null),
 S('A-02-13',1,'複雑なカードの製造演習は完了です。',null,'observe','advanced:assembly:shipment')
];
export function assemblyRouteReady(f,i){const [a,z]=ASSEMBLY_ROUTES[i];for(let y=a[1];y<z[1];y++){const p=beltAt(f,a[0],y),q=beltAt(f,a[0],y+1);if(!p||!q||!p.next.includes(q.id))return false;}return true;}
export function assemblyReady(f,check,state){const parts=check.split(':'),action=parts[2],k=parts[3];if(action==='inspect')return !!target(f,k)&&state.facilityId===target(f,k).id;if(action==='recipe'){const b=target(f,k);return b?.mode==='manual'&&b.recipe===targets[k][3];}if(action==='route')return assemblyRouteReady(f,Number(k));if(action==='product'){const b=target(f,'precision');return itemName(b?.output)==='精密機械'||f.belts.some(b=>itemName(b.item)==='精密機械')||!!inventoryCount(target(f,'vehicle')||{inventory:{}},'精密機械')||f.shipped.some(v=>itemName(v)==='自走砲');}if(action==='shipment')return assemblyRouteReady(f,0)&&assemblyRouteReady(f,1)&&f.shipped.some(v=>itemName(v)==='自走砲');return false;}
export function assemblyGuidance({step,ui:state,inBattle,modalVisible,factory}){const check=step.check||'',parts=check.split(':'),action=parts[2],k=parts[3],guide=(focus,instruction)=>({focus,instruction});if(inBattle)return guide(ui('#battleButton'),'工業画面へ戻って演習を続けましょう。');if((action==='inspect'||action==='recipe')&&state.tool==='belt'&&!modalVisible)return guide(ui('#belts'),'ベルト敷設モードを終了してから施設を開いてください。');if(action==='inspect'&&modalVisible&&state.facilityId!==target(factory,k)?.id)return guide(ui('#modalPanel .modal-heading button'),'別の詳細画面を閉じてください。');if(action==='recipe'){const b=target(factory,k);if(!modalVisible||state.facilityId!==b?.id){if(modalVisible)return guide(ui('#modalPanel .modal-heading button'),'別の詳細画面を閉じてください。');return guide(cell(targets[k][1],targets[k][2]),'対象の施設を開いてください。');}const selected=globalThis.document?.querySelector?.(`[data-recipe-id="${targets[k][3]}"].selected`);return guide(ui(selected?'.recipe-confirm':`[data-recipe-id="${targets[k][3]}"]`),selected?'「このレシピを確定する」をタップしてください。':step.text);}
 if(action==='route'){const [a,z]=ASSEMBLY_ROUTES[Number(k)];if(modalVisible)return guide(ui('#modalPanel .modal-heading button'),'詳細画面を閉じてください。');if(state.tool!=='belt')return guide(ui('#belts'),'ベルト敷設モードを開いてください。');if(!state.beltStart)return guide(cell(...a),'光っている既存ベルトを始点に選んでください。');if(state.beltStart.x!==a[0]||state.beltStart.y!==a[1])return guide(ui('#belts'),'始点を解除して選び直してください。');return guide(cell(...z),'光っているマスを終点としてタップしてください。');}return null;}
