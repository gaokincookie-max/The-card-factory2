// C-02 tutorial: demonstrate duplicate processing, then design real multi-mod routes.
import {buildingAt,beltAt,itemName,itemMods,warehouseStock,catalog,footprint} from './engine.js';
import {S,cell,ui} from './tutorial-steps.js';
import {destinations} from './advanced-supply-layout.js';
import {FACTORY_ECONOMY} from './factory-economy-config.js';
import {EXP_SECOND,EXP_WAREHOUSE,PLAN_MODULES,COMBINATION_ROUTES} from './advanced-combination-plan.js';
const LIGHT='軽装歩兵',HEAVY='重装歩兵',ART='自走砲';
const need={ [HEAVY]:['attack','hp'],[ART]:['attack','reload']};
const names={attack:'攻撃',hp:'耐久',reload:'装填'};
const has=(v,name,mods)=>itemName(v)===name&&mods.every(m=>itemMods(v).includes(m));
const exact=(v,mods)=>has(v,LIGHT,mods)&&itemMods(v).length===mods.length;
const wh=f=>buildingAt(f,...EXP_WAREHOUSE), second=f=>buildingAt(f,...EXP_SECOND);
const stock=(f,mods)=>warehouseStock(wh(f)).some(v=>exact(v.item,mods));
const hand=(f,name)=>f.hand.findIndex(v=>has(v,name,need[name]));
const n=st=>Number(st.id.slice(-2));
const a=(i,text,focus=null,kind='next',check=null)=>S(`C-02-${String(i).padStart(2,'0')}`,1,text,focus,kind,check&&`advanced:combination:${check}`);
const ally=row=>({type:'battle',team:0,col:2,row});
export const COMBINATION_STEPS=[
 a(1,'攻撃は威力、耐久は最大HP、装填はリロード速度を強化します。今回は複数の強化を組み合わせましょう。'),
 a(2,'倉庫にある攻撃強化済み軽装歩兵の詳細を開き、攻撃力8→9を確認しましょう。',cell(...EXP_WAREHOUSE),'observe','singleDetail'),
 a(3,'カード詳細を閉じ、指定ベルトを撤去して2つ目の攻撃強化モジュールを右向きに設置しましょう。',cell(...EXP_SECOND),'act','duplicateBuild'),
 a(4,'2つ目のモジュールを開き、攻撃強化済みのカードがもう一度処理されるところを観察しましょう。',cell(...EXP_SECOND),'observe','duplicateProcess'),
 a(5,'2回通過しても攻撃力は9のままです。同じ強化は重複しません。倉庫のカード詳細を確認しましょう。',cell(...EXP_WAREHOUSE),'observe','duplicateDetail'),
 a(6,'2つ目の攻撃強化モジュールを撤去し、右向きの耐久強化モジュールへ交換しましょう。',cell(...EXP_SECOND),'act','mixedBuild'),
 a(7,'攻撃と耐久の両方を持つ軽装歩兵が倉庫に届くまで待ちましょう。',cell(...EXP_WAREHOUSE),'observe','mixedStock'),
 a(8,'複数強化済みのカード詳細を開きましょう。攻撃力9、最大HP84になっています。',cell(...EXP_WAREHOUSE),'observe','mixedDetail'),
 a(9,'異なる種類の強化は併用できます。強化を付与する順番は自由です。'),
 a(10,'実践用の重装歩兵と自走砲の生産ラインを用意しています。原料・加工工程は完成済みです。',cell(11,7,3,3)),
 a(11,'重装歩兵には攻撃＋耐久、自走砲には攻撃＋装填を付与します。出荷区画は上下4枠ずつに分割済みです。'),
 a(12,'強化ラインを自由に建築しましょう。同じカードが必要な強化モジュールをすべて通る経路を作り、手札へ出荷してください。3種類の強化は任意です。',null,'observe','comboBuild'),
 a(13,'両方の強化カードが手札に届きました。供給を確認してから進みましょう。',null,'observe','both'),
 a(14,'3種類すべてを併用することもできます。指定以外の強化を追加しても構いません。'),
 a(15,'戦闘画面へ移動しましょう。手札整理用に配置したユニットは、比較条件をそろえるため撤収します。',ui('#battleButton'),'act','battle'),
 a(16,'攻撃・耐久強化済みの重装歩兵を中央前衛へ配置しましょう。',ally(0),'act','heavyDeploy'),
 a(17,'攻撃・装填強化済みの自走砲を中央後衛へ配置しましょう。',ally(1),'act','artDeploy'),
 a(18,'敵も重装歩兵と自走砲ですが、強化されていません。戦闘を開始しましょう。'),
 a(19,'複数強化による性能差を観察しましょう。',null,'observe','win'),
 a(20,'強化モジュール編クリア！ 同種の効果は重複せず、異なる強化を組み合わせることで戦術に合わせたカードを作れます。')
];
export const createCombinationSession=()=>({duplicate:false,duplicateObserved:false,won:false,failed:false,cleanup:{},failure:null});
export function combinationPulse(f,b,u,s){
 const m=second(f);if(m?.kind==='moduleAttack'&&exact(m.moduleInput,['attack'])&&exact(m.output,['attack'])){s.duplicate=true;if(u.facilityId===m.id&&!u.detailVisible)s.duplicateObserved=true;}
 // Allow normal self-destruction/debris expiry while the scripted battle is paused.
 for(let c=0;c<5;c++)for(let r=0;r<2;r++){
  const v=b.units[0][c][r];if(!v||v.hp>0)continue;
  if(s.cleanup[v.id]===undefined)s.cleanup[v.id]=f.tick+Math.max(0,(v.deadUntil??b.time)-b.time);
  if(f.tick>=s.cleanup[v.id]){b.units[0][c][r]=null;delete s.cleanup[v.id];}
 }
}
export function combinationEnter(st,b,s){if(n(st)===3){s.duplicate=false;s.duplicateObserved=false;}if(n(st)===16){for(let c=0;c<5;c++)if(c!==2)for(let r=0;r<2;r++)b.units[0][c][r]=null;}if(n(st)===19){b.time=Math.max(b.time,b.ready);return false;}return true;}
// Trace terminal-to-terminal paths through modules/warehouses; the actual shipped card remains authoritative.
function paths(f,source,mods=[],seen=new Set()){
 if(!source||seen.has(source.id))return [];
 const next=new Set(seen);next.add(source.id);
 const tags=catalog[source.kind].module?[...new Set([...mods,catalog[source.kind].module])]:mods;
 return [...destinations(f,source)].flatMap(k=>k.startsWith('g:')?[{group:k,mods:tags}]:k.startsWith('b:')?(()=>{const z=f.buildings.find(b=>b.id===Number(k.slice(2)));return z&&(catalog[z.kind].module||z.kind.startsWith('warehouse'))?paths(f,z,tags,next):[];})():[]);
}
const recipe={ [HEAVY]:'card_3_infantry',[ART]:'card_4_vehicle'};
function plan(f,name){return paths(f,f.buildings.find(b=>b.recipe===recipe[name]));}
function valid(f,name){return plan(f,name).some(p=>need[name].every(m=>p.mods.includes(m)));}
const living=(b,team,row)=>b.units[team][2][row]?.hp>0;
export function combinationReady(f,check,u,b,s){switch(check.split(':')[2]){
 case 'singleDetail':case 'duplicateDetail':return u.detailVisible&&exact(u.detailItem,['attack']);
 case 'duplicateBuild':return second(f)?.kind==='moduleAttack'&&second(f)?.rotation===0;
 case 'duplicateProcess':return s.duplicateObserved;
 case 'mixedBuild':return second(f)?.kind==='moduleHP'&&second(f)?.rotation===0;
 case 'mixedStock':return stock(f,['attack','hp']);
 case 'mixedDetail':return u.detailVisible&&exact(u.detailItem,['attack','hp']);
 case 'comboBuild':case 'both':return combinationTasks({id:'C-02-12'},f).filter(t=>!t.optional).every(t=>t.done);
 case 'battle':return u.inBattle;
 case 'heavyDeploy':return living(b,0,0)&&has(b.units[0][2][0],HEAVY,need[HEAVY]);
 case 'artDeploy':return living(b,0,1)&&has(b.units[0][2][1],ART,need[ART]);
 case 'win':return s.won;
 default:return false;
}}
export function combinationControl(st,f,b,s){const i=n(st);
 if(s.failure)return s.failure;
 if(i<=8&&warehouseStock(wh(f)).reduce((a,v)=>a+v.count,0)>=FACTORY_ECONOMY.warehouseCapacity[wh(f).kind]&&((i<=4&&!s.duplicateObserved)||(i>=6&&!stock(f,['attack','hp']))))return s.failure={hold:true,failed:true,message:'実験用倉庫が満杯です。最初からやり直しましょう。',retryLabel:'実験をやり直す'};
 if(i===19){if(!living(b,1,0)&&!living(b,1,1)&&living(b,0,0)&&living(b,0,1)){s.won=true;return {hold:true};}if(!living(b,0,0)||!living(b,0,1))return s.failure={hold:true,failed:true,message:'味方が撃破されました。開戦前から再挑戦しましょう。'};}
 return null;
}
// Fixed upstream facilities and conveyors cannot be deleted. Downstream empty cells remain free.
const experimentCell=(x,y)=>y===16&&x>=10&&x<=16||x===16&&y===15;
const downstream=(x,y)=>(x>=13&&y>=9)||(y>=18&&x>=10)||(x===12&&y===13);
export function combinationCommand(st,type,p,f,b){const i=n(st),at=p.x===EXP_SECOND[0]&&p.y===EXP_SECOND[1];
 if(type==='REMOVE_AT'){
  if((i===3||i===6)&&at)return null;
  if(i===12&&downstream(p.x,p.y)&&!experimentCell(p.x,p.y)&&(!buildingAt(f,p.x,p.y)||catalog[buildingAt(f,p.x,p.y).kind].module||buildingAt(f,p.x,p.y).kind.startsWith('warehouse')))return null;
  return '演習で使用する生産設備と実験ラインは残してください。';
 }
 if(type==='BUILD_FACILITY'){
  if(at&&((i===3&&p.kind==='moduleAttack')||(i===6&&p.kind==='moduleHP'))&&(p.rotation??0)===0)return null;
  if(i===12&&(catalog[p.kind]?.module||p.kind.startsWith('warehouse'))){const [w,h]=footprint(p.kind,p.rotation??0);if(Array.from({length:w*h},(_,k)=>[p.x+k%w,p.y+Math.floor(k/w)]).every(([x,y])=>downstream(x,y)&&!experimentCell(x,y)))return null;}
  return '指定の強化モジュール、または自由課題用の施設を設置してください。';
 }
 if(type==='PLACE_BELT'){
  if(i!==12)return '搬送経路の変更は自由建築で行います。';
  const dx=Math.sign(p.x2-p.x1),dy=Math.sign(p.y2-p.y1),len=Math.abs(p.x2-p.x1)+Math.abs(p.y2-p.y1);
  if(p.x1!==p.x2&&p.y1!==p.y2)return '直線で接続してください。';
  for(let j=0;j<=len;j++){const x=p.x1+j*dx,y=p.y1+j*dy;if(experimentCell(x,y)||!downstream(x,y))return '実験ラインと上流の生産設備はそのままにしてください。';}
 }
 if(['SELECT_RECIPE','SET_SHIPPING_GROUPS'].includes(type))return '初期のレシピと出荷区画を使用します。';
 if(type==='SET_WAREHOUSE'&&(i!==12||p.buildingId===wh(f)?.id))return '実験用倉庫は出荷停止のままにします。';
 if(type==='DEPLOY_UNIT'){
  if(i===12&&p.column!==2)return null;
  if(i===16&&p.column===2&&p.row===0&&has(f.hand[p.slot],HEAVY,need[HEAVY]))return null;
  if(i===17&&p.column===2&&p.row===1&&has(f.hand[p.slot],ART,need[ART]))return null;
  return '指定された強化済みユニットを指定位置に配置してください。';
 }
 if(type==='SELF_DESTRUCT'&&i===12&&p.column!==2)return null;
 if(['SELF_DESTRUCT','PLAY_CARD'].includes(type))return 'この演習では指定のユニットを使用します。';
 return null;
}
export function combinationTasks(st,f){if(n(st)!==12)return [];
 const task=(name,children)=>({name,children,done:children.every(c=>c.done)});
 return [...[HEAVY,ART].map(name=>task(name+'の強化ライン',[...need[name].map(m=>({label:names[m]+'強化',done:plan(f,name).some(p=>p.mods.includes(m))})),{label:'同じカードが必要な強化をすべて通る経路',done:valid(f,name)},{label:'必要な強化を持つカードを出荷',done:hand(f,name)>=0}])),{...task('追加課題（任意）',[{label:'3種類の強化を持つカードを出荷',done:f.shipped.some(v=>[HEAVY,ART].includes(itemName(v))&&['attack','hp','reload'].every(m=>itemMods(v).includes(m)))}]),optional:true}];
}
export function combinationGhosts(){return {buildings:PLAN_MODULES.map(m=>({...m,w:1,h:1})),routes:COMBINATION_ROUTES};}
const blockedHand=f=>[HEAVY,ART].some(name=>hand(f,name)<0)&&[f.hand.slice(0,4),f.hand.slice(4)].some(group=>group.every(Boolean));
export function combinationFeedback(f,st,ready){if(n(st)===12&&!ready&&blockedHand(f))return '供給枠が満杯です。経路を修正後、戦闘画面で不要なカードを中央列以外に配置して空きを作れます。必要なら自由建築からやり直せます。';return '';}

export const snapshotCombination=s=>JSON.parse(JSON.stringify(s));export const restoreCombination=s=>({...snapshotCombination(s),failed:false,failure:null});
function segmentExists(f,p,q){
 const dx=Math.sign(q[0]-p[0]),dy=Math.sign(q[1]-p[1]),len=Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1]);
 const a=buildingAt(f,...p),z=buildingAt(f,...q),cells=Array.from({length:len+1},(_,i)=>[p[0]+i*dx,p[1]+i*dy]);
 if(a)while(cells.length&&buildingAt(f,...cells[0])===a)cells.shift();if(z)while(cells.length&&buildingAt(f,...cells.at(-1))===z)cells.pop();
 const belts=cells.map(c=>beltAt(f,...c));return belts.length>0&&belts.every(Boolean)&&belts.slice(0,-1).every((v,i)=>v.next.includes(belts[i+1].id));
}
export function combinationGuidance({step:st,ui:u,factory:f,modalVisible,level,selectedGoal}){
 const i=n(st),g=(focus,instruction=st.text)=>({focus,instruction});
 const close=()=>g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'カード詳細を閉じましょう。');
 const closeModal=()=>g(ui('.modal-heading button'),'施設詳細を閉じましょう。');
 if([2,5,8].includes(i)){const mods=i===8?['attack','hp']:['attack'];if(u.detailVisible)return exact(u.detailItem,mods)?g(ui(i===8?'#cardDetailPanel .card-detail-right .card-detail-side:first-child':'#cardDetailPanel .card-detail-stat[data-stat="attack"]')):close();if(u.inBattle)return g(ui('#battleButton'),'工業画面へ戻りましょう。');if(u.facilityId!==wh(f)?.id)return modalVisible?closeModal():g(cell(...EXP_WAREHOUSE),'倉庫を開きましょう。');return g(ui(`.warehouse-stock-item[data-warehouse-mods="${mods.join(',')}"]`));}
 if(i===4){if(u.detailVisible)return close();if(u.inBattle)return g(ui('#battleButton'),'工業画面へ戻りましょう。');if(u.facilityId===second(f)?.id&&modalVisible)return g(ui('.facility-right .materials'));return modalVisible?closeModal():g(cell(...EXP_SECOND),'2つ目の攻撃強化モジュールを開きましょう。');}
 if([3,6].includes(i)){
  if(u.detailVisible)return close();if(u.inBattle)return g(ui('#battleButton'),'工業画面へ戻りましょう。');
  const kind=i===3?'moduleAttack':'moduleHP',m=second(f);
  if(m||beltAt(f,...EXP_SECOND)){if(u.removalOpen)return g(ui('.modal-actions .danger'),'撤去を確定しましょう。');if(m&&modalVisible&&u.facilityId===m.id)return g(ui('.facility-footer .danger'),'モジュールを撤去しましょう。');if(modalVisible)return closeModal();if(u.tool!=='inspect')return g(ui('#belts'),'建築・敷設モードを解除してください。');return g(cell(...EXP_SECOND),m?'モジュールを開いて撤去しましょう。':'ベルトをダブルタップして撤去しましょう。');}
  if(modalVisible)return closeModal();if(u.tool!=='build'||u.kind!==kind)return g(ui(`#buildingCards [data-kind="${kind}"]`));if(u.pending?.x===EXP_SECOND[0]&&u.pending?.y===EXP_SECOND[1])return g(ui(u.rotation===0?'#floatingActions [aria-label="建築確定"]':'#floatingActions [aria-label="90度回転"]'));return g(cell(...EXP_SECOND));
 }
 if(i===12){
  if(!level)return g(null);if(u.detailVisible)return close();if(modalVisible)return closeModal();
  if(u.inBattle)return blockedHand(f)?g(ui('#combatHand'),'不要なカードを中央列以外に配置して空きを作りましょう。'):g(ui('#battleButton'),'工業画面へ戻りましょう。');
  if(selectedGoal?.startsWith('追加課題'))return g(null,'どちらかのラインに残り1種類のモジュールを直列に追加しましょう。既存の手札は変化しないので、必要なら通常の配置で整理してください。');
  const name=selectedGoal?.startsWith(ART)?ART:HEAVY,art=name===ART;
  if(valid(f,name))return hand(f,name)>=0?g(null,`${name}は達成済みです。次の目標を選びましょう。`):blockedHand(f)?g(ui('#battleButton'),'経路は完成しています。不要な手札を整理しましょう。'):g(cell(11,11,2,2),'強化済みカードが実際に届くまで待ちましょう。');
  if(need[name].every(m=>plan(f,name).some(p=>p.mods.includes(m))))return g(null,'強化が別々の経路にあります。同じカードが必要な強化をすべて通るように接続し直しましょう。');
  const recommended=PLAN_MODULES.slice(art?0:2,art?2:4),routes=COMBINATION_ROUTES.slice(art?0:5,art?5:10);
  // Only give exact reference directions when the proposed cells are still compatible.
  const compatible=recommended.every(m=>{const z=buildingAt(f,m.x,m.y);return !z||z.kind===m.kind&&z.rotation===m.rotation;});
  const alternative=f.buildings.some(z=>catalog[z.kind].module&&!experimentCell(z.x,z.y)&&!PLAN_MODULES.some(m=>m.x===z.x&&m.y===z.y)&&((art&&z.y<15)||(!art&&z.y>=18)));
  if(compatible&&!alternative){
   const missing=recommended.find(m=>!buildingAt(f,m.x,m.y));if(missing){
    if(beltAt(f,missing.x,missing.y))return g(cell(missing.x,missing.y),'推奨位置のベルトを撤去してからモジュールを設置できます。');
    if(u.tool!=='build'||u.kind!==missing.kind)return g(ui(`#buildingCards [data-kind="${missing.kind}"]`),'必要な強化モジュールを選択しましょう。');
    if(u.pending?.x===missing.x&&u.pending?.y===missing.y)return g(ui(u.rotation===missing.rotation?'#floatingActions [aria-label="建築確定"]':'#floatingActions [aria-label="90度回転"]'),'右向きで設置しましょう。');
    return g(cell(missing.x,missing.y),'推奨位置に設置しましょう。');
   }
   const route=routes.find(([p,q])=>!segmentExists(f,p,q));if(route){const [p,q]=route;
    if(u.tool!=='belt')return g(ui('#belts'),'ベルト敷設を選びましょう。');
    if(u.beltStart&&(u.beltStart.x!==p[0]||u.beltStart.y!==p[1]))return g(ui('#belts'),'始点を解除し、選び直しましょう。');
    return u.beltStart?g(cell(...q),'光っている終点に接続しましょう。'):g(cell(...p),'光っている始点を選びましょう。');
   }
  }
  return g(cell(art?13:10,art?10:22),`${name}の搬出口から必要な強化モジュールを経由して出荷口へ接続しましょう。完成図は一例です。`);
 }
 if([16,17].includes(i)){if(u.detailVisible)return close();if(!u.inBattle)return g(ui('#battleButton'),'戦闘画面へ移動しましょう。');return g(ally(i===16?0:1));}
 if(i===15){if(u.detailVisible)return close();if(modalVisible)return closeModal();}
 return g(st.focus);
}
