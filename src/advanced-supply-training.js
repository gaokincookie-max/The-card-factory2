// B-03: independent supply groups and a shared, selectable unit warehouse.
import {itemName,buildingAt} from './engine.js';
import {PLAN_ROUTES,isFixedUpstream} from './advanced-supply-plan.js';
export {supplyGuidance} from './advanced-supply-guidance.js';
import {supplyLayout,warehouse,stock,slots,groupKey,receivedUnit,safeBuildMode} from './advanced-supply-layout.js';
export {prepareSupply,INITIAL_BUILDINGS,PLAN_WAREHOUSE,PLAN_ROUTES,PLAN_GROUPS} from './advanced-supply-plan.js';
export {supplyLayout} from './advanced-supply-layout.js';
import {deploy} from './battle.js';
import {S,cell,ui} from './tutorial-steps.js';
const LIGHT='軽装歩兵',HEAVY='重装歩兵',AID='応急処置',MAT='資材調達';
const FIRST=[0,2,4],SECOND=[1,3];
const a=(n,text,focus=null,kind='next',check=null)=>S(`B-03-${String(n).padStart(2,'0')}`,1,text,focus,kind,check&&`advanced:supply:${check}`);
export const SUPPLY_STEPS=[
 a(1,'今回は供給管理の総合演習です。倉庫から軽装歩兵・重装歩兵を切り替え、別々の区画から補助カードを継続供給して2回戦います。'),
 a(2,'4種類のカードの生産ラインは完成済みです。完成カードの搬送先はまだ接続されていません。'),
 a(3,'ユニット4枠、応急処置2枠、資材調達2枠に分けましょう。区画の位置は自由です。',cell(11,11,2,2)),
 a(4,'軽装歩兵と重装歩兵は同じ倉庫に集め、必要に応じて出荷対象を切り替えられるようにしましょう。'),
 a(5,'作業順や配置は自由です。操作ガイドと完成図は必要に応じて使えます。'),
 a(6,'供給システムを構築しましょう。倉庫は搬送経路をつなぐ前に出荷停止にしてください。手札が詰まったら戦闘画面でカードを使って整理できます。',null,'observe','supplyBuild'),
 a(7,'倉庫を軽装歩兵のカード名指定に変更しましょう。',null,'observe','lightMode'),
 a(8,'軽装歩兵4枚・応急処置2枚・資材調達2枚が専用区画に届くまで待ちましょう。設定変更前に手札やベルトに出た不要なカードは、戦闘画面で使って順次整理してください。',null,'observe','full'),
 a(9,'供給システムが完成しました。演習用に戦場だけを初期化します。工場と手札はそのままです。'),
 a(10,'戦闘画面へ移動してください。',ui('#battleButton'),'act','battle'),
 a(11,'1・3・5列目の前衛に軽装歩兵を1体ずつ配置しましょう。倉庫は軽装歩兵指定のままにします。',null,'observe','lightDeploy'),
 S('B-03-11a',1,'次に応急処置と資材調達を2枚ずつ確保しましょう。後の戦闘で使用するので、今は手札に残してください。',null,'observe','advanced:supply:lightSupports'),
 a(12,'準備完了です。戦闘を開始しましょう。'),
 a(13,'野戦指揮官3体を撃破するまで観察しましょう。',null,'observe','firstWin'),
 a(14,'2・4列目に敵の軽装歩兵が現れました。今度は重装歩兵を供給しましょう。'),
 a(15,'倉庫を重装歩兵のカード名指定へ変更してください。生産ラインはそのまま使えます。',null,'observe','heavyMode'),
 a(16,'出荷指定を変えても、手札やベルトの軽装歩兵は残ります。空き後衛に配置してユニット枠を空け、重装歩兵を1枚受け取りましょう。後衛が満員なら不要な後衛を自壊し、10秒待ちます。2・4列目の前衛は空けておきます。',null,'observe','heavySupply'),
 a(17,'重装歩兵を2・4列目の前衛に配置しましょう。倉庫は重装歩兵指定のままにします。',null,'observe','heavyDeploy'),
 a(18,'ユニットを切り替えても補助カードは独立して供給されます。応急処置と資材調達を手札に確保しましょう。',null,'observe','supports'),
 a(19,'戦闘を再開します。味方が負傷したら一度停止します。'),
 a(20,'重装歩兵が負傷するまで観察し、応急処置で実際に回復させましょう。',null,'observe','heal'),
 a(21,'資材調達を1枚使いましょう。応急処置と資材調達がそれぞれ専用2枠のどこかに再補充されれば達成です。',null,'observe','refill'),
 a(22,'戦闘を再開し、残った敵を撃破しましょう。必要なら応急処置を使ってください。',null,'observe','win'),
 a(23,'供給管理の総合演習クリア！出荷先・出荷内容・出荷タイミングを使い分けましょう。')
];
export const createSupplySession=()=>({warehouseId:null,assignment:null,healed:false,materialUsed:false,aidSlot:null,materialSlot:null,aidRemaining:null,materialRemaining:null,aidRefill:false,materialRefill:false,lastHP:{},pausedForHeal:false,failed:false,stage:0,cleanup:{},received:{}});
const match=(w,name)=>w?.warehouseMode==='name'&&w.warehouseFilter===name;
const alive=(b,team,c,r=0)=>b.units[team][c][r]?.hp>0;
const front=(b,cols,name)=>cols.every(c=>alive(b,0,c)&&b.units[0][c][0].name===name);
const dead=(b,cols)=>cols.every(c=>!alive(b,1,c));
export function observeSupplyStock(f,s){
 const history=s.received??(s.received={});
 for(const w of f.buildings.filter(warehouse)){const seen=history[w.id]??(history[w.id]={});for(const name of [LIGHT,HEAVY])if(stock(w,name))seen[name]=true;}
}
function current(f,s){observeSupplyStock(f,s);const q=supplyLayout(f);if(q.valid){s.warehouseId=q.w.id;s.assignment={unit:slots(q.g),aid:slots(q.ag),material:slots(q.mg)};}return q;}
export function supplyPulse(f,b,u,s){
 observeSupplyStock(f,s);
 // During a scripted pause, normal 10-second debris clearance uses elapsed factory time.
 for(const [id,at] of Object.entries(s.cleanup)){if(f.tick<at)continue;for(let c=0;c<5;c++)for(let r=0;r<2;r++)if(b.units[0][c][r]?.id===Number(id)&&b.units[0][c][r].hp<=0)b.units[0][c][r]=null;delete s.cleanup[id];}
 for(const c of SECOND){const v=b.units[0][c][0];if(v)s.lastHP[c]=v.hp;}
 if(s.assignment){if(s.aidRemaining!==null&&s.aidRemaining!==undefined&&s.assignment.aid.filter(i=>itemName(f.hand[i])===AID).length>s.aidRemaining)s.aidRefill=true;if(s.materialRemaining!==null&&s.materialRemaining!==undefined&&s.assignment.material.filter(i=>itemName(f.hand[i])===MAT).length>s.materialRemaining)s.materialRefill=true;}
 if(s.stage===2&&!s.pausedForHeal&&SECOND.some(c=>{const v=b.units[0][c][0];return v&&v.maxHP-v.hp>=50;}))s.pausedForHeal=true;
}
export function supplyReady(f,check,u,b,s){const k=check.split(':')[2];const q=current(f,s);
 const tasks=supplyTasks({check},f,s,b,u,q);if(tasks.length)return tasks.every(t=>t.done);
 switch(k){
 case 'battle':return u.inBattle;
 case 'firstWin':return dead(b,FIRST);
 case 'heal':return s.healed;
 case 'win':return !s.failed&&dead(b,SECOND)&&front(b,SECOND,HEAVY);
 default:return false;
}}
export function supplyEnter(st,b,s){switch(st.id){
 case 'B-03-10':{s.cleanup={};b.units=Array.from({length:2},()=>Array.from({length:5},()=>[null,null]));for(const c of FIRST)if(!deploy(b,1,{name:'野戦指揮官',mods:[]},c,0))throw Error('B-03: 敵データがありません');break;}
 case 'B-03-13':b.time=b.ready;return false;
 case 'B-03-14':for(const c of SECOND)if(!b.units[1][c][0]&&!deploy(b,1,{name:LIGHT,mods:[]},c,0))throw Error('B-03: 敵データがありません');break;
 case 'B-03-19':s.stage=2;s.healed=false;s.materialUsed=false;s.aidSlot=null;s.materialSlot=null;s.aidRemaining=null;s.materialRemaining=null;s.aidRefill=false;s.materialRefill=false;s.pausedForHeal=false;break;
 case 'B-03-20':return s.pausedForHeal;
 case 'B-03-22':return false;
 }return true;}
export function supplyAfter(type,name,result,f,b,s,p){if(!result.ok)return;if(type==='SELF_DESTRUCT'){const v=b.units[0][p.column][p.row];if(v&&v.hp===0)s.cleanup[v.id]=f.tick+10;return;}if(type!=='PLAY_CARD'||s.stage!==2||!s.assignment)return;
 if(name===AID&&p.target?.team===0&&p.target.row===0&&SECOND.includes(p.target.column)&&s.assignment.aid.includes(p.slot)&&b.units[0][p.target.column][0]?.hp>(s.lastHP[p.target.column]??Infinity)){s.healed=true;if(!s.aidRefill){s.aidSlot??=p.slot;s.aidRemaining=s.assignment.aid.filter(i=>itemName(f.hand[i])===AID).length;}}
 if(name===MAT&&s.assignment.material.includes(p.slot)){s.materialUsed=true;if(!s.materialRefill){s.materialSlot??=p.slot;s.materialRemaining=s.assignment.material.filter(i=>itemName(f.hand[i])===MAT).length;}}}
export function supplyCommand(st,type,p,f,b){const n=parseInt(st.id.split("-").at(-1),10);
 if(type==='REMOVE_AT'&&(isFixedUpstream(p.x,p.y)||buildingAt(f,p.x,p.y)&&!warehouse(buildingAt(f,p.x,p.y))))return '完成済みの生産ラインはそのまま使用します。完成カード側のベルトを調整しましょう。';
 if(type==='SELECT_RECIPE')return '生産レシピは設定済みです。搬送経路を設計しましょう。';
 if(type==='BUILD_FACILITY'&&!p.kind.startsWith('warehouse'))return '今回は倉庫と搬送経路を構築します。';
 if(n>=9&&['BUILD_FACILITY','REMOVE_AT','PLACE_BELT','SET_SHIPPING_GROUPS'].includes(type))return '完成した供給ラインを維持して、倉庫の出荷条件を切り替えましょう。';
 if(type==='DEPLOY_UNIT'&&n>=10&&p.row===0){const target=FIRST.includes(p.column)?LIGHT:HEAVY;if(itemName(f.hand[p.slot])!==target||SECOND.includes(p.column)&&n<17)return '演習で使う前衛を空けておきましょう。';}
 if(type==='SELF_DESTRUCT'&&n>=10&&p.row===0)return '演習で使用する前衛は自壊できません。';
 return null;
}
const task=(name,children)=>({name,done:children.every(c=>c.done),children});
const ch=(label,done)=>({label,done:!!done});
// One source of truth for every required checklist condition. History belongs to a warehouse ID;
// the current graph must still connect the relevant producers to that warehouse.
export function supplyTasks(st,f,s,b,u={},q=supplyLayout(f)){
 const k=st.check?.split(':')[2];
 const config=(name,screen=false)=>task('供給設定・画面',[ch('供給システムの接続',q.valid),...(name?[ch('倉庫：'+name+'指定',match(q.w,name))]:[]),...(screen?[ch('戦闘画面を開く',u.inBattle)]:[])]);
 const cardTask=(group,name,count)=>task(name,[ch('区画の接続',!!group),ch(`手札 ${group?slots(group).filter(i=>itemName(f.hand[i])===name).length:0}/${count}`,!!group&&slots(group).length===count&&slots(group).every(i=>itemName(f.hand[i])===name))]);
 const supports=()=>[cardTask(q.ag,AID,2),cardTask(q.mg,MAT,2)];
 if(k==='supplyBuild')return [
  task('出荷区画の分割',[ch('4枠・2枠・2枠',q.partition)]),
  task('ユニットの集積',[ch('同じ倉庫へ接続',q.w),ch('出荷停止（または軽装歩兵指定）',safeBuildMode(q.w)),ch('軽装歩兵の搬入実績',receivedUnit(s,q.w,LIGHT)),ch('重装歩兵の搬入実績',receivedUnit(s,q.w,HEAVY))]),
  task('ユニットの出荷',[ch('4枠へ接続',q.unit),ch('原料の誤搬入なし',!q.rawBypass)]),
  task('応急処置の出荷',[ch('専用2枠へ接続',q.ag)]),
  task('資材調達の出荷',[ch('別の専用2枠へ接続',q.mg&&(!q.ag||groupKey(q.ag)!==groupKey(q.mg)))])];
 if(k==='lightMode'||k==='heavyMode')return [config(k==='lightMode'?LIGHT:HEAVY)];
 if(k==='heavySupply')return [config(HEAVY),task('重装歩兵の受け取り',[ch('ユニット区画に1枚以上到着',q.valid&&slots(q.g).some(i=>itemName(f.hand[i])===HEAVY))])];
 if(k==='full')return [config(LIGHT),cardTask(q.g,LIGHT,4),...supports()];
 if(k==='supports')return [config(HEAVY,true),...supports()];
 if(k==='lightSupports')return [config(LIGHT,true),task('前衛を維持',FIRST.map(c=>ch(`${c+1}列目`,alive(b,0,c)&&b.units[0][c][0].name===LIGHT))),...supports()];
 if(k==='lightDeploy'||k==='heavyDeploy'){
  const name=k==='lightDeploy'?LIGHT:HEAVY,cols=k==='lightDeploy'?FIRST:SECOND;
  return [task('前衛を配置',cols.map(c=>ch(`${c+1}列目`,alive(b,0,c)&&b.units[0][c][0].name===name))),config(name,true)];
 }
 if(k==='refill')return [task('応急処置',[ch('HP回復',s.healed),ch('再補充',s.aidRefill)]),task('資材調達',[ch('使用',s.materialUsed),ch('再補充',s.materialRefill)])];
 return [];
}
export const supplyGhosts=()=>({buildings:[{x:10,y:9,w:1,h:1,label:'倉庫'}],routes:PLAN_ROUTES});
// Pause only the scripted battles; factories continue running during all explanations.
export function supplyControl(st,f,b,s){
 if(s.failed)return {hold:true,failed:true};
 if(st.id==='B-03-13'&&(!front(b,FIRST,LIGHT)||b.victor))return {hold:true,failed:true};
 if(['B-03-20','B-03-21','B-03-22'].includes(st.id)&&(!front(b,SECOND,HEAVY)||b.victor))return {hold:true,failed:true};
 if(st.id==='B-03-20'&&s.pausedForHeal)return {hold:true};
 return null;
}
export const snapshotSupply=s=>JSON.parse(JSON.stringify(s));
export const restoreSupply=s=>({...JSON.parse(JSON.stringify(s)),failed:false});
export function supplyFeedback(f,st,ready,b,s,u){
 if(ready)return '';
 const k=st.check?.split(':')[2];
 if(k==='supplyBuild'&&supplyLayout(f).rawBypass)return '原料の搬送路がカード用の区画・倉庫に接続されています。完成カードの搬送路と分離しましょう。';
 if(k==='full'&&f.hand.every(Boolean))return '設定変更前に搬出されたカードはベルトにも残ります。不要なカードを繰り返し使い、空きを作りましょう。';
 if(['heavySupply','heavyDeploy'].includes(k)&&f.hand.every(Boolean))return '手札が満杯です。不要なカードを使用し、不要な後衛は自壊して空きを作れます。';
 if(s&&b){const pending=supplyTasks(st,f,s,b,u).find(t=>!t.done);if(pending){const child=pending.children.find(c=>!c.done);return `未達成：${pending.name}${child?'／'+child.label:''}`;}}
 return '';
}
