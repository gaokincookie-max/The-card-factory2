// C-01: one controlled comparison battle, then single-module experiments in a warehouse.
import {place,beltLine,selectRecipe,setWarehouseMode,step,remove,buildingAt,beltAt,itemName,itemMods,warehouseStock} from './engine.js';
import {deploy} from './battle.js';
import {S,cell,ui} from './tutorial-steps.js';
import {FACTORY_ECONOMY} from './factory-economy-config.js';
import {warehouseMatches} from './warehouse-policy.js';
const LIGHT='軽装歩兵';
const M=[9,11],W=[10,9],END=[10,11];
const mods={attack:'moduleAttack',hp:'moduleHP',reload:'moduleReload'};
const a=(n,text,focus=null,kind='next',check=null)=>S(`C-01-${String(n).padStart(2,'0')}`,1,text,focus,kind,check&&`advanced:module:${check}`);
const ally={type:'battle',team:0,col:2,row:0};
const wh=f=>buildingAt(f,...W),module=f=>buildingAt(f,...M);
const exact=(v,m)=>itemName(v)===LIGHT&&itemMods(v).length===1&&itemMods(v)[0]===m;
const stock=(f,m)=>!!wh(f)&&warehouseStock(wh(f)).some(v=>exact(v.item,m));
const hand=(f,m)=>f.hand.findIndex(v=>exact(v,m));
const nstep=st=>Number(st.id.slice(-2));
const unit=b=>b.units[0][2][0],enemy=b=>b.units[1][2][0];
const dead=v=>!v||v.hp<=0;
const placed=(f,m)=>module(f)?.kind===mods[m]&&module(f)?.rotation===0;
const routed=f=>beltAt(f,...END)?.next.includes(beltAt(f,10,10)?.id)&&beltAt(f,10,10)?.outDirection===3;
const detail=(u,m)=>u.detailVisible&&exact(u.detailItem,m);
export const MODULE_STEPS=[
 a(1,'今回は、ユニットカードを強化する「強化モジュール」を学びましょう。'),
 a(2,'同じ性能の軽装歩兵同士で戦闘します。結果を観察しましょう。',ally,'observe','tie'),
 a(3,'双方が撃破され、相打ちになりました。工場でカードを強化してみましょう。'),
 a(4,'工業画面へ戻りましょう。',ui('#battleButton'),'act','factory'),
 a(5,'強化モジュールは完成したユニットカードに効果を付与する施設です。強化タブを開きましょう。',ui('.tab[data-category="boost"]'),'act','tab'),
 a(6,'光っているベルトをダブルタップ、または撤去ボタンで撤去しましょう。載っていたカードは失われます。',cell(...M),'act','remove'),
 a(7,'攻撃強化モジュールを選択しましょう。',ui('#buildingCards [data-kind="moduleAttack"]'),'act','select'),
 a(8,'空いたマスに右向きで設置しましょう。',cell(...M),'act','build'),
 a(9,'モジュールをタップして詳細を確認しましょう。通過したユニットだけを強化し、原料・補助カードや既存の手札には影響しません。',cell(...M),'observe','moduleDetail'),
 a(10,'攻撃強化済みの軽装歩兵を手札に受け取りましょう。満杯なら戦闘画面で未強化カードを中央以外に配置し、必要なら自壊して整理できます。',null,'observe','attackHand'),
 a(11,'戦闘画面へ移動しましょう。',ui('#battleButton'),'act','battle'),
 a(12,'攻撃強化済み軽装歩兵の詳細を開きましょう。攻撃力が8から9に増加しています（20%増加、小数点以下切り捨て）。',null,'observe','attackDetail'),
 a(13,'比較のため整理用に配置した味方は演習用に撤収します。詳細を閉じ、中央前衛に攻撃強化済み軽装歩兵を配置しましょう。',null,'act','deploy'),
 a(14,'同じ敵との再戦です。強化によって味方が生き残るところを観察しましょう。',ally,'observe','win'),
 a(15,'勝利しました！ 残りの強化は倉庫で確認します。工業画面へ戻り、出荷口直前のベルトから上の倉庫までベルトを伸ばしましょう。',null,'act','route'),
 a(16,'倉庫は出荷停止中です。比較用の未強化カードが入っています。攻撃強化済みカードも保管されるところを確認しましょう。',cell(...W),'observe','attackStock'),
 a(17,'攻撃強化モジュールを撤去し、同じ場所へ右向きの耐久強化モジュールを設置しましょう。',cell(...M),'act','hpBuild'),
 a(18,'倉庫の耐久強化済み軽装歩兵をタップしましょう。最大HPは70から84へ増加します。攻撃力やリロード時間は変わりません。',null,'observe','hpDetail'),
 a(19,'今度は耐久強化モジュールを撤去し、右向きの装填強化モジュールに交換しましょう。',cell(...M),'act','reloadBuild'),
 a(20,'倉庫の装填強化済み軽装歩兵をタップしましょう。リロード速度が20%増加し、時間は0.80秒から約0.67秒になります。一発の威力は変わりません。',null,'observe','reloadDetail'),
 a(21,'カード詳細を閉じ、倉庫で「カード名で指定」→「カードを選択」→攻撃強化済みの軽装歩兵をタップしましょう。',null,'act','name'),
 a(22,'どの軽装歩兵を選んでも、他の強化済み軽装歩兵も出荷対象です。カード名指定では強化の有無・種類を区別しません。未強化の軽装歩兵も出荷対象です。',ui('.warehouse-stock-list'),'observe','nameTargets'),
 a(23,'強化状態を分けて供給したい場合は、搬送経路や保管する倉庫を分けましょう。'),
 a(24,'同じ種類のモジュールを何度通過しても強化は1回分だけです。攻撃強化を2つ並べても攻撃力は40%増えません。'),
 a(25,'異なる種類のモジュールなら併用できます。次の演習で複数の強化を持つカードを作ってみましょう。'),
 a(26,'強化モジュールの基礎クリア！ 攻撃は威力、耐久は最大HP、装填は攻撃頻度を強化します。')
];
export function prepareModule(f,b){
 f.zones=[{kind:'iron',x:1,y:10},{kind:'chem',x:2,y:17},{kind:'copper',x:18,y:3},{kind:'oil',x:18,y:18}];f.money=1000;
 const ok=e=>{if(e)throw Error('C-01: '+e)};
 ok(place(f,'iron',1,10,0));ok(place(f,'infantry',5,10,0));ok(selectRecipe(f,f.buildings.at(-1).id,'card_2_infantry'));
 ok(place(f,'warehouseSmall',...W,0));ok(setWarehouseMode(f,wh(f).id,'paused'));
 ok(beltLine(f,2,11,5,11));ok(beltLine(f,7,11,...END));
 // Pre-stock one unmodified card through normal production for the later name-filter demonstration.
 ok(beltLine(f,...END,...W));
 for(let i=0;i<1200&&!warehouseStock(wh(f)).some(v=>itemName(v.item)===LIGHT);i++)step(f,.05);
 if(!warehouseStock(wh(f)).some(v=>itemName(v.item)===LIGHT))throw Error('C-01: 未強化カードの搬入に失敗');
 remove(f,10,10);f.money=200;
 if(!deploy(b,0,{name:LIGHT,mods:[]},2,0)||!deploy(b,1,{name:LIGHT,mods:[]},2,0))throw Error('C-01: 軽装歩兵のデータがありません');
}
export const createModuleSession=()=>({cleanup:{},processedAttack:false,tie:false,won:false,secondPrepared:false,failed:false});
export function modulePulse(f,b,u,s){
 if(exact(module(f)?.moduleResult,'attack')||exact(module(f)?.output,'attack')||hand(f,'attack')>=0)s.processedAttack=true;
 // Clear normal ten-second debris during a scripted combat pause, without advancing attacks.
 for(const team of [0,1])for(let c=0;c<5;c++)for(let r=0;r<2;r++){
  const v=b.units[team][c][r];if(!v||v.hp>0)continue;
  if(s.cleanup[v.id]===undefined)s.cleanup[v.id]=f.tick+Math.max(0,(v.deadUntil??b.time)-b.time);
  if(f.tick>=s.cleanup[v.id]){b.units[team][c][r]=null;delete s.cleanup[v.id];}
 }
}
export function moduleEnter(st,b,s){const n=nstep(st);if(n===2){b.time=b.ready;return false;}
 if(n===13&&!s.secondPrepared){for(let c=0;c<5;c++)for(let r=0;r<2;r++)if(c!==2||r!==0)b.units[0][c][r]=null;s.secondPrepared=true;}
 if(n===14){b.time=Math.max(b.time,b.ready);return false;}
 return true;
}
export function moduleReady(f,check,u,b,s){switch(check.split(':')[2]){
 case 'tie':return s.tie;
 case 'factory':return !u.inBattle;
 case 'tab':return u.category==='boost';
 case 'remove':return !beltAt(f,...M);
 case 'select':return u.tool==='build'&&u.kind===mods.attack;
 case 'build':return placed(f,'attack');
 case 'moduleDetail':return !!module(f)&&u.facilityId===module(f).id&&!u.detailVisible&&s.processedAttack;
 case 'attackHand':return hand(f,'attack')>=0;
 case 'battle':return u.inBattle;
 case 'attackDetail':return detail(u,'attack');
 case 'deploy':return u.inBattle&&unit(b)?.hp>0&&exact(unit(b),'attack')&&enemy(b)?.hp>0;
 case 'win':return s.won;
 case 'route':return !u.inBattle&&routed(f);
 case 'attackStock':return stock(f,'attack')&&u.facilityId===wh(f)?.id&&!u.detailVisible;
 case 'hpBuild':return placed(f,'hp');
 case 'hpDetail':return stock(f,'hp')&&detail(u,'hp');
 case 'reloadBuild':return placed(f,'reload');
 case 'reloadDetail':return stock(f,'reload')&&detail(u,'reload');
 case 'name':return wh(f)?.warehouseMode==='name'&&wh(f)?.warehouseFilter===LIGHT;
 case 'nameTargets':{const w=wh(f);return !!w&&u.facilityId===w.id&&!u.detailVisible&&w.warehouseMode==='name'&&w.warehouseFilter===LIGHT&&warehouseStock(w).some(v=>itemName(v.item)===LIGHT&&!itemMods(v.item).length)&&['attack','hp','reload'].every(m=>stock(f,m))&&warehouseStock(w).every(v=>warehouseMatches(v.item,w.warehouseMode,w.warehouseFilter));}
 default:return false;
}}
// Pulse/control receives the live session. Spawn the second opponent only after normal debris clearance.
export function moduleControl(st,f,b,s){const n=nstep(st);
 if(n===2&&dead(unit(b))&&dead(enemy(b))){s.tie=true;return {hold:true};}
 if(n===13&&s.secondPrepared&&!enemy(b)&&!unit(b))deploy(b,1,{name:LIGHT,mods:[]},2,0);
 if(n===14){if(dead(enemy(b))&&!dead(unit(b))){s.won=true;return {hold:true};}if(dead(unit(b)))return {hold:true,failed:true,message:'再戦に失敗しました。再戦前からやり直せます。'};}
 if([16,18,20].includes(n)){const required=n===16?'attack':n===18?'hp':'reload';const w=wh(f);if(w&&!stock(f,required)&&warehouseStock(w).reduce((a,v)=>a+v.count,0)>=FACTORY_ECONOMY.warehouseCapacity[w.kind])return {hold:true,failed:true,message:'倉庫が満杯になりました。倉庫への切り替え前からやり直せます。',retryLabel:'倉庫の演習をやり直す'};}
 return null;
}
export function moduleCommand(st,type,p,f,b){const n=nstep(st),atM=p.x===M[0]&&p.y===M[1];
 if(type==='REMOVE_AT'&&!(atM&&(n===6&&!!beltAt(f,...M)||n===17&&placed(f,'attack')||n===19&&placed(f,'hp'))))return '演習で使用する生産ラインは残してください。指定された位置だけを撤去します。';
 if(type==='BUILD_FACILITY'){const want=({8:'attack',17:'hp',19:'reload'})[n];if(!want||!atM||p.kind!==mods[want]||(p.rotation??0)!==0)return '指定位置に右向きの強化モジュールを設置してください。';}
 if(type==='PLACE_BELT'&&!(n===15&&p.x1===10&&p.y1===11&&p.x2===10&&p.y2===9))return '今回は指定のベルトだけを接続しましょう。';
 if(['SELECT_RECIPE','SET_SHIPPING_GROUPS'].includes(type))return '初期のレシピと出荷区画を使用します。';
 if(type==='SET_WAREHOUSE'&&!(n===21&&p.buildingId===wh(f)?.id&&p.mode==='name'&&p.filter===LIGHT))return '倉庫は説明に沿って設定しましょう。';
 if(type==='DEPLOY_UNIT'){
  const central=p.column===2&&p.row===0;
  if(n===13&&central&&exact(f.hand[p.slot],'attack')&&enemy(b)?.hp>0&&!unit(b))return null;
  if(n===10&&!central&&!exact(f.hand[p.slot],'attack'))return null;
  return '比較戦闘では指定されたユニットだけを配置してください。手札整理は手順10で行えます。';
 }
 if(type==='SELF_DESTRUCT'&&!(n===10&&(p.column!==2||p.row!==0)))return '比較戦闘のユニットは自壊できません。';
 if(type==='PLAY_CARD')return '今回は軽装歩兵の比較を行います。';
 return null;
}
export const snapshotModule=s=>JSON.parse(JSON.stringify(s));
export const restoreModule=s=>({...snapshotModule(s),failed:false});
export function moduleFeedback(f,st,ready){if(!ready&&nstep(st)===10&&f.hand.every(Boolean)&&hand(f,'attack')<0)return '手札が満杯です。戦闘画面で未強化の軽装歩兵を中央前衛以外へ配置して空きを作りましょう。';return '';}
export function moduleGuidance({step:st,ui:u,factory:f,battle:b,modalVisible}){
 const n=nstep(st),g=(focus,instruction=st.text)=>({focus,instruction});
 const handFocus=()=>ui(`#combatHand [data-hand-slot="${hand(f,'attack')}"]`);
 const closeDetail=()=>g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'カード詳細を閉じましょう。');
 const closeModal=()=>g(ui('.modal-heading button'),'施設の詳細画面を閉じましょう。');
 const build=(m)=>{
  if(u.detailVisible)return closeDetail();if(u.inBattle)return g(ui('#battleButton'),'工業画面へ戻りましょう。');
  if(module(f)&&!placed(f,m)){
   if(modalVisible&&u.removalOpen)return g(ui('.modal-actions .danger'),'撤去を確定しましょう。');
   if(modalVisible&&u.facilityId===module(f).id)return g(ui('.facility-footer .danger'),'現在のモジュールを撤去しましょう。');
   if(modalVisible)return closeModal();
   if(u.tool==='belt')return g(ui('#belts'),'ベルト敷設モードを終了しましょう。');
   if(u.tool==='build')return g(ui('#belts'),'ベルト敷設ボタンを2回押して通常モードへ戻りましょう。');
   return g(cell(...M),'現在のモジュールをタップし、撤去しましょう。');
  }
  if(placed(f,m))return g(cell(...M));
  if(modalVisible)return closeModal();
  if(u.tool!=='build'||u.kind!==mods[m])return g(ui(`#buildingCards [data-kind="${mods[m]}"]`),`${{attack:'攻撃',hp:'耐久',reload:'装填'}[m]}強化モジュールを選択しましょう。`);
  if(u.pending?.x===M[0]&&u.pending?.y===M[1])return g(ui(u.rotation===0?'#floatingActions [aria-label="建築確定"]':'#floatingActions [aria-label="90度回転"]'),'右向きを確認して建築しましょう。');
  return g(cell(...M),'指定マスへ右向きに設置しましょう。');
 };
 const warehouseDetail=m=>{
  if(u.detailVisible)return detail(u,m)?g(ui(`#cardDetailPanel .card-detail-stat[data-stat="${m}"]`)):closeDetail();
  if(u.inBattle)return g(ui('#battleButton'),'工業画面へ戻りましょう。');
  if(modalVisible&&u.facilityId!==wh(f)?.id)return closeModal();
  if(u.facilityId!==wh(f)?.id)return g(cell(...W),'倉庫をタップして在庫を開きましょう。');
  return g(stock(f,m)?ui(`.warehouse-stock-item[data-warehouse-mods="${m}"]`):ui('.warehouse-stock-list'),stock(f,m)?st.text:'対象の強化カードが倉庫に届くまで待ちましょう。');
 };
 if(n===14&&b.units[0][2][0]?.hp>0&&dead(enemy(b)))return g(ally,`勝利しました！ 攻撃強化済みの軽装歩兵がHP${b.units[0][2][0].hp}を残して生き残りました。`);
 if(n===6&&modalVisible)return u.removalOpen?g(ui('.modal-actions .danger'),'撤去を確定しましょう。'):closeModal();
 if(n===8)return build('attack');
 if(n===9){if(u.detailVisible)return closeDetail();if(u.facilityId===module(f)?.id)return g(ui('.facility-right .materials'));if(modalVisible)return closeModal();if(u.tool==='belt')return g(ui('#belts'),'敷設モードを終了しましょう。');return g(cell(...M));}
 if(n===10){if(u.detailVisible)return closeDetail();if(modalVisible)return closeModal();if(hand(f,'attack')>=0)return g(u.inBattle?handFocus():cell(11,11,2,2),'攻撃強化済みカードが手札に届きました。');if(f.hand.every(Boolean))return g(u.inBattle?ui('#combatHand'):ui('#battleButton'),'手札が満杯です。戦闘画面で未強化カードを中央前衛以外に配置しましょう。');return g(u.inBattle?ui('#combatHand'):cell(11,11,2,2));}
 if(n===12){if(!u.inBattle)return g(ui('#battleButton'));return u.detailVisible?(detail(u,'attack')?g(ui('#cardDetailPanel .card-detail-stat[data-stat="attack"]')):closeDetail()):g(handFocus());}
 if(n===13){if(u.detailVisible)return closeDetail();if(!u.inBattle)return g(ui('#battleButton'));if(!enemy(b))return g(ally,'残骸が撤去されるまで待ちましょう。');return g(ally,'攻撃強化済みの軽装歩兵を中央前衛にドラッグしてください。');}
 if(n===15){if(u.detailVisible)return closeDetail();if(modalVisible)return closeModal();if(u.inBattle)return g(ui('#battleButton'),'勝利しました！ 残りの強化は倉庫で確認します。工業画面へ戻りましょう。');if(u.tool!=='belt')return g(ui('#belts'),'ベルト敷設モードを選択してください。');return g(u.beltStart?.x===10&&u.beltStart?.y===11?cell(...W):cell(...END),'出荷口直前のベルト(10,11)から倉庫(10,9)へ接続しましょう。');}
 if(n===16){if(u.detailVisible)return closeDetail();if(modalVisible&&u.facilityId!==wh(f)?.id)return closeModal();if(u.tool==='belt')return g(ui('#belts'),'ベルト敷設モードを終了しましょう。');if(u.facilityId===wh(f)?.id)return g(ui('.warehouse-stock-list'));return g(cell(...W),'倉庫を開き、攻撃強化済みカードが届くまで待ちましょう。');}
 if(n===17)return build('hp');if(n===18)return warehouseDetail('hp');if(n===19)return build('reload');if(n===20)return warehouseDetail('reload');
 if(n===21){if(u.detailVisible)return closeDetail();if(u.facilityId!==wh(f)?.id)return g(cell(...W),'倉庫を開きましょう。');if(!u.warehouseNameDraft)return g(ui(u.warehouseOptionsOpen?'.warehouse-mode-select [data-value="name"]':'.warehouse-mode-select'),'カード名で指定を選択してください。');if(!u.warehouseSelecting)return g(ui('.warehouse-name-pick'),'カードを選択を押してください。');return g(ui('.warehouse-stock-item[data-warehouse-mods="attack"]'),'攻撃強化済みの軽装歩兵を選択しましょう。');}
 if(n===22){if(u.detailVisible)return closeDetail();if(modalVisible&&u.facilityId!==wh(f)?.id)return closeModal();if(u.facilityId!==wh(f)?.id)return g(cell(...W),'倉庫を開くと全ての軽装歩兵が出荷対象であることを確認できます。');}
 return g(st.focus);
}
