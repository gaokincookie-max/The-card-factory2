// D-03: actual support effects and tag-based counter deployment.
import {itemName,itemMods} from './engine.js';
import {createBattle,deploy} from './battle.js';
import {S,ui,battle as focus} from './tutorial-steps.js';
const H='重装歩兵',T='軽戦車',A='自走砲',I='突撃班',R='対装甲ロケット',B='対歩兵爆撃',E='軽度EMP',K='対戦車班',G='対歩兵銃座';
const item=(name,mods=[])=>({name,mods});
const at=(b,c,r,t=1)=>b.units[t][c][r];
const alive=u=>!!u&&u.hp>0;
const exact=(v,name,mods=[])=>itemName(v)===name&&itemMods(v).length===mods.length&&mods.every(m=>itemMods(v).includes(m));
const detail=(u,name)=>u.detailVisible&&exact(u.detailItem,name);
const n=st=>Number(st.id.slice(-2));
const s=(i,text,target=null,check=null,kind=check?'observe':'next')=>S(`D-03-${String(i).padStart(2,'0')}`,1,text,target,kind,check&&`advanced:meta:${check}`);
const multi=(...targets)=>({type:'multiple',targets});
const enemy=(c,r=0)=>focus(c,r,1);
export const META_STEPS=[
 s(1,'今回は敵のタグや特殊効果に応じて、有効な対策カードを選ぶ方法を学びましょう。'),
 s(2,'軽戦車の詳細を開き、車両・機械・装甲タグを確認しましょう。',enemy(1),'tankDetail'),
 s(3,'重装歩兵の詳細を開きましょう。装甲タグはありますが車両タグはありません。',enemy(2),'heavyDetail'),
 s(4,'対装甲ロケットの詳細を開きましょう。車両には120、それ以外には20確定ダメージを与えます。',null,'rocketDetail'),
 s(5,'補助カード使用実験を開始します。準備時間を終了し、戦闘を停止したまま敵を対象にカードを使用します。',null,'start'),
 s(6,'まず対装甲ロケットを重装歩兵に使用しましょう。カードを戦場へドラッグし、敵3列目の前衛をタップします。',enemy(2),'heavyHit','act'),
 s(7,'重装歩兵には20ダメージでした。今度は対装甲ロケットを同じ列の後衛の自走砲へ使用しましょう。',enemy(2,1),'artHit','act'),
 s(8,'自走砲には120ダメージ！ 車両特効は6倍で、前衛も無視できます。次に対歩兵爆撃の詳細を開きましょう。',null,'bombDetail'),
 s(9,'対歩兵爆撃を4列目の敵突撃班に使用しましょう。歩兵には80、それ以外には15確定ダメージです。',enemy(3),'bombHit','act'),
 s(10,'突撃班に80ダメージを与えました。軽度EMPの詳細を開きましょう。機械または車両の通常攻撃の装填を4秒停止します。支援効果は停止しません。',null,'empDetail'),
 s(11,'軽度EMPを敵3列目後衛の自走砲へ使用しましょう。対象外には使用できません。',enemy(2,1),'empHit','act'),
 s(12,'装填停止を観察します。3秒経過時に停止し、次へ進むと残り2秒を観察します。',enemy(2,1),'empObservation'),
 s(13,'残り2秒を観察しましょう。EMPが解除されると装填が再開します。',null,'empEnd'),
 s(14,'比較実験を終了し、演習専用の処理で盤面と手札を初期化しました。対戦車班と対歩兵銃座の詳細を両方確認しましょう。対戦車班は車両に特効、対歩兵銃座は歩兵に特効ですが車両には弱くなります。',null,'counterDetails'),
 s(15,'軽戦車の列を耐久強化済み重装歩兵で守り、その後ろに対戦車班を配置。突撃班の列には対歩兵銃座を配置しましょう。誤配置は演習メニューからやり直せます。',null,'formation'),
 s(16,'相性に応じた配置で戦闘を開始しましょう。今回は補助カードなしで戦います。',null,'start'),
 s(17,'対策ユニットの攻撃で敵2体を撃破するまで観察しましょう。',null,'win'),
 s(18,'機関銃班は歩兵、狙撃班は支援に特効。電子戦車両は同列の機械・車両の装填を妨害します。制圧射撃や集中砲撃のような汎用補助もあります。'),
 s(19,'対戦車班は鉄材・火薬・燃料、対歩兵銃座は鉄材・火薬で製造できます。軽戦車は鉄材2個・装甲板・燃料が必要です。加工工程や供給速度も考え、敵に応じて生産を変えましょう。'),
 s(20,'演習クリア！ タグ・特殊効果・製造素材を確認して、相手に適したカードを選びましょう。',null,'start')
];
function reset(b,practice){const f=b.factory,stats=b.stats;Object.assign(b,createBattle(f));b.stats=stats;b.scriptedOpponents=true;f.hand.fill(null);
 const list=practice?[[T,2,0],[I,3,0]]:[[T,1,0],[H,2,0],[A,2,1],[I,3,0]];
 for(const [name,c,r] of list)if(!deploy(b,1,item(name),c,r))throw Error('D-03: 配置失敗 '+name);
 (practice?[item(H,['hp']),item(K),item(G)]:[item(R),item(R),item(B),item(E)]).forEach((v,i)=>f.hand[i]=v);
}
export function prepareMeta(f,b){reset(b,false);}
export const createMetaSession=()=>({hits:{},empStart:null,empRemaining:null,empThree:null,empFive:null,prepared:false,seen:{},win:false,failed:false});
export function metaEnter(st,b,q){const i=n(st);
 if(i===6){b.time=b.ready;return true;} // Active battle clock, deliberately frozen for support targeting.
 if(i===12||i===13)return false;
 if(i===14&&!q.prepared){reset(b,true);q.prepared=true;}
 if(i===17){b.time=b.ready;return false;}
 return true;
}
const fail=message=>({hold:true,failed:true,retryLabel:'演習をやり直す',message});
export function metaControl(st,f,b,q){const i=n(st);
 if(i===6)return {hold:true};
 if(i===12||i===13){const u=at(b,2,1);if(!alive(u)||b.victor)return fail('補助カード実験をやり直しましょう。');const elapsed=b.time-q.empStart;
 if(i===12&&elapsed>=3-1e-7){q.empThree??=u.remaining;return {hold:true};}
 if(i===13&&elapsed>=5-1e-7){q.empFive??=u.remaining;return {hold:true};}}
 if(i===17){if(b.victor||b.units[0].flat().filter(alive).length!==3)return fail('味方が撃破されました。自由配置から再挑戦しましょう。');if(!b.units[1].flat().some(alive)){q.win=true;return {hold:true};}}
 return null;
}
export function metaPulse(f,b,u,q){if(q.prepared&&u.inBattle&&u.detailVisible)for(const name of [K,G])if(detail(u,name))q.seen[name]=true;}
export function metaTasks(st,f,q,b,u){if(n(st)!==15)return [];return [
 ['軽戦車への対策',[['中央前衛に耐久強化済み重装歩兵',alive(at(b,2,0,0))&&exact(at(b,2,0,0),H,['hp'])],['中央後衛に対戦車班',alive(at(b,2,1,0))&&exact(at(b,2,1,0),K)]]],
 ['突撃班への対策',[['4列目に対歩兵銃座', [0,1].some(r=>alive(at(b,3,r,0))&&exact(at(b,3,r,0),G))]]],
 ['戦闘準備',[['戦闘画面で詳細を閉じる',u.inBattle&&!u.detailVisible]]]
 ].map(([name,entries])=>({name,done:entries.every(([,v])=>v),children:entries.map(([label,done])=>({label,done:!!done}))}));}
export function metaReady(f,check,u,b,q){if(!u.inBattle)return false;switch(check.split(':')[2]){
 case 'tankDetail':return detail(u,T);case 'heavyDetail':return detail(u,H);case 'rocketDetail':return detail(u,R);case 'bombDetail':return detail(u,B);case 'empDetail':return detail(u,E);
 case 'start':return !u.detailVisible;case 'heavyHit':return !!q.hits[6];case 'artHit':return !!q.hits[7];case 'bombHit':return !!q.hits[9];case 'empHit':return q.empStart!==null;
 case 'empObservation':return q.empThree!==null&&!u.detailVisible;case 'empEnd':return q.empFive!==null&&!u.detailVisible;
 case 'counterDetails':return !!q.seen[K]&&!!q.seen[G];case 'formation':return metaTasks(META_STEPS[14],f,q,b,u).every(t=>t.done);case 'win':return q.win&&!u.detailVisible;default:return false;}}
const actions={6:[R,2,0],7:[R,2,1],9:[B,3,0],11:[E,2,1]};
export function metaCommand(st,type,p,f,b){const i=n(st),a=actions[i];if(i===15&&type==='DEPLOY_UNIT'&&[H,K,G].includes(itemName(f.hand[p.slot])))return null;
 if(type==='PLAY_CARD'&&a&&exact(f.hand[p.slot],a[0])){if(!p.target||p.target.team===1&&p.target.column===a[1]&&p.target.row===a[2])return null;return '指定された敵を選択しましょう。カードは消費されません。';}return '演習中は指定されたカード操作のみ行えます。';}
export function metaAfter(type,name,result,f,b,q,p){if(type!=='PLAY_CARD'||!result.ok||!p.target)return;const t=p.target,u=at(b,t.column,t.row,t.team);for(const [i,[card,c,r]] of Object.entries(actions))if(name===card&&t.team===1&&t.column===c&&t.row===r){if(name===E){q.empStart=b.time;q.empRemaining=u.remaining;}else q.hits[i]=u.maxHP-u.hp;}}
export const snapshotMeta=q=>({...q,hits:{...q.hits},seen:{...q.seen}});
export const restoreMeta=q=>({...snapshotMeta(q),failed:false});
export const META_BLUEPRINT=Object.freeze([{col:2,row:0,label:H},{col:2,row:1,label:K},{col:3,row:0,label:G}]);
export function metaGuidance({step:st,ui:u,factory:f,battle:b,session:q,level}){const i=n(st),g=(target=null,instruction=st.text)=>({focus:target,instruction});
 const hand=name=>ui(`#combatHand [data-hand-slot="${f.hand.findIndex(v=>itemName(v)===name)}"]`),close=()=>g(ui('#cardDetailPanel .card-detail-actions button:nth-child(2)'),'カード詳細を閉じましょう。');
 if(!u.inBattle)return g(ui('#battleButton'),'戦闘画面へ戻りましょう。');
 const ds={2:[T,enemy(1),'[data-card-tags]'],3:[H,enemy(2),'[data-card-tags]'],4:[R,hand(R),'.card-detail-effect'],8:[B,hand(B),'.card-detail-effect'],10:[E,hand(E),'.card-detail-effect']};
 if(ds[i]){const [name,target,selector]=ds[i];return u.detailVisible?(detail(u,name)?g(ui('#cardDetailPanel '+selector)):close()):g(target);}
 if(i===14){const name=!q.seen[K]?K:!q.seen[G]?G:null;if(u.detailVisible){if(!name)return g(ui('#cardDetailPanel .card-detail-effect'),'両方の効果を確認しました。');if(detail(u,K)||detail(u,G))return g(ui('#cardDetailPanel .card-detail-effect'),`特殊効果を確認したら詳細を閉じ、${name}の詳細を開きましょう。`);return close();}return name?g(hand(name)):g(null,'両方の詳細を確認しました。');}
 if(u.detailVisible)return close();
 if(actions[i]){const [name,c,r]=actions[i];return u.supportPending?g(enemy(c,r),`${name}の対象をタップしましょう。`):g(hand(name),`${name}を戦場へドラッグしましょう。`);}
 if(i===12&&q.empThree!==null)return g(enemy(2,1),`3秒経過：装填は停止したままです（${Math.round(100*(1-q.empThree/500))}%）。次へ進むとさらに2秒観察します。`);
 if(i===13&&q.empFive!==null)return g(enemy(2,1),`5秒経過：EMPは解除され、装填が${Math.round(100*(1-q.empFive/500))}%まで進みました。次へ進むと実戦用に盤面を戻します。`);
 if(i===15&&level){for(const [name,c,r] of [[H,2,0],[K,2,1],[G,3,0]]){if(name===G&&[0,1].some(row=>exact(at(b,3,row,0),G)))continue;if(exact(at(b,c,r,0),name,name===H?['hp']:[]))continue;const idx=f.hand.findIndex(v=>itemName(v)===name);if(idx<0||at(b,c,r,0))return g(null,'配置を修正するには演習メニューから自由配置をやり直しましょう。');return g(multi(hand(name),focus(c,r)),`${name}を指定の列に配置しましょう。`);}return g(null,'戦闘準備が整いました。');}
 if(i===17&&q.win)return g(multi(focus(2,0),focus(2,1),focus(3,0),focus(3,1)),`敵2体を撃破しました！ ${b.units[0].flat().filter(alive).map(v=>`${v.name} HP${v.hp}`).join('、')}。相性に合ったユニットで全員生存できました。`);
 return g(st.focus);
}
