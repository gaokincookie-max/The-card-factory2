import {beltAt,itemName,inventoryCount,recipes,footprint,buildingAt,catalog} from './engine.js';
import {S,cell,ui} from './tutorial-steps.js';
import {deploy} from './battle.js';
export const ASSEMBLY_ZONES=[{kind:'copper',x:2,y:1},{kind:'iron',x:2,y:4},{kind:'chem',x:2,y:7},{kind:'oil',x:20,y:4}];
export const PLAN_BUILDINGS=[['copper',2,1,0],['iron',2,4,0],['chem',2,7,0],['oil',20,4,0],['smelter',5,1,0,'wire'],['smelter',5,4,0,'iron_bar'],['smelter',5,7,0,'gunpowder'],['smelter',17,4,2,'fuel'],['assembler',8,2,0,'precision'],['assembler',8,5,0,'ammo'],['vehicle',11,7,1,'card_4_vehicle']];
export const PLAN_ROUTES=[[[3,1],[5,1]],[[3,4],[5,4]],[[3,7],[5,7]],[[20,4],[17,4]],[[5,1],[7,1]],[[5,4],[6,4]],[[6,4],[6,3]],[[6,3],[8,3]],[[6,4],[6,5]],[[6,5],[8,5]],[[5,7],[7,7]],[[7,7],[7,6]],[[7,6],[8,6]],[[9,2],[12,2]],[[9,5],[11,5]],[[11,5],[11,6]],[[17,4],[14,4]],[[14,4],[14,6]],[[14,6],[13,6]],[[11,9],[11,10]],[[7,1],[7,2]],[[12,2],[12,6]]];
export function prepareAssembly(f){f.zones=ASSEMBLY_ZONES.map(z=>({...z}));f.money=350;}
const a=(n,text,check,focus=null,kind='act')=>S(`A-02-${String(n).padStart(2,'0')}`,1,text,focus,kind,check);
export const ASSEMBLY_STEPS=[
 a(1,'今回は空の工場から自走砲を作ります。カード詳細で作り方を調べ、最後に戦闘で使いましょう。',null,null,'next'),
 a(2,'車両・重工業工場を1台建築してください。配置は自由です。困ったらヒントを開けます。','advanced:assembly:vehicle'),
 a(3,'車両工場を開き、自走砲のレシピカードを長押ししてカード詳細を開いてください。','advanced:assembly:detail:自走砲'),
 a(4,'左側の「作り方」から精密機械をタップしましょう。素材の作り方も調べられます。','advanced:assembly:detail:精密機械',ui('#cardDetailPanel .card-ingredient [aria-label="精密機械 の詳細を開く"]')),
 a(5,'さらに鉄材をタップしてください。','advanced:assembly:detail:鉄材',ui('#cardDetailPanel .card-ingredient [aria-label="鉄材 の詳細を開く"]')),
 a(6,'鉄鉱石までさかのぼりましょう。原料は採集施設から入手できます。','advanced:assembly:detail:鉄鉱石',ui('#cardDetailPanel .card-ingredient [aria-label="鉄鉱石 の詳細を開く"]')),
 a(7,'上部の戻るボタンを押すと、前の素材に戻れます。','advanced:assembly:detail:鉄材',ui('#cardDetailPanel .card-detail-actions button:first-child')),
 a(8,'自走砲から残りの素材を自分で調べましょう。銅線、高性能弾薬、火薬、燃料とそれぞれの原料まで確認します。','advanced:assembly:research'),
 a(9,'詳細を閉じ、車両工場の自走砲レシピを確定してください。','advanced:assembly:recipe'),
 a(10,'工場を設計します。原料4種類を加工し、鉄材は2種類の組立素材に使います。完成予定図はヒントから確認できます。',null,null,'next'),
 a(11,'採集施設と加工炉を建築し、鉄材・銅線・火薬・燃料を実際に製造してください。順番や配置は自由です。','advanced:assembly:primary',null,'observe'),
 a(12,'組立加工機は加工済み素材を組み合わせます。精密機械と高性能弾薬を製造しましょう。鉄材は分岐で供給できます。','advanced:assembly:secondary',null,'observe'),
 a(13,'精密機械・高性能弾薬・燃料を車両工場へ送り、自走砲を出荷してください。','advanced:assembly:shipment',null,'observe'),
 a(14,'完成しました！ 詳細画面を閉じ、戦闘画面へ移動してください。','advanced:assembly:battle',ui('#battleButton')),
 a(15,'敵の前衛は重装歩兵、後衛は軽装歩兵です。手札の自走砲をタップし、右側の効果を確認してください。','advanced:assembly:combatdetail'),
 a(16,'自走砲は同じ列の前衛と後衛を同時攻撃します。カード詳細を閉じ、味方重装歩兵の後ろに自走砲を配置してください。','advanced:assembly:deploy',{type:'battle',team:0,col:2,row:1}),
 a(17,'準備時間を終了して戦闘を始めます。自走砲の攻撃を観察しましょう。',null,null,'next'),
 a(18,'自走砲が敵前衛と後衛を同時に攻撃するまで待ちましょう。','advanced:assembly:hit',null,'observe'),
 a(19,'両方の敵のHPが減りました。戦闘を再開し、後衛が撃破されるところを観察しましょう。',null,null,'next'),
 a(20,'敵後衛の撃破を確認しましょう。','advanced:assembly:kill',null,'observe'),
 a(21,'演習完了です。カード詳細から製造方法と能力を調べれば、別のカードも自分で作り、活用できます。',null,null,'next')
];
const primary=['鉄材','銅線','火薬','燃料'],secondary=['精密機械','高性能弾薬'];
const research=['自走砲','精密機械','鉄材','鉄鉱石','銅線','銅鉱石','高性能弾薬','火薬','化学資源','燃料','原油'];
export function createAssemblySession(){return {seen:new Set(),produced:new Set(),hits:new Set(),killed:false};}
export function assemblyPulse(f,b,state,session){if(state.detailPath?.[0]==='自走砲')for(const n of state.detailPath)session.seen.add(n);for(const building of f.buildings)if(building.output)session.produced.add(itemName(building.output));for(const belt of f.belts)if(belt.item)session.produced.add(itemName(belt.item));for(const v of f.shipped)session.produced.add(itemName(v));if(session.hits.size===2&&b.units[1][2][1]?.hp===0)session.killed=true;}
export function assemblyReady(f,check,state,b,session){const k=check.split(':')[2];switch(k){case 'vehicle':return f.buildings.some(v=>v.kind==='vehicle');case 'detail':return state.detailPath?.[0]==='自走砲'&&state.detailPath.at(-1)===check.split(':')[3];case 'research':return research.every(n=>session.seen.has(n));case 'recipe':return !state.detailPath?.length&&f.buildings.some(v=>v.kind==='vehicle'&&v.recipe==='card_4_vehicle'&&v.mode==='manual');case 'primary':return primary.every(n=>session.produced.has(n));case 'secondary':return secondary.every(n=>session.produced.has(n));case 'shipment':return f.hand.some(v=>itemName(v)==='自走砲');case 'battle':return state.inBattle;case 'combatdetail':return state.detailPath?.at(-1)==='自走砲'&&state.inBattle;case 'deploy':return b.units[0][2][1]?.name==='自走砲'&&!state.detailPath?.length;case 'hit':return session.hits.size===2;case 'kill':return session.killed;default:return false;}}
export function assemblyEnter(step,b){if(step.id==='A-02-14'){for(const [team,name,row] of [[0,'重装歩兵',0],[1,'重装歩兵',0],[1,'軽装歩兵',1]])deploy(b,team,{name,mods:[]},2,row);}if(step.id==='A-02-18'){b.time=b.ready;return false;}if(step.id==='A-02-20')return false;return true;}
export function assemblyEffect(effect,session){if(effect.kind==='damage'&&effect.source.team===0&&effect.source.name==='自走砲'&&effect.source.column===2&&effect.target.team===1&&effect.target.column===2)session.hits.add(effect.target.row);}
export function assemblyProgress(step,session){const k=step.check?.split(':')[2];const list=k==='primary'?primary:k==='secondary'?secondary:k==='research'?research:null;return list?list.map(n=>`${(k==='research'?session.seen:session.produced).has(n)?'✓':'○'} ${n}`).join('　'):'';}
const target=(f,p)=>f.buildings.find(b=>b.kind===p[0]&&(p[4]?b.recipe===p[4]:true))||f.buildings.find(b=>b.kind===p[0]&&b.x===p[1]&&b.y===p[2]);
const g=(focus,instruction)=>({focus,instruction});
function buildGuide(f,p,state){const [kind,x,y,rotation,recipe]=p;const b=target(f,p)||f.buildings.find(b=>b.kind===kind&&!b.recipe&&!PLAN_BUILDINGS.some(q=>q!==p&&q[0]===kind&&q[1]===b.x&&q[2]===b.y));if(b){if(recipe&&b.recipe!==recipe){if(state.facilityId===b.id){const sel=`[data-recipe-id="${recipe}"]`;return g(ui(globalThis.document?.querySelector?.(sel+'.selected')?'.recipe-confirm':sel),'レシピを選び、確定してください。');}if(state.detailPath?.length)return g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'カード詳細を閉じてください。');if(state.facilityId!=null)return g(ui('#modalPanel .modal-heading button'),'現在の施設詳細を閉じてください。');if(state.tool==='belt')return g(ui('#belts'),'ベルト敷設モードを終了してください。');if(state.tool==='build'&&state.pending)return g(ui('#floatingActions button:last-child'),'仮配置を解除して施設を開いてください。');return g(cell(b.x,b.y),'施設を開き、必要なレシピを設定してください。');}return null;}
 if(state.detailPath?.length)return g(ui('#cardDetailPanel .card-detail-actions button:last-child'),'カード詳細を閉じてください。');if(state.facilityId!=null)return g(ui('#modalPanel .modal-heading button'),'施設詳細を閉じてください。');
 if(state.tool!=='build'||state.kind!==kind)return g(ui(`#buildingCards [data-kind="${kind}"]`),`${catalog[kind].name}を選択してください。`);
 if(!state.pending&&Array.from({length:footprint(kind,rotation)[0]*footprint(kind,rotation)[1]},(_,i)=>[x+i%footprint(kind,rotation)[0],y+Math.floor(i/footprint(kind,rotation)[0])]).some(([a,b])=>buildingAt(f,a,b)||beltAt(f,a,b)))return g(null,'推奨位置が埋まっています。空いている場所に設置し、搬送経路を調整してください。');
 if(!state.pending)return g(cell(x,y,...footprint(kind,rotation)),`推奨位置 (${x}, ${y}) に仮配置してください。`);
 if(state.pending.x!==x||state.pending.y!==y)return g(ui('#floatingActions button:first-child'),'独自の配置です。搬出方向を確認して建築を確定してください。');
 if(state.rotation!==rotation)return g(ui('#floatingActions button:nth-child(2)'),'回転ボタンで搬出方向を合わせてください。');return g(ui('#floatingActions button:first-child'),'✓で建築を確定してください。');}
function routeExists(f,a,z){const dx=Math.sign(z[0]-a[0]),dy=Math.sign(z[1]-a[1]);const pts=[];for(let i=0;i<=Math.abs(z[0]-a[0])+Math.abs(z[1]-a[1]);i++){const x=a[0]+i*dx,y=a[1]+i*dy;if(!buildingAt(f,x,y))pts.push(beltAt(f,x,y));}return pts.length>0&&pts.every(Boolean)&&pts.every((p,i)=>i===pts.length-1||p.next.includes(pts[i+1].id));}
const primaryRoutes=PLAN_ROUTES.slice(0,4), secondaryRoutes=[...PLAN_ROUTES.slice(4,13),PLAN_ROUTES.at(-2)],finalRoutes=[...PLAN_ROUTES.slice(13,20),PLAN_ROUTES.at(-1)];
// For custom layouts, locate real source/destination faces instead of forcing the reference route.
const face=(b,out=true)=>{const [w,h]=footprint(b.kind,b.rotation);const r=(b.rotation+(out?0:2))%4;return [[b.x+w-1,b.y],[b.x,b.y+h-1],[b.x,b.y],[b.x,b.y]][r];};
function alternateGuide(f,k,session){
 const producer=name=>f.buildings.find(b=>catalog[b.kind].resource===name||recipes[b.kind]?.some(r=>r.id===b.recipe&&r.name===name));
 const names=k==='primary'?primary:k==='secondary'?secondary:['自走砲'];
 for(const name of names){if(name!=='自走砲'&&session?.produced.has(name))continue;const dst=producer(name);if(!dst)continue;const rec=recipes[dst.kind]?.find(r=>r.id===dst.recipe);for(const [material,qty] of Object.entries(rec?.input||{})){if(inventoryCount(dst,material)>=qty)continue;const src=producer(material);if(!src)continue;return g({type:'cells',coords:[face(src),face(dst,false)]},`${material}の供給元と${name}の搬入口を確認してください。独自配置のため経路は自分で接続します。`);}if(name==='自走砲')return g({type:'cells',coords:[face(dst),[11,11]]},'車両工場の出口から中央出荷口までの搬送路を確認しましょう。');}
 return g(null,'独自配置の搬送経路を確認してください。完成予定図は参考例です。');
}
export function assemblyGuidance({step,ui:state,factory:f,inBattle,modalVisible,level=0,session}){const k=step.check?.split(':')[2];if(!level)return null; if(k==='research'){const path=state.detailPath||[];if(level===2&&path.length){const name=path.at(-1);const ingredients=n=>Object.keys(Object.values(recipes).flat().find(r=>r.name===n)?.input||{});const unfinished=(n,visited=new Set())=>{if(visited.has(n))return false;visited.add(n);return !session?.seen.has(n)||ingredients(n).some(m=>unfinished(m,visited));};const next=ingredients(name).find(n=>unfinished(n));if(next)return g(ui(`#cardDetailPanel .card-ingredient [aria-label="${next} の詳細を開く"]`),`${next}の作り方を確認してください。`);if(path.length>1)return g(ui('#cardDetailPanel .card-detail-actions button:first-child'),'戻るボタンで未調査の素材を探しましょう。');}return g(null,'戻るボタンで自走砲まで戻り、未調査の素材を左側から開いてください。');}if(k==='detail'||k==='combatdetail'){if(step.focus)return g(step.focus,step.text);if(k==='combatdetail')return g(ui('#combatHand'),step.text);const b=f.buildings.find(b=>b.kind==='vehicle');return g(modalVisible?ui('[data-recipe-id="card_4_vehicle"]'):b?cell(b.x,b.y):null,step.text);}if(k==='recipe'){const b=f.buildings.find(b=>b.kind==='vehicle');const sel='[data-recipe-id="card_4_vehicle"]';return g(state.detailPath?.length?ui('#cardDetailPanel .card-detail-actions button:last-child'):!modalVisible&&b?cell(b.x,b.y):ui(globalThis.document?.querySelector?.(sel+'.selected')?'.recipe-confirm':sel),'詳細を閉じ、自走砲のレシピを選択・確定してください。');}
 const ps=k==='vehicle'?[PLAN_BUILDINGS.at(-1)]:k==='primary'?PLAN_BUILDINGS.slice(0,8):k==='secondary'?PLAN_BUILDINGS.slice(8,10):k==='shipment'?[PLAN_BUILDINGS.at(-1)]:[];const routes=k==='primary'?primaryRoutes:k==='secondary'?secondaryRoutes:k==='shipment'?finalRoutes:[];
 if(!ps.length)return null;if(level===1)return g(null,k==='vehicle'?'車両・重工業工場はカード製造タブにあります。':k==='primary'?'採集施設から加工炉へ原料を送り、4種類のレシピを設定しましょう。':k==='secondary'?'鉄材を分岐し、銅線と火薬をそれぞれの組立加工機へ送りましょう。':'3種類の素材を車両工場に搬入し、出荷口へつなぎましょう。');
 if(inBattle)return g(ui('#battleButton'),'工業画面へ戻ってください。');for(const p of ps){const guide=buildGuide(f,p,state);if(guide)return guide;}
 if(modalVisible)return g(ui('#modalPanel .modal-heading button'),'施設詳細を閉じて搬送路を接続しましょう。');
 // A fixed reference route is safe only if all its participating buildings match the reference layout.
 if(PLAN_BUILDINGS.some(p=>{const b=target(f,p);return b&&(b.x!==p[1]||b.y!==p[2]||b.rotation!==p[3]);}))return alternateGuide(f,k,session);
 for(const [a,z] of routes){if(routeExists(f,a,z))continue;if(state.tool!=='belt')return g(ui('#belts'),'ベルト敷設モードを開いてください。');if(!state.beltStart)return g(cell(...a),'光っている始点を選んでください。');if(state.beltStart.x!==a[0]||state.beltStart.y!==a[1])return g(ui('#belts'),'始点を解除して選び直すか、独自の経路を完成させてください。');return g(cell(...z),'光っている終点へ接続してください。');}return g(null,'素材が流れて完成するまで待ちましょう。警告があれば施設詳細で原因を確認できます。');}
export function assemblyBlueprint(){const rects=PLAN_BUILDINGS.map(([k,x,y,r,id])=>{const [w,h]=footprint(k,r);const name=recipes[k]?.find(q=>q.id===id)?.name||catalog[k].resource||catalog[k].name;return `<rect x="${x*12}" y="${y*12}" width="${w*12}" height="${h*12}" fill="#345b70" stroke="#a7c8d4"/><text x="${(x+w/2)*12}" y="${(y+h/2)*12+2}" text-anchor="middle" font-size="6" fill="white">${name}</text>`;}).join('');return `<svg viewBox="0 0 288 160" width="100%" aria-label="推奨完成図"><rect width="288" height="160" fill="#172936"/>${PLAN_ROUTES.map(([a,z])=>`<path d="M${a[0]*12+6} ${a[1]*12+6}L${z[0]*12+6} ${z[1]*12+6}" stroke="#e4c16c" stroke-width="5"/>`).join('')}${rects}<rect x="132" y="132" width="24" height="24" fill="#689c8c"/><text x="144" y="146" text-anchor="middle" font-size="8" fill="white">出荷</text></svg>`;}

export function assemblyFeedback(f,step,ready){if(!ready&&step.check==='advanced:assembly:shipment'&&f.hand.every(Boolean)&&!f.hand.some(v=>itemName(v)==='自走砲'))return '手札が満杯です。戦闘画面で素材カードを中央へドラッグして消費し、空きを作りましょう。';return '';}
export function assemblyGhosts(){return {buildings:PLAN_BUILDINGS.map(([kind,x,y,r,recipe])=>({x,y,w:footprint(kind,r)[0],h:footprint(kind,r)[1],label:recipes[kind]?.find(q=>q.id===recipe)?.name||catalog[kind].resource||catalog[kind].name})),routes:PLAN_ROUTES};}
