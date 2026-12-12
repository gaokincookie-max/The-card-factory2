import {warehouseStock} from './engine.js';
import {makeCard,openCardDetail} from './card-ui.js';

const elem=(tag,cls,text='')=>{const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;};

/** Mount the sole stock list in the left pane. Returns an incremental refresh. */
export function mountWarehouseInventory(inventoryRoot,b,{selectName,openDetail=openCardDetail,createCard=makeCard,getBuilding=()=>b,isSelecting=()=>false}){
  const stockArea=elem('div','warehouse-stock-list');inventoryRoot.replaceChildren(stockArea);
  const cardGrid=elem('div','warehouse-stock-grid');
  const empty=elem('p','muted','現在の在庫はありません');
  const stockHint=elem('p','muted','');
  stockArea.append(cardGrid,empty,stockHint);
  const rows=new Map();
  // Reuse card elements while counts change, so production cannot interrupt a long press.
  function renderStock(){
    const current=getBuilding();
    const stock=warehouseStock(current), keys=new Set(stock.map(entry=>entry.key));
    for(const [key,row] of rows){if(!keys.has(key)){row.wrap.remove();rows.delete(key);}}
    for(const entry of stock){
      const item=entry.item;
      let row=rows.get(entry.key);
      if(!row){
        const wrap=elem('div','inventory-card warehouse-stock-item');
        wrap.dataset.warehouseName=item.name;
        wrap.dataset.warehouseMods=[...(item.mods||[])].sort().join(",");
        const visual=createCard(item,{compact:true,longPressOnly:true,onOpen:()=>openDetail(item)});
        const quantity=elem('span','inventory-quantity','');
        const marker=elem('small','warehouse-stock-selected','出荷対象');
        const activate=()=>{
          const current=getBuilding();
          if(!isSelecting()){openDetail(item);return;}
          if(selectName(item.name))renderStock();
        };
        visual.addEventListener('click',activate);
        // Replace the default keyboard detail action in name mode only.
        visual.addEventListener('keydown',event=>{
          if(isSelecting()&&(event.key==='Enter'||event.key===' ')){
            event.preventDefault();event.stopImmediatePropagation();activate();
          }
        },true);
        wrap.append(visual,quantity,marker);cardGrid.append(wrap);
        row={wrap,visual,quantity,marker};rows.set(entry.key,row);
      }
      const selecting=isSelecting(), selected=current.warehouseMode==='name'&&current.warehouseFilter===item.name;
      row.wrap.classList.toggle('selectable',selecting);
      row.wrap.classList.toggle('selected',selected);
      row.quantity.textContent=`×${entry.count}`;row.marker.hidden=!selected;
      row.visual.setAttribute('aria-label',selecting?`${item.name} を出荷対象に設定（長押しで詳細）`:`${item.name} の詳細を開く`);
    }
    empty.hidden=stock.length>0;
    stockHint.textContent=isSelecting()?'カードをタップして出荷対象を選択。長押しで詳細を表示。':'カードをタップまたは長押しすると詳細を表示します。';
  }
  return renderStock;
}
