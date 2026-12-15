// B-01: use normal production, partition and support commands throughout.
import {place,beltLine,selectRecipe,step,itemName} from './engine.js';
import {deploy} from './battle.js';
import {S,cell,ui} from './tutorial-steps.js';
const a=(n,text,focus=null,kind='next',check=null)=>S(`B-01-${String(n).padStart(2,'0')}`,1,text,focus,kind,check&&`advanced:logistics:${check}`);
const ally={type:'battle',team:0,col:2,row:0}, enemy={type:'battle',team:1,col:2,row:0};
export const LOGISTICS_STEPS=[
 a(1,'戦闘に必要なカードを安定して供給する方法を学びましょう。まずは戦闘の様子を見てみます。'),
 a(2,'敵の突撃班が重装歩兵を攻撃します。HPの変化を観察しましょう。',ally,'observe','damage'),
 a(3,'重装歩兵のHPが減りました。こんな時は味方を回復する「応急処置」が役立ちます。',ally),
 a(4,'しかし手札は軽装歩兵だけで満杯です。応急処置が届いていない理由を調べましょう。',ui('#combatHand')),
 a(5,'工業画面へ戻りましょう。戦闘は一時停止します。',ui('#battleButton'),'act','factory'),
 a(6,'補助工場では応急処置を製造していますが、完成カードが出荷口の手前で止まっています。',cell(7,4,3,2)),
 a(7,'出荷口の警告は手札満杯を示しています。',cell(11,11,2,2)),
 a(8,'供給枠を分ければ、軽装歩兵で手札が埋まっても応急処置を受け取れるようになります。',cell(11,11,2,2)),
 a(9,'中央の出荷口をタップして設定を開きましょう。',cell(11,11,2,2),'act','editor'),
 a(10,'出荷口は4マス。それぞれ手札2枠に対応します。つながった区画では手札枠を共有します。',ui('.shipping-editor')),
 a(11,'左右の縦方向の境界をタップし、上下に分けてください。1か所だけではまだつながっています。',ui('.shipping-editor'),'act','draft'),
 a(12,'上下に分かれました。「この区画で決定」を押しましょう。',ui('.shipping-modal .modal-actions .primary'),'act','split'),
 a(13,'上側は手札1〜4、下側は5〜8です。カードの種類ではなく搬入先で決まります。既存の手札は移動しません。'),
 a(14,'戦闘画面に戻りましょう。',ui('#battleButton'),'act','battle'),
 a(15,'手札1〜4の軽装歩兵を中央以外の空きマスに配置し、応急処置の供給枠を空けましょう。手札5〜8の軽装歩兵は維持してください。',null,'observe','clear'),
 a(16,'前半4枠に応急処置が届きました。後半の軽装歩兵が満杯でも供給できます。',ui('#combatHand')),
 a(17,'手札の応急処置をタップして詳細を開きましょう。',null,'act','detail'),
 a(18,'効果・説明を見ましょう。生存中の味方1体を50回復します。資材調達とは違い、対象を指定します。',ui('#cardDetailPanel .card-detail-effect')),
 a(19,'詳細を閉じ、応急処置を戦場中央へドラッグして離し、重装歩兵をタップしてください。',null,'act','heal'),
 a(20,'重装歩兵のHPが回復しました。補助カードは戦況に応じて使用しましょう。',ally),
 a(21,'使用した枠に応急処置が再び補充されるまで待ちましょう。',ui('#combatHand'),'observe','refill'),
 a(22,'戦闘を再開します。重装歩兵のHPが50以上減ったら応急処置を使いましょう。回復は複数回必要です。失敗してもここから再挑戦できます。'),
 a(23,'重装歩兵を回復しながら突撃班を撃破しましょう。',ally,'observe','win'),
 a(24,'出荷区画を分割すれば、必要なカードを安定して供給できます。戦況に応じた供給と補助カードの活用を意識しましょう。')
];
export function prepareLogistics(f,b){
 f.zones=[{kind:'chem',x:2,y:4},{kind:'iron',x:2,y:16},{kind:'copper',x:18,y:3},{kind:'oil',x:18,y:18}];f.money=1000;
 const check=e=>{if(e)throw Error('B-01: '+e)};
 for(const [kind,x,y,r] of [['chem',2,4],['smelter',5,4,'medicine'],['support',7,4,'card_7_support'],['iron',2,16],['infantry',6,16,'card_2_infantry']]){check(place(f,kind,x,y,0));if(r)check(selectRecipe(f,f.buildings.at(-1).id,r));}
 for(const [a,z] of [[[3,4],[5,4]],[[5,4],[7,4]],[[9,5],[11,5]],[[11,5],[11,10]],[[3,16],[6,16]],[[8,17],[12,17]],[[12,17],[12,13]]])check(beltLine(f,...a,...z));
 // Seed the initial hand, then run the actual production engine to create the backlog.
 f.hand=Array.from({length:8},()=>({name:'軽装歩兵',mods:[]}));for(let i=0;i<1200;i++)step(f,.05);f.money=100;
 if(!deploy(b,0,{name:'重装歩兵',mods:[]},2,0)||!deploy(b,1,{name:'突撃班',mods:[]},2,0))throw Error('B-01: 戦闘データがありません');
}
export const createLogisticsSession=()=>({hits:0,healed:false,shipmentBefore:0,failed:false});
const aidCount=f=>f.hand.slice(0,4).filter(v=>itemName(v)==='応急処置').length;
const split=f=>f.shippingGroups.length===2&&f.shippingGroups.some(g=>g.length===2&&g.includes(0)&&g.includes(1))&&f.shippingGroups.some(g=>g.length===2&&g.includes(2)&&g.includes(3));
export function logisticsReady(f,c,u,b,s){switch(c.split(':')[2]){case 'damage':return s.hits>=4;case 'factory':return !u.inBattle;case 'editor':return !!u.shippingOpen;case 'draft':return u.shippingDraft===true;case 'split':return split(f)&&!u.shippingOpen;case 'battle':return u.inBattle;case 'clear':return logisticsTasks({id:'B-01-15'},f).every(t=>t.done);case 'detail':return u.detailVisible&&u.detailPath?.at(-1)==='応急処置';case 'heal':return s.healed;case 'refill':return aidCount(f)===4&&f.shipped.length>s.shipmentBefore;case 'win':return !s.failed&&b.units[1][2][0]?.hp===0&&b.units[0][2][0]?.hp>0;default:return false;}}
export function logisticsEnter(step,b,s){if(step.id==='B-01-02'){b.time=b.ready;return false;}if(step.id==='B-01-23')return false;return true;}
export function logisticsEffect(e,s){if(e.kind==='damage'&&e.source.team===1&&e.target.team===0&&e.target.column===2&&e.target.row===0)s.hits++;}
export function logisticsAfter(type,name,result,f,b,s,payload){if(type==='PLAY_CARD'&&name==='応急処置'&&result.ok&&payload?.target?.team===0&&payload.target.column===2&&payload.target.row===0){s.healed=true;s.shipmentBefore=f.shipped.length;}}
export function logisticsCommand(step,type,p,f,b){if(type==='SELF_DESTRUCT')return '演習中は自壊できません。';if(['BUILD_FACILITY','REMOVE_AT','PLACE_BELT','SELECT_RECIPE','SET_WAREHOUSE'].includes(type))return '今回は完成済みの生産ラインを使用します。';if(type==='SET_SHIPPING_GROUPS'&&step.id!=='B-01-12')return '区画設定は説明に沿って変更しましょう。';if(type==='SET_SHIPPING_GROUPS'&&!split({shippingGroups:p.groups||[]}))return '上下2区画に分けてください。';if(type==='DEPLOY_UNIT'&&(step.id!=='B-01-15'||p.slot>=4||p.column===2))return '手札1〜4の歩兵を中央以外の空きマスへ配置しましょう。';if(type==='PLAY_CARD'&&(!['B-01-19','B-01-23'].includes(step.id)||itemName(f.hand[p.slot])!=='応急処置'||(p.target&&(p.target.team!==0||p.target.column!==2||p.target.row!==0))))return '応急処置は説明に沿って中央の重装歩兵に使いましょう。';return null;}
export function logisticsTasks(step,f){if(step.id!=='B-01-15')return [];return [{name:'前半4枠の歩兵を配置',done:f.hand.slice(0,4).every(v=>itemName(v)!=='軽装歩兵'),children:Array.from({length:4},(_,i)=>({label:`手札${i+1}の整理`,done:itemName(f.hand[i])!=='軽装歩兵'}))},{name:'応急処置の供給',done:aidCount(f)===4,children:Array.from({length:4},(_,i)=>({label:`手札${i+1}に応急処置`,done:itemName(f.hand[i])==='応急処置'}))},{name:'後半4枠の維持',done:f.hand.slice(4).every(v=>itemName(v)==='軽装歩兵'),children:Array.from({length:4},(_,i)=>({label:`手札${i+5}に軽装歩兵`,done:itemName(f.hand[i+4])==='軽装歩兵'}))}];}
export function logisticsGuidance({step,ui:state,factory,level,inBattle}){const id=step.id;const g=(focus,instruction=step.text)=>({focus,instruction});const slot=n=>ui(`#combatHand [data-hand-slot="${n}"]`);if(id==='B-01-09'&&state.tool!=='inspect')return g(ui('#belts'),'通常モードに戻り、出荷口を開いてください。');if(['B-01-11','B-01-12'].includes(id)&&!state.shippingOpen)return g(cell(11,11,2,2),'出荷口をもう一度開いてください。');if(['B-01-11','B-01-12'].includes(id)&&!state.shippingDraft){const restore=[0,2].find(i=>state.shippingEdges?.[i]===false);if(restore!==undefined)return g(ui(`.boundary[data-shipping-edge="${restore}"]`),'横方向の境界はつなぎ直してください。');const edge=state.shippingEdges?.[1]?1:state.shippingEdges?.[3]?3:null;return g(edge===null?ui('.shipping-editor'):ui(`.boundary[data-shipping-edge="${edge}"]`));}if(id==='B-01-15'){if(!level)return g(null);const i=factory.hand.slice(0,4).findIndex(v=>itemName(v)==='軽装歩兵');return g(i<0?ui('#combatHand'):slot(i));}if(id==='B-01-17')return g(slot(factory.hand.findIndex(v=>itemName(v)==='応急処置')));if(id==='B-01-19'){if(state.detailVisible)return g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'カード詳細を閉じてください。');if(state.supportPending)return g(ally,'中央の重装歩兵をタップして回復しましょう。');return g(slot(factory.hand.findIndex(v=>itemName(v)==='応急処置')),'応急処置を戦場中央へドラッグして離してください。');}return null;}
