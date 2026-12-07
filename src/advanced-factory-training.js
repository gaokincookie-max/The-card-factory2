import {place,beltLine,selectRecipe,beltAt,itemName} from './engine.js';
import {FIRST_BELTS,S,cell,ui} from './tutorial-steps.js';
export const ADVANCED_ID='A-01';
export const ADVANCED_ROUTES=Object.freeze([[[4,4],[4,8]],[[4,8],[6,8]],[[8,9],[10,9]]]);
export const ADVANCED_STEPS=[
 S('A-01-01',1,'補助工場では資材調達を製造できますが、歩兵工場には素材が届いていません。今回は分岐と合流を使って両方のカードを出荷しましょう。',null),
 S('A-01-02',1,'歩兵工場に黄色い！が出ていたら素材不足の合図です。工場をタップして理由を確認してください。',cell(6,8,3,2),'act','advanced:inspect'),
 S('A-01-03',1,'軽装歩兵には鉄鉱石が必要です。採集施設を増やさず、既存のベルトから素材を分けてみましょう。',ui('#modalPanel')),
 S('A-01-04',1,'詳細画面を閉じてください。',ui('#modalPanel .modal-heading button'),'act','facilityclose'),
 S('A-01-05',1,'ベルト敷設モードを開きます。既存ベルトを始点にすると分岐を作れます。',ui('#belts'),'act','beltmode'),
 S('A-01-06',1,'光っている既存ベルトを始点としてタップしてください。',cell(4,4),'act','advanced:start:0',['既存の鉄鉱石ベルトを始点として選ぶと、新しい分岐を作れます。']),
 S('A-01-07',1,'下の光るマスを終点としてタップします。元のベルトはそのまま残ります。',cell(4,8),'act','advanced:route:0',['分岐点から真下へベルトを引きます。始点が解除された場合は、元の光るベルトから選び直してください。']),
 S('A-01-08',1,'新しいベルトの終点を始点にして、歩兵工場の左端まで接続してください。',cell(6,8),'act','advanced:route:1',['下に伸ばしたベルトの終点をタップし、歩兵工場の左上をタップします。']),
 S('A-01-09',1,'鉄鉱石が歩兵工場に届いて、軽装歩兵の製造が始まるまで観察しましょう。',cell(6,8,3,2),'observe','advanced:production'),
 S('A-01-10',1,'今度は合流です。歩兵工場の右下のマスを始点にし、右側の既存ベルトを終点にすると、完成カードが同じ搬送路に入ります。',cell(10,9),'act','advanced:route:2',['歩兵工場の右下から、右へ2マス先の既存ベルトまで直線を引きます。']),
 S('A-01-11',1,'資材調達と軽装歩兵が実際に出荷されるまで待ちましょう。手札が満杯なら戦闘画面で資材調達を使って空きを作れます。',cell(11,11,2,2),'observe','advanced:shipment'),
 S('A-01-12',1,'分岐しても採集量は増えません。合流先のベルトにも搬送能力の限界があります。素材不足や詰まりの警告を参考に調整しましょう。',null),
 S('A-01-13',1,'分岐と合流の演習は完了です。',null,'observe','advanced:shipment')
];
export function prepareAdvanced(factory){
 const check=e=>{if(e)throw Error('応用演習初期化: '+e)};
 factory.money=1000;
 for(const [kind,x,y,recipe] of [['iron',2,4],['support',6,4,'card_1_support'],['infantry',6,8,'card_2_infantry']]){check(place(factory,kind,x,y,0));if(recipe)check(selectRecipe(factory,factory.buildings.at(-1).id,recipe));}
 for(const s of FIRST_BELTS)check(beltLine(factory,...s.from,...s.to));
 factory.money=100;
}
function edge(f,a,b){const p=beltAt(f,...a),q=beltAt(f,...b);return !!(p&&q&&p.next.includes(q.id));}
export function routeReady(f,i){
 if(i===0)return edge(f,[4,4],[5,4])&&[4,5,6,7].every(y=>edge(f,[4,y],[4,y+1]));
 if(i===1)return edge(f,[4,8],[5,8])&&beltAt(f,5,8)?.outDirection===0;
 if(i===2)return edge(f,[9,9],[10,9])&&edge(f,[10,8],[10,9])&&edge(f,[10,9],[10,10]);
 return false;
}
export function advancedReady(f,check,ui){const b=f.buildings.find(b=>b.kind==='infantry'&&b.x===6&&b.y===8);
 if(check==='advanced:inspect')return !!b&&ui.facilityId===b.id;
 if(check==='advanced:start:0')return ui.beltStart?.x===4&&ui.beltStart?.y===4;
 if(check.startsWith('advanced:route:'))return routeReady(f,Number(check.at(-1)));
 if(check==='advanced:production')return !!b&&b.recipe==='card_2_infantry'&&(b.progress>0||itemName(b.output)==='軽装歩兵'||f.shipped.some(v=>itemName(v)==='軽装歩兵'));
 if(check==='advanced:shipment')return [0,1,2].every(i=>routeReady(f,i))&&['資材調達','軽装歩兵'].every(name=>f.shipped.some(v=>itemName(v)===name));
 return false;
}
// Course-specific guidance. Shared controller handles positioning, clipping and dock prerequisites.
export function advancedGuidance({step,ui,inBattle,modalVisible,factory}){
 const check=step.check||'';
 const guide=(focus,instruction)=>({focus,instruction});
 const selector=s=>({type:'ui',selector:s});
 if(inBattle&&check&&check!=='advanced:shipment')return guide(selector('#battleButton'),'工業画面へ戻って演習を続けましょう。');
 if(modalVisible&&(check.startsWith('advanced:route:')||check==='beltmode'||check==='advanced:start:0'))return guide(selector('#modalPanel .modal-heading button'),'詳細画面を閉じて、盤面の操作に戻りましょう。');
 if(check.startsWith('advanced:route:')){
  const [from,to]=ADVANCED_ROUTES[Number(check.at(-1))];
  if(ui.tool!=='belt')return guide(selector('#belts'),'ベルト敷設モードを開いてください。');
  if(!ui.beltStart)return guide(cell(...from),check==='advanced:route:2'?'合流を作ります。歩兵工場の右下を始点にし、既存ベルトを終点に選びましょう。':'光っているベルトを始点としてタップしてください。');
  if(ui.beltStart.x!==from[0]||ui.beltStart.y!==from[1])return guide(selector('#belts'),'始点が異なります。ベルト敷設ボタンで一度解除して、選び直してください。');
  return guide(cell(...to),check==='advanced:route:2'?'光っている既存ベルトを終点にタップすると、完成カードの経路が合流します。':check==='advanced:route:1'?'光っている歩兵工場の左端を終点にタップしてください。':step.text);
 }
 if(check==='advanced:start:0'&&ui.tool!=='belt')return guide(selector('#belts'),'ベルト敷設モードを開いてください。');
 if(check==='advanced:inspect'&&ui.tool==='belt')return guide(selector('#belts'),'ベルト敷設モードを終了してから、歩兵工場を開いてください。');
 if(check==='advanced:shipment'&&inBattle){
  if(advancedReady(factory,check,ui))return guide(selector('#battleButton'),'両方のカードが出荷されました。工業画面へ戻って確認しても、ここから次へ進んでも構いません。');
  return guide(selector('#combatHand'),'資材調達を戦場中央へドラッグして使いましょう。次のカードが届いて満杯になったら、繰り返し使ってください。');
 }
 return null;
}
export function advancedFeedback(factory,step,outcomeReady){
 if(step.check==='advanced:shipment'&&!outcomeReady&&factory.hand.every(Boolean))return '手札が満杯です。戦闘画面で資材調達を使用してください。再び満杯になったら繰り返しましょう。';
 return '';
}
