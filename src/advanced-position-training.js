// D-01: controlled comparison of front/rear roles using the normal battle engine.
import {itemName,itemMods} from './engine.js';
import {createBattle,deploy} from './battle.js';
import {S,ui} from './tutorial-steps.js';
const COLUMN=2, ART='自走砲', HEAVY='重装歩兵', ENEMY='突撃班', SWAP='前線交代', INFIL='潜入班';
const item=(name,mods=[])=>({name,mods});
const slot=(b,row,team=0)=>b.units[team][COLUMN][row];
const living=u=>!!u&&u.hp>0;
const exact=(v,name,mods=[])=>itemName(v)===name&&itemMods(v).length===mods.length&&mods.every(m=>itemMods(v).includes(m));
const detail=(u,name,mods=[])=>u.detailVisible&&exact(u.detailItem,name,mods);
const focus=(row,team=0)=>({type:'battle',team,col:COLUMN,row});
const nstep=st=>Number(st.id.slice(-2));
const a=(n,text,f=null,kind='next',check=null)=>S(`D-01-${String(n).padStart(2,'0')}`,1,text,f,kind,check&&`advanced:position:${check}`);
export const POSITION_STEPS=[
 a(1,'今回は戦場でのユニットの配置を学びます。同じカードでも配置によって戦闘結果が変わります。'),
 a(2,'中央列の前衛には自走砲、後衛には耐久強化済みの重装歩兵がいます。それぞれの性能を確認しましょう。',{type:'multiple',targets:[focus(0),focus(1)]}),
 a(3,'自走砲の詳細を開きましょう。高い攻撃力を持ちますが、装填に時間がかかります。',focus(0),'observe','artDetail'),
 a(4,'重装歩兵の詳細を開きましょう。耐久強化で最大HPが220から264に増加しています。',focus(1),'observe','heavyDetail'),
 a(5,'現在の配置のまま戦闘を開始しましょう。',null,'observe','start'),
 a(6,'敵の通常攻撃は同じ列の前衛に集中します。自走砲のHPが減っても、後衛の重装歩兵は無傷です。',focus(0),'observe','damage'),
 a(7,'このまま戦闘を続けるとどうなるでしょうか。',focus(0),'observe','start'),
 a(8,'自走砲が十分に攻撃できず撃破され、重装歩兵だけでは敵を倒しきれませんでした。',null,'observe','loss'),
 a(9,'同じ条件で比較するため、演習専用の処理で戦闘開始前の状態に戻します。通常対戦で撃破されたユニットが復活するわけではありません。'),
 a(10,'前線交代の詳細を開きましょう。同じ列の生存中の前衛と後衛を、HPや装填状況を維持したまま交換します。',null,'observe','swapDetail'),
 a(11,'前線交代を戦場へドラッグし、中央の3列目を選択しましょう。',null,'act','swapped'),
 a(12,'重装歩兵が前衛、自走砲が後衛になりました。前衛が敵の攻撃を引き受ける間に、後衛が攻撃できます。',{type:'multiple',targets:[focus(0),focus(1)]}),
 a(13,'先ほどと同じ敵と戦ってみましょう。',null,'observe','start'),
 a(14,'敵2体を撃破するまで観察しましょう。配置を変えただけで、重装歩兵と自走砲が生き残りました。',null,'observe','win'),
 a(15,'自走砲の詳細を確認しましょう。同じ列の前衛・後衛を同時に攻撃できるため、前衛だけでは防げません。',focus(1),'observe','artDetail'),
 a(16,'紹介用に配布した潜入班の詳細を開きましょう。後衛を優先して攻撃するため、前衛を固めるだけでは防げません。',null,'observe','infilDetail'),
 a(17,'演習クリア！ 高耐久の前衛で火力役を守り、敵の特殊な攻撃対象にも注意しましょう。耐久強化は前衛、攻撃・装填強化は火力役に活用できます。',null,'observe','start')
];
function resetComparison(b){
 const stats=b.stats,f=b.factory;Object.assign(b,createBattle(f));b.stats=stats;b.scriptedOpponents=true;
 // No manufactured cards or HP modifications: deploy normal units using their actual stats.
 for(const [team,name,row,mods] of [[0,ART,0,[]],[0,HEAVY,1,['hp']],[1,ENEMY,0,[]],[1,ENEMY,1,[]]]){
  if(!deploy(b,team,item(name,mods),COLUMN,row))throw Error('D-01: 配置に失敗しました：'+name);
 }
 f.hand.fill(null);
}
export function preparePosition(f,b){resetComparison(b);}
export const createPositionSession=()=>({damage:false,loss:false,swapped:false,win:false,secondPrepared:false,exampleGiven:false,failed:false});
export function positionEnter(st,b,s){
 const n=nstep(st);
 if(n===10&&!s.secondPrepared){resetComparison(b);b.factory.hand[0]=item(SWAP);s.secondPrepared=true;}
 if(n===16&&!s.exampleGiven){b.factory.hand[0]=item(INFIL);s.exampleGiven=true;}
 if(n===6||n===14){b.time=b.ready;return false;}
 return n!==8;
}
export function positionControl(st,f,b,s){
 const n=nstep(st);
 if(n===6&&slot(b,0)&&slot(b,0).hp<=slot(b,0).maxHP-56){s.damage=true;return {hold:true};}
 if(n===8&&b.units[0].flat().every(u=>!living(u))){s.loss=true;return {hold:true};}
 if(n===14){
  if(!living(slot(b,0))||!living(slot(b,1)))return {hold:true,failed:true,message:'味方が撃破されました。前線交代からやり直しましょう。'};
  if(b.units[1].flat().every(u=>!living(u))){s.win=true;return {hold:true};}
 }
 return null;
}
export function positionReady(f,check,u,b,s){
 switch(check.split(':')[2]){
 case 'artDetail':return u.inBattle&&detail(u,ART);
 case 'heavyDetail':return u.inBattle&&detail(u,HEAVY,['hp']);
 case 'swapDetail':return u.inBattle&&detail(u,SWAP);
 case 'infilDetail':return u.inBattle&&detail(u,INFIL);
 case 'start':return u.inBattle&&!u.detailVisible;
 case 'damage':return s.damage&&u.inBattle;
 case 'loss':return s.loss&&u.inBattle;
 case 'swapped':return s.swapped&&u.inBattle&&exact(slot(b,0),HEAVY,['hp'])&&exact(slot(b,1),ART);
 case 'win':return s.win&&u.inBattle;
 default:return false;
 }
}
export function positionCommand(st,type,p,f,b){
 if(type==='PLAY_CARD'&&nstep(st)===11&&exact(f.hand[p.slot],SWAP)&&(!p.target||(p.target.team===0&&p.target.column===COLUMN)))return null;
 return '比較演習では指定された前線交代だけを使用できます。';
}
export function positionAfter(type,name,result,f,b,s,p){if(type==='PLAY_CARD'&&name===SWAP&&result.ok&&p.target?.column===COLUMN)s.swapped=true;}
export const snapshotPosition=s=>({...s});
export const restorePosition=s=>({...s,failed:false});
export function positionGuidance({step:st,ui:u,factory:f,battle:b,session:s}){
 const n=nstep(st),g=(target,instruction=st.text)=>({focus:target,instruction});
 const hand=name=>ui(`#combatHand [data-hand-slot="${f.hand.findIndex(v=>itemName(v)===name)}"]`);
 const close=()=>g(ui('#cardDetailPanel .card-detail-actions button:nth-child(2)'),'カード詳細を閉じましょう。');
 if(!u.inBattle)return g(ui('#battleButton'),'戦闘画面へ戻りましょう。');
 const detailSteps={3:[ART,[],focus(0),'[data-stat="attack"]'],4:[HEAVY,['hp'],focus(1),'[data-stat="hp"]'],10:[SWAP,[],hand(SWAP),'.card-detail-effect'],15:[ART,[],focus(1),'.card-detail-effect'],16:[INFIL,[],hand(INFIL),'.card-detail-effect']};
 if(detailSteps[n]){const [name,mods,target,selector]=detailSteps[n];return u.detailVisible?(detail(u,name,mods)?g(ui('#cardDetailPanel '+selector)):close()):g(target);}
 if(u.detailVisible)return close();
 if(n===11)return u.supportPending?g({type:'multiple',targets:[focus(0),focus(1)]},'中央の3列目の味方をタップして前線交代を使用しましょう。'):g(hand(SWAP));
 if(n===6)return s.damage?g(focus(0),`敵の攻撃は前衛に集中します。自走砲はHP${slot(b,0).hp}、後衛の重装歩兵はHP${slot(b,1).hp}で無傷です。`):g(focus(0),'自走砲に攻撃が集中するところを観察しましょう。');
 if(n===8&&!s.loss)return g(focus(1),'戦闘が決着するまで観察しましょう。');
 if(n===14)return g({type:'multiple',targets:[focus(0),focus(1)]},s.win?`敵2体を撃破しました！ 重装歩兵はHP${slot(b,0).hp}、自走砲はHP${slot(b,1).hp}で無傷です。同じカードでも配置で結果が変わります。`:'重装歩兵が前衛で攻撃を受け、自走砲が後衛から攻撃します。');
 return g(st.focus);
}
