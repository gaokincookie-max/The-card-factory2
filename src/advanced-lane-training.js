// D-02: horizontal tactics, measured comparison and actual relocation.
import {itemName,itemMods} from './engine.js';
import {createBattle,deploy} from './battle.js';
import {S,ui,battle as focus} from './tutorial-steps.js';
export const LANE_RULES=Object.freeze({seconds:15,defense:2,breakthrough:3,reinforcement:4,reinforcementLimit:12});
const R=LANE_RULES,H='重装歩兵',A='突撃班',L='軽装歩兵',C='野戦指揮官',M='再配置命令',F='火炎放射班';
const item=(name,mods=[])=>({name,mods});
const alive=u=>!!u&&u.hp>0;
const unit=(b,name)=>b.units[0].flat().find(u=>alive(u)&&u.name===name);
const at=(b,c,r,t=0)=>b.units[t][c][r];
const is=(u,name)=>alive(u)&&u.name===name;
const near=(a,b)=>alive(a)&&alive(b)&&Math.abs(a.column-b.column)+Math.abs(a.row-b.row)===1;
const multiple=(...targets)=>({type:'multiple',targets});
const n=st=>Number(st.id.slice(-2));
const s=(i,text,target=null,check=null,kind=check?'observe':'next')=>S(`D-02-${String(i).padStart(2,'0')}`,1,text,target,kind,check&&`advanced:lane:${check}`);
const enemyFocus=multiple(focus(2,0,1),focus(2,1,1),focus(3,0,1));
export const LANE_STEPS=[
 s(1,'今回は戦場全体を見渡し、複数の列を使った戦い方を学びましょう。'),
 s(2,'中央の3列目には重装歩兵が2体、隣の4列目には軽装歩兵が1体います。列ごとに敵の強さは異なります。',enemyFocus),
 s(3,'野戦指揮官の詳細を開きましょう。自身では攻撃せず、上下左右に隣接する味方の攻撃力を15%上げます。',focus(3,1),'commanderDetail'),
 s(4,'支援は上下左右の1マスに届き、斜めには届きません。火力役の近くに置くと効果的です。',multiple(focus(3,1),focus(2,1),focus(4,1),focus(3,0))),
 s(5,'中央は重装歩兵と突撃班、4列目は軽装歩兵と野戦指揮官で攻めます。',multiple(focus(2,0),focus(2,1),focus(3,0),focus(3,1))),
 s(6,'現在の配置で15秒間戦ってみましょう。',null,'start'),
 s(7,'15秒間の戦闘結果を確認しましょう。敵を倒し切らなくても、敵がいない列から敵本体を攻撃できます。',ui('#combatEnemy'),'firstResult'),
 s(8,'同じ条件で比較するため、双方の本体HPと敵の配置を復元し、味方4体を手札に戻します。これは演習専用の処理です。'),
 s(9,'中央前衛を重装歩兵で守り、4列目に突撃班と軽装歩兵を配置しましょう。指揮官は火力役に隣接させ、増援に備えて5列目の前衛を空けます。間違えた場合は演習メニューから自由配置をやり直せます。',null,'formation'),
 s(10,'強い列を防ぎながら、弱い列に火力を集中させましょう。',null,'start'),
 s(11,'4列目の敵を撃破するまで観察しましょう。',focus(3,0,1),'breakthrough'),
 s(12,'4列目から敵本体へ攻撃できます。中央の敵を重装歩兵が引き受ける間に、戦闘を続けましょう。',multiple(focus(3,0),focus(3,1),ui('#combatEnemy')),'start'),
 s(13,'同じ15秒間の戦闘結果を比較しましょう。敵をすべて倒す必要はありません。',ui('#combatEnemy'),'secondResult'),
 s(14,'再配置命令の詳細を開きましょう。味方を空きマスへ移動できます。HPは維持されますが装填は最初からです。',null,'moveDetail'),
 s(15,'5列目に敵の軽装歩兵が増援として現れました。前衛が空いているため、味方本体や後衛への攻撃を防ぐ必要があります。',focus(4,0,1)),
 s(16,'再配置命令を戦場へドラッグし、4列目の突撃班を選択してから5列目の空いた前衛を選びましょう。',null,'relocated','act'),
 s(17,'突撃班で増援に対応し、4列目の軽装歩兵で敵本体への攻撃を続けましょう。',multiple(focus(4,0),focus(4,0,1)),'reinforcement'),
 s(18,'火炎放射班の詳細を開きましょう。同列の攻撃対象に加え、その左右の同じ前後衛位置の敵にも50%のダメージを与えます。',null,'flameDetail'),
 s(19,'衛生兵・整備車両・防衛指揮車は隣接する味方を支援し、補給班は同じ列を支援します。対象となるユニットや効果はカード詳細で確認しましょう。'),
 s(20,'演習クリア！ 強い列を耐久役で防ぎ、弱い列を突破し、戦況に合わせて配置を変えましょう。',null,'start')
];
function reset(b,first){
 const f=b.factory,stats=b.stats;Object.assign(b,createBattle(f));b.stats=stats;b.scriptedOpponents=true;
 f.hand.fill(null);
 const list=[[1,H,2,0,[]],[1,H,2,1,[]],[1,L,3,0,[]]];
 if(first)list.push([0,H,2,0,['hp']],[0,A,2,1,[]],[0,L,3,0,[]],[0,C,3,1,[]]);
 for(const [t,name,c,r,mods] of list)if(!deploy(b,t,item(name,mods),c,r))throw Error('D-02: 配置失敗 '+name);
 if(!first)[item(H,['hp']),item(A),item(L),item(C)].forEach((v,i)=>f.hand[i]=v);
}
export function prepareLane(f,b){reset(b,true);}
export const createLaneSession=()=>({first:null,second:null,prepared:false,broken:false,moveGiven:false,spawned:false,relocated:false,reinforcement:false,flameGiven:false,reinforcementStart:null,failed:false});
export function laneEnter(st,b,q){
 const i=n(st);
 if(i===9&&!q.prepared){reset(b,false);q.prepared=true;}
 if(i===14&&!q.moveGiven){b.factory.hand[0]=item(M);q.moveGiven=true;}
 if(i===15&&!q.spawned){if(!deploy(b,1,item(L),4,0))throw Error('D-02: 増援配置失敗');q.spawned=true;}
 if(i===18&&!q.flameGiven){b.factory.hand[0]=item(F);q.flameGiven=true;}
 if(i===7||i===11){b.time=b.ready;return false;}
 if(i===13)return false;
 if(i===17){q.reinforcementStart=b.time;return false;}
 return true;
}
const result=b=>({damage:b.maxHealth-b.health[1],ownDamage:b.maxHealth-b.health[0],elapsed:b.time-b.ready});
const fail=()=>({hold:true,failed:true,retryLabel:'自由配置からやり直す',message:'突破役または防衛役が撃破されたか、戦闘目標を達成できませんでした。自由配置から再挑戦しましょう。'});
export function laneControl(st,f,b,q){
 const i=n(st),elapsed=b.time-b.ready;
 if(i===7&&elapsed>=R.seconds-1e-7){q.first??=result(b);return {hold:true};}
 if(i===11||i===13||i===17){
  if(!unit(b,H)||!unit(b,A)||!unit(b,L)||b.victor)return fail();
 }
 if(i===11){if(!alive(at(b,3,0,1))){q.broken=true;return {hold:true};}if(elapsed>=R.seconds)return fail();}
 if(i===13&&elapsed>=R.seconds-1e-7){q.second??=result(b);return {hold:true};}
 if(i===17){if(!alive(at(b,4,0,1))){q.reinforcement=true;return {hold:true};}if(b.time-q.reinforcementStart>=R.reinforcementLimit)return fail();}
 return null;
}
const exact=(v,name,mods=[])=>itemName(v)===name&&itemMods(v).length===mods.length&&mods.every(m=>itemMods(v).includes(m));
const detail=(u,name)=>u.detailVisible&&exact(u.detailItem,name);
export function formationConditions(b,u){
 const h=at(b,2,0),a=unit(b,A),l=unit(b,L),c=unit(b,C);
 return [
 ['中央の防衛',[['3列目の前衛に耐久強化済み重装歩兵',is(h,H)&&itemMods(h).includes('hp')]]],
 ['4列目の突破',[['突撃班を4列目へ配置',a?.column===3],['軽装歩兵を4列目へ配置',l?.column===3]]],
 ['指揮官の支援',[['野戦指揮官で火力役を1体以上支援',near(c,a)||near(c,l)]]],
 ['戦闘準備',[['4体すべて生存して配置',[H,A,L,C].every(name=>unit(b,name))],['5列目の前衛を空ける',!at(b,4,0)],['戦闘画面で詳細を閉じる',u.inBattle&&!u.detailVisible]]]
 ];
}
export function laneTasks(st,f,q,b,u){return n(st)===9?formationConditions(b,u).map(([name,entries])=>({name,done:entries.every(([,v])=>v),children:entries.map(([label,done])=>({label,done:!!done}))})):[];}
export function laneReady(f,check,u,b,q){
 if(!u.inBattle)return false;
 switch(check.split(':')[2]){
 case 'commanderDetail':return detail(u,C);
 case 'start':return !u.detailVisible;
 case 'firstResult':return !!q.first&&!u.detailVisible;
 case 'formation':return laneTasks(LANE_STEPS[8],f,q,b,u).every(t=>t.done);
 case 'breakthrough':return q.broken&&!u.detailVisible;
 case 'secondResult':return !!q.second&&!u.detailVisible;
 case 'moveDetail':return detail(u,M);
 case 'relocated':return q.relocated&&is(at(b,4,0),A);
 case 'reinforcement':return q.reinforcement&&!u.detailVisible;
 case 'flameDetail':return detail(u,F);
 default:return false;
 }
}
export function laneCommand(st,type,p,f,b){
 if(n(st)===9&&type==='DEPLOY_UNIT'&&[H,A,L,C].includes(itemName(f.hand[p.slot])))return null;
 if(n(st)===16&&type==='PLAY_CARD'&&exact(f.hand[p.slot],M)){
  if(!p.target)return null;
  const t=p.target,d=t.destination;
  if(t.team===0&&t.column===3&&is(at(b,t.column,t.row),A)&&(!d||(d.team===0&&d.column===4&&d.row===0)))return null;
  return '4列目の突撃班を選び、5列目の空いた前衛へ移動しましょう。カードは消費されません。';
 }
 return 'この演習では指定された配置・再配置のみ操作できます。';
}
export function laneAfter(type,name,result,f,b,q){if(type==='PLAY_CARD'&&name===M&&result.ok&&is(at(b,4,0),A))q.relocated=true;}
export const snapshotLane=q=>({...q,first:q.first&&{...q.first},second:q.second&&{...q.second}});
export const restoreLane=q=>({...snapshotLane(q),failed:false});
export const LANE_BLUEPRINT=Object.freeze([{col:2,row:0,label:H},{col:3,row:0,label:A},{col:3,row:1,label:L},{col:2,row:1,label:C}]);
export function laneGuidance({step:st,ui:u,factory:f,battle:b,session:q,level}){
 const i=n(st),g=(target=null,instruction=st.text)=>({focus:target,instruction});
 const hand=name=>ui(`#combatHand [data-hand-slot="${f.hand.findIndex(v=>itemName(v)===name)}"]`);
 const close=()=>g(ui('#cardDetailPanel .card-detail-actions button:nth-child(2)'),'カード詳細を閉じましょう。');
 if(!u.inBattle)return g(ui('#battleButton'),'戦闘画面へ戻りましょう。');
 const ds={3:[C,focus(3,1)],14:[M,hand(M)],18:[F,hand(F)]};
 if(ds[i]){const [name,target]=ds[i];return u.detailVisible?(detail(u,name)?g(ui('#cardDetailPanel .card-detail-effect')):close()):g(target);}
 if(u.detailVisible)return close();
 if(i===7&&q.first)return g(multiple(ui('#combatEnemy'),focus(2,0,1),focus(2,1,1)),`第1戦：15秒間で敵本体へ${q.first.damage}ダメージ。敵のいない列からは本体を直接攻撃できます。`);
 if(i===9&&level){
  const h=at(b,2,0),a=unit(b,A),l=unit(b,L),c=unit(b,C);
  if(!is(h,H)){if(unit(b,H)||h)return g(null,'中央前衛の配置を修正するには、自由配置からやり直しましょう。');return g(multiple(hand(H),focus(2,0)),'重装歩兵を3列目の前衛にドラッグしましょう。');}
  for(const [name,v,row] of [[A,a,0],[L,l,1]])if(v?.column!==3){if(v||at(b,3,0)&&at(b,3,1))return g(null,'火力役の配置を修正するには自由配置からやり直しましょう。');const dest=!at(b,3,row)?row:1-row;return g(multiple(hand(name),focus(3,dest)),`${name}を4列目の空きマスに配置しましょう。`);}
  if(!c){const dest=!at(b,2,1)?2:4;return g(multiple(hand(C),focus(dest,1)),'野戦指揮官を火力役に隣接する後衛へ配置しましょう。');}
  if(!near(c,a)&&!near(c,l)||at(b,4,0))return g(null,'指揮官の支援範囲と5列目の前衛を確認してください。配置を修正するには自由配置からやり直せます。');
  return g(null,'すべての配置条件を達成しました。確認して次へ進みましょう。');
 }
 if(i===11&&q.broken)return g(multiple(focus(3,0),focus(3,1),ui('#combatEnemy')),'4列目の敵を撃破しました。次の攻撃から敵本体へダメージが届きます。');
 if(i===13&&q.second)return g(ui('#combatEnemy'),`第1戦 ${q.first.damage} → 第2戦 ${q.second.damage} ダメージ（各15秒）。配置を変えて${q.second.damage-q.first.damage}ダメージ増加しました。`);
 if(i===16){const a=unit(b,A);return !u.supportPending?g(hand(M)):u.supportPhase==='destination'?g(focus(4,0),'5列目の空いている前衛をタップしましょう。'):g(focus(a?.column??3,a?.row??0),'4列目の突撃班をタップしましょう。');}
 if(i===17&&q.reinforcement)return g(multiple(focus(4,0),focus(3,0),focus(3,1),ui('#combatEnemy')),'増援を撃破しました！ 4列目の軽装歩兵は敵本体を攻撃し続けています。');
 return g(st.focus);
}
