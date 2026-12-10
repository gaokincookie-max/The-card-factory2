import {WAREHOUSE_TYPES,warehouseModeLabel} from './warehouse-policy.js';
import {selectionPopup} from './selection-popup.js';
import {mountWarehouseInventory} from './warehouse-inventory-ui.js';
const elem=(tag,cls,text='')=>{const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;};

export function warehouseInputs(root,b,inventoryRoot,getBuilding,{commandError,note=()=>{}}){
  const options=elem('div','warehouse-settings');
  const title=elem('div','warehouse-current');
  const format=()=>warehouseModeLabel(b.warehouseMode,b.warehouseFilter);
  const current=elem('strong','',format());
  title.append(elem('span','','現在の出荷設定'),current);
  options.append(title);
  const choices=[['random','すべて出荷'],['type','種類で指定'],['name','カード名で指定'],['paused','出荷停止']];
  if(b.warehouseMode==='tag')choices.push(['tag','旧タグ指定（保存済み）']);
  const select=selectionPopup('warehouse-mode-select',choices,b.warehouseMode);
  const selectLabel=elem('label','warehouse-setting-label','出荷方式');
  selectLabel.append(select);options.append(selectLabel);
  const filterArea=elem('div','warehouse-filter-area');options.append(filterArea);
  let selecting=false;
  // A name-mode draft is local to this modal until a card is explicitly chosen.
  const draftName=()=>select.value==='name';
  const apply=(mode,filter='')=>{
    const error=commandError('SET_WAREHOUSE',{buildingId:b.id,mode,filter});
    if(error){selecting=false;select.value=b.warehouseMode;renderFilter();renderStock();note(error);return false;}
    current.textContent=format();return true;
  };
  const renderStock=mountWarehouseInventory(inventoryRoot,b,{
    getBuilding,isSelecting:()=>selecting,selectName:name=>{
      if(!selecting)return false;
      if(b.warehouseMode==='name'&&b.warehouseFilter===name||apply('name',name)){
        selecting=false;select.value='name';renderFilter();return true;
      }return false;
    }
  });
  function renderFilter(){
    filterArea.replaceChildren();
    if(draftName()){
      const hint=elem('p','muted',selecting?'左側のカードをタップして出荷対象を確定してください。':'カードを選択するまで現在の出荷設定は維持されます。');
      const pick=elem('button','warehouse-name-pick',selecting?'選択をキャンセル':'カードを選択');
      pick.setAttribute('aria-pressed',String(selecting));
      pick.onclick=()=>{selecting=!selecting;renderFilter();renderStock();};
      filterArea.append(pick,hint);
    }else if(b.warehouseMode==='type'){
      const type=selectionPopup('warehouse-type-select',WAREHOUSE_TYPES.map(({id,label})=>[id,label]),b.warehouseFilter||'unit');
      type.onchange=()=>{if(apply('type',type.value))renderStock();};
      const label=elem('label','warehouse-setting-label','出荷する種類');label.append(type);filterArea.append(label);
    }else if(b.warehouseMode==='paused'){
      filterArea.append(elem('p','muted','出荷は停止しています。在庫の搬入は継続します。'));
      const resume=elem('button','warehouse-resume','前の条件で出荷再開');
      resume.onclick=()=>{
        const mode=b.warehouseResumeMode||'random';
        const filter=b.warehouseResumeFilter||'';
        if(apply(mode,filter)){select.value=mode;renderFilter();renderStock();}
      };
      filterArea.append(resume);
    }else if(b.warehouseMode==='tag'){
      filterArea.append(elem('p','muted',`以前の設定「${b.warehouseFilter}」が有効です。新しい出荷方式へ変更できます。`));
    }
  }
  select.onchange=()=>{
    const mode=select.value;
    selecting=false;
    if(mode==='name'){
      renderFilter();renderStock();return;
    }else if(mode==='type'){
      if(!apply('type',b.warehouseMode==='type'?b.warehouseFilter:'unit'))return;
    }else if(!apply(mode,mode==='tag'?b.warehouseFilter:''))return;
    renderFilter();renderStock();
  };
  renderFilter();renderStock();root.append(options);
  renderStock.isSelecting=()=>selecting;
  renderStock.isNameDraft=draftName;
  return renderStock;
}
