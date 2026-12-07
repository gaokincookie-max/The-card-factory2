// Register independent advanced courses here. The basic chapter data remains separate.
import {ADVANCED_ID,ADVANCED_STEPS,prepareAdvanced,advancedReady,advancedGuidance,advancedFeedback} from './advanced-factory-training.js';
import {ASSEMBLY_STEPS,prepareAssembly,assemblyReady,assemblyGuidance} from './advanced-assembly-training.js';
export const ADVANCED_COURSES=Object.freeze([Object.freeze({
 id:ADVANCED_ID,group:'工場応用',title:'ベルトの分岐と合流',description:'素材の分配と完成カードの合流',
 completion:'両方のカードを出荷できました。',steps:ADVANCED_STEPS,prepare:prepareAdvanced,ready:advancedReady,guidance:advancedGuidance,feedback:advancedFeedback
}),Object.freeze({id:'A-02',group:'工場応用',title:'組立加工機と複雑なカードの製造',description:'中間素材の逆算と自走砲の製造',completion:'自走砲を出荷できました。',steps:ASSEMBLY_STEPS,prepare:prepareAssembly,ready:assemblyReady,guidance:assemblyGuidance})]);
export const getAdvancedCourse=id=>ADVANCED_COURSES.find(c=>c.id===id)||null;
const key=id=>`fcg.training.advanced.${id}`;
export function advancedCompleted(id){try{return !!getAdvancedCourse(id)&&globalThis.localStorage?.getItem(key(id))==='1'}catch{return false}}
export function recordAdvanced(id){if(getAdvancedCourse(id))try{globalThis.localStorage?.setItem(key(id),'1')}catch{}}
