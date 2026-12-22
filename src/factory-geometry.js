// Shared grid geometry. No simulation or mutable global state.
import {catalog} from './facility-catalog.js';
export const footprint = (kind, rot) => {
    const [w, h] = catalog[kind].size;
    return rot % 2 ? [h, w] : [w, h]
};
export const within = (x, y, a, b, w, h) => x >= a && y >= b && x < a + w && y < b + h;
export const bounds = b => {
    const[w, h] = footprint(b.kind, b.rotation);
    return {x: b.x, y: b.y, w, h}
};
const owns = (b, x, y) => {
    const p = bounds(b);
    return within(x, y, p.x, p.y, p.w, p.h)
};
export const dir = (r) => [[1, 0], [0, 1], [-1, 0], [0, -1]][r % 4];
export function buildingAt(s, x, y) {
    return s.buildings.find(b => owns(b, x, y));
}
export function beltAt(s, x, y) {
    return s.belts.find(b => b.x === x && b.y === y)
}
