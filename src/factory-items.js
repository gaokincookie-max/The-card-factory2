// Shared item identity, inventory and hand operations.
import {cardRecipes} from './card-recipes.js';
export const inventoryCount = (b, name) => Object.entries(b.inventory).reduce((sum, [key, count]) => sum + (decodeItem(key).name === name ? count : 0), 0);
export const itemName = v => typeof v === 'string' ? v : v?.name;
export const itemMods = v => typeof v === 'string' ? [] : (v?.mods || []);
export const encodeItem = v => JSON.stringify(typeof v === 'string' ? {name: v, mods: []} : v);
export const decodeItem = k => {
    try {
        const v = JSON.parse(k);
        return v && v.name ? v : {name: k, mods: []}
    }catch {
        return {name: k, mods: []}
    }
};
export const isUnit = name => Object.values(cardRecipes).flat().some(r => r.name === name && r.cardType === 'ユニット');
export function warehouseStock(b) {
    return Object.entries(b.inventory).filter(([, n]) => n > 0).map(([key, n]) => ({item: decodeItem(key), count: n, key}))
};
export function handReceive(s, item) {
    const i = s.hand.findIndex(x => x === null);
    if (i < 0) return false;
    s.hand[i] = item;
    s.shipped.push(item);
    return true;
}
export function useHand(s, index) {
    if (!Number.isInteger(index) || index < 0 || index >= s.hand.length || !s.hand[index]) return false;
    s.hand[index] = null;
    return true;
}
