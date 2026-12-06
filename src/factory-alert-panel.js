// Reuse the existing game modal, including virtual-landscape rotation.
export function createAlertPanel({button,read,openModal,closeModal,locate,element}){
 let list=null,filter='root',signature='',filters=[];
 const current=()=>read();
 function refresh(){
  const alerts=current(), count=alerts.filter(a=>a.level!=='waiting').length;
  const text=`警告 ${count}`;if(button.textContent!==text)button.textContent=text;
  button.dataset.alert=String(count>0);button.setAttribute('aria-label',`工場の警告 ${count}件を確認`);
  if(!list?.isConnected)return;
  const rows=alerts.filter(a=>filter==='all'||a.level!=='waiting');
  const next=JSON.stringify(rows);if(signature===next)return;signature=next;
  const scroll=list.scrollTop;list.replaceChildren();
  if(!rows.length)list.append(element('p','muted',filter==='root'?'現在、確認が必要な警告はありません。':'現在、警告・搬出待ちはありません。'));
  for(const a of rows){const row=element('button','factory-alert-row');row.type='button';row.dataset.level=a.level;
   const body=element('span','factory-alert-copy');body.append(element('strong','',`${a.name} — ${a.label}`),element('small','',a.detail));
   row.append(element('span','factory-alert-symbol',a.level==='waiting'?'…':'!'),body,element('span','factory-alert-locate','位置へ ›'));
   row.onclick=()=>{const latest=current().find(x=>x.key===a.key);if(!latest){refresh();return;}closeModal();locate(latest.x,latest.y);};list.append(row);
  }list.scrollTop=scroll;
 }
 button.onclick=()=>{const root=openModal('工場の警告');root.classList.add('factory-alert-modal');const toolbar=element('div','factory-alert-filters');filter='root';filters=['root','all'].map((v,i)=>{const b=element('button','',i?'待機も表示':'確認が必要');b.type='button';b.onclick=()=>{filter=v;for(const [j,f] of filters.entries())f.setAttribute('aria-pressed',String(j===(v==='root'?0:1)));signature='';refresh();};b.setAttribute('aria-pressed',String(i===0));toolbar.append(b);return b;});root.append(toolbar,element('p','muted','項目をタップすると盤面の該当位置へ移動します。… は下流の問題による待機です。'));list=element('div','factory-alert-list');root.append(list);signature='';refresh();};
 return {refresh};
}
